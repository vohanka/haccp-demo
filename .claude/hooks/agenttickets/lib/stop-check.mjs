// The decision of the stop hook, apart from its process plumbing (stop.mjs) so it can be tested in-process.
import { reportedDuringTurn } from './activity.mjs';
import { readConfig } from './config.mjs';
import { blockStop } from './hook-io.mjs';
import { analyzeTurn, readLastTurn } from './transcript.mjs';

export const REMINDER = [
  'AgentTickets: this turn changed the project (edits, delegated work, a commit, push or PR) but reported nothing in AgentTickets. Before stopping, evaluate it against tickets:',
  '- Advanced a ticket: log_progress on it, and update_ticket_state if a successor would need to know something new. Advanced several: write into each.',
  '- Related to a ticket but nothing a successor needs, or unrelated to any ticket: say so in one line and stop.',
  '- A new idea came up: find_similar_tickets; add to a similar ticket, or create_ticket as proposed (never ready) and tell the user its key and title in one line.',
  '- AgentTickets tools unavailable: say so in one line and stop.',
  'Details: skill agent-tickets.',
].join('\n');

/** Task statuses that mean the task no longer runs; any other status (or none) means work may still be in flight. */
const FINISHED_TASK_STATUSES = new Set(['completed', 'complete', 'done', 'failed', 'killed', 'stopped', 'cancelled', 'canceled']);

/**
 * @param {object | null} input the Stop hook input
 * @returns {Promise<object | null>} the block decision, or null to let Claude stop
 */
export async function stopDecision(input, env = process.env) {
  if (!input || input.stop_hook_active === true || hasRunningBackgroundTasks(input)) {
    return null; // a turn with running background work is not finished: it is judged when that work wakes it up
  }

  const config = readConfig(env);
  if (!config.stopHookEnabled || config.problem) {
    return null;
  }

  const turn = await readLastTurn(input.transcript_path);
  if (!turn) {
    return null;
  }

  const cwd = typeof input.cwd === 'string' && input.cwd ? input.cwd : process.cwd();
  const { changes, reports } = analyzeTurn(turn.entries, {
    mcpServer: config.mcpServer,
    scope: { roots: [config.projectDir ?? cwd, cwd], cwd },
  });
  if (changes.length === 0 || reports.length > 0) {
    return null;
  }

  // The transcript shows no report; block only when the server confirms it (a write through REST, a lagging transcript).
  const reported = await reportedDuringTurn(config, input.session_id, turn.startedAt);
  return reported === false ? blockStop(REMINDER) : null;
}

function hasRunningBackgroundTasks(input) {
  return Array.isArray(input.background_tasks)
    && input.background_tasks.some((task) => !FINISHED_TASK_STATUSES.has(String(task?.status ?? '').toLowerCase()));
}
