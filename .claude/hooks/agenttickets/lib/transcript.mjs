// Reads the last turn from a Claude Code transcript (JSONL, one entry per line) without loading the whole file:
// the file is read backwards in chunks until the message that started the turn.
//
// The transcript format is internal to Claude Code and not documented; only the parts below are relied on:
//   { type: "user" | "assistant", isSidechain?, isMeta?, isCompactSummary?, origin?: { kind }, turnPosition?: { turnIndex },
//     toolUseResult?,
//     timestamp?, message: { content: string | [{ type: "text" | "tool_use" | "tool_result", name?, input?, id? }] } }
// Unknown entry types (attachments, snapshots, …) and unparsable lines (a line still being written) are skipped.
import { open } from 'node:fs/promises';
import { projectChange, reportingTool } from './tools.mjs';

const CHUNK_BYTES = 1024 * 1024;
const NEWLINE = 0x0a;

/**
 * @param {string} transcriptPath
 * @param {{ maxBytes?: number }} [options] how far back to read at most (default 64 MiB)
 * @returns {Promise<{ entries: object[], startedAt: string | null, foundStart: boolean } | null>}
 *   the entries of the last turn in file order, the timestamp of the message that started it; null when unreadable
 */
export async function readLastTurn(transcriptPath, { maxBytes = 64 * 1024 * 1024 } = {}) {
  if (typeof transcriptPath !== 'string' || transcriptPath === '') {
    return null;
  }

  let file;
  try {
    file = await open(transcriptPath, 'r');
    return await collectLastTurn(file, maxBytes);
  } catch {
    return null;
  } finally {
    await file?.close();
  }
}

async function collectLastTurn(file, maxBytes) {
  const { size } = await file.stat();
  const reversed = [];
  let position = size;
  let carry = Buffer.alloc(0);

  while (position > 0 && size - position < maxBytes) {
    const length = Math.min(CHUNK_BYTES, position, maxBytes - (size - position));
    position -= length;
    const chunk = Buffer.alloc(length);
    await file.read(chunk, 0, length, position);

    // The bytes before the chunk's first newline may be the end of a line that starts in an earlier chunk: they are
    // carried over and read with it. A newline byte never occurs inside a multi-byte UTF-8 character.
    let complete = Buffer.concat([chunk, carry]);
    carry = Buffer.alloc(0);
    if (position > 0) {
      const firstNewline = complete.indexOf(NEWLINE);
      if (firstNewline < 0) {
        carry = complete; // a line longer than a chunk
        continue;
      }

      carry = complete.subarray(0, firstNewline);
      complete = complete.subarray(firstNewline + 1);
    }

    const start = scanBackwards(complete, reversed);
    if (start) {
      return { entries: reversed.reverse(), startedAt: start.timestamp ?? null, foundStart: true };
    }
  }

  return { entries: reversed.reverse(), startedAt: null, foundStart: false };
}

/** Pushes the entries of `buffer` from its last line to its first; returns the turn's start entry once reached. */
function scanBackwards(buffer, reversed) {
  const lines = buffer.toString('utf8').split('\n');
  for (let i = lines.length - 1; i >= 0; i--) {
    const entry = parse(lines[i]);
    if (!entry) {
      continue;
    }

    if (startsTurn(entry)) {
      return entry;
    }

    reversed.push(entry);
  }

  return null;
}

function parse(line) {
  if (!line.trim()) {
    return null;
  }

  try {
    const entry = JSON.parse(line);
    return entry && typeof entry === 'object' ? entry : null;
  } catch {
    return null;
  }
}

/**
 * Whether an entry is a message that starts a turn: a prompt of the user (or a message delivered as a prompt, such as
 * a task notification), not a tool result, a compaction summary or text Claude Code adds itself.
 */
export function startsTurn(entry) {
  if (entry.type !== 'user' || entry.isSidechain || entry.isCompactSummary || entry.toolUseResult !== undefined) {
    return false;
  }

  const content = entry.message?.content;
  if (Array.isArray(content) && content.some((block) => block?.type === 'tool_result')) {
    return false;
  }

  if (Number.isInteger(entry.turnPosition?.turnIndex) || entry.origin?.kind) {
    return true; // newer Claude Code marks the prompt that opens a turn with its position and origin (human, task-notification, …)
  }

  const text = typeof content === 'string'
    ? content
    : Array.isArray(content) ? content.filter((block) => block?.type === 'text').map((block) => block.text).join('') : '';
  return !entry.isMeta && text.trim() !== '' && !text.startsWith('<local-command-');
}

/**
 * What the turn did: which of its tool calls changed the project (see projectChange) and which reported work in
 * AgentTickets (see reportingTool).
 * @param {{ mcpServer: string, scope: { roots: string[], cwd: string, platform?: string } }} options
 * @returns {{ changes: string[], reports: string[] }} labels and tool names, each once
 */
export function analyzeTurn(entries, { mcpServer, scope }) {
  const changes = new Set();
  const reports = new Set();
  for (const toolUse of toolUses(entries)) {
    const change = projectChange(toolUse.name, toolUse.input, scope);
    if (change) {
      changes.add(change);
    }

    const report = reportingTool(toolUse.name, mcpServer);
    if (report) {
      reports.add(report);
    }
  }

  return { changes: [...changes], reports: [...reports] };
}

function* toolUses(entries) {
  for (const entry of entries) {
    const content = entry.type === 'assistant' && !entry.isSidechain ? entry.message?.content : null;
    if (Array.isArray(content)) {
      yield* content.filter((block) => block?.type === 'tool_use' && typeof block.name === 'string');
    }
  }
}
