// Which tool calls matter to the stop hook: those that change the project (or reach a milestone such as a push or a
// pull request), and those that report work in AgentTickets.
import path from 'node:path';

/**
 * MCP tools of AgentTickets whose call reports the turn's work: only these satisfy the stop check. A conformance test
 * checks that every tool the server declares as a write is in exactly one of the two lists.
 */
export const REPORTING_WRITE_TOOLS = Object.freeze([
  'ask_question',
  'create_ticket',
  'log_progress',
  'set_ticket_status',
  'update_ticket_details',
  'update_ticket_state',
]);

/** Writes that record no work: taking or giving up a ticket, a link, withdrawing a question, registering the session. */
export const NON_REPORTING_WRITE_TOOLS = Object.freeze([
  'add_ticket_link',
  'claim_ticket',
  'get_session_context',
  'release_ticket',
  'withdraw_question',
]);

/**
 * Journal entry kinds (as the API names them) that the reporting tools write; used to read the server's session
 * activity the same way the transcript is read. claim, release, link, questionWithdrawn, answer and decision are not.
 */
export const REPORTING_JOURNAL_KINDS = Object.freeze([
  'created', 'detailsUpdate', 'note', 'progress', 'question', 'stateUpdate', 'statusChange',
]);

/** The other journal kinds; answers and decisions are written by the human, not by the session. */
export const NON_REPORTING_JOURNAL_KINDS = Object.freeze([
  'answer', 'claim', 'decision', 'link', 'questionWithdrawn', 'release',
]);

/** Claude Code tools that edit files. */
export const FILE_EDIT_TOOLS = Object.freeze(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);

/** Claude Code shell tools; git and gh commands run in them are recognised. */
export const SHELL_TOOLS = Object.freeze(['Bash', 'PowerShell']);

/** Claude Code tools that start a subagent (`Task` is the older name). */
export const SUBAGENT_TOOLS = Object.freeze(['Agent', 'Task']);

/** Subagents that only read; delegating to any other subagent (or the default one) may change the project. */
export const READ_ONLY_SUBAGENTS = Object.freeze(['Explore', 'Plan', 'claude-code-guide', 'web-fetch']);

/**
 * The AgentTickets reporting tool a Claude Code tool name stands for, or null. MCP tools are named
 * `mcp__<server>__<tool>`; a server inside a plugin is `mcp__plugin_<plugin>_<server>__<tool>`.
 */
export function reportingTool(toolName, server) {
  const match = /^mcp__(.+)__([^_].*)$/.exec(toolName ?? '');
  if (!match) {
    return null;
  }

  const [, toolServer, tool] = match;
  const sameServer = toolServer === server || toolServer.endsWith(`_${server}`);
  return sameServer && REPORTING_WRITE_TOOLS.includes(tool) ? tool : null;
}

/**
 * What a tool call did to the project, as a short label, or null when it did nothing that should be reported: an edit
 * of a file inside the project, delegated work, `git commit`/`git push`, `gh pr create`/`gh pr merge`.
 * @param {{ roots: string[], cwd: string, platform?: string }} scope project folders; edits elsewhere (plans, memory,
 *   scratch files) do not count. Relative paths are resolved against `cwd`.
 */
export function projectChange(toolName, input, scope) {
  if (FILE_EDIT_TOOLS.includes(toolName)) {
    const file = input?.file_path ?? input?.notebook_path;
    return typeof file !== 'string' || isInside(file, scope) ? toolName : null;
  }

  if (SUBAGENT_TOOLS.includes(toolName)) {
    const type = typeof input?.subagent_type === 'string' && input.subagent_type ? input.subagent_type : 'general-purpose';
    return READ_ONLY_SUBAGENTS.includes(type) ? null : `${toolName}(${type})`;
  }

  return SHELL_TOOLS.includes(toolName) && typeof input?.command === 'string' ? shellMilestone(input.command) : null;
}

/** Whether a file path lies inside one of the project folders (case-insensitively on Windows). */
export function isInside(file, { roots, cwd, platform = process.platform }) {
  const paths = platform === 'win32' ? path.win32 : path.posix;
  const fold = (value) => (platform === 'win32' ? value.toLowerCase() : value);
  const target = fold(paths.resolve(cwd, file));
  return roots.filter(Boolean).some((root) => {
    const relative = paths.relative(fold(paths.resolve(root)), target);
    return relative === '' || (!relative.startsWith('..') && !paths.isAbsolute(relative));
  });
}

/**
 * The first git or gh command of a shell command line that should be reported: `git commit`, `git push`,
 * `gh pr create`, `gh pr merge` (also `git -C <dir> commit`, after `cd x &&`, in PowerShell with `&`).
 */
export function shellMilestone(commandLine) {
  for (const command of commandLine.split(/&&|\|\||[;|\n]/)) {
    const [program, ...rest] = programWords(words(command));
    if (/^(.*[\\/])?git(\.exe)?$/i.test(program ?? '')) {
      const [subcommand] = positional(rest, GIT_OPTIONS_WITH_VALUE);
      if (subcommand === 'commit' || subcommand === 'push') {
        return `git ${subcommand}`;
      }
    } else if (/^(.*[\\/])?gh(\.exe)?$/i.test(program ?? '')) {
      const [area, action] = positional(rest, GH_OPTIONS_WITH_VALUE);
      if (area === 'pr' && (action === 'create' || action === 'merge')) {
        return `gh pr ${action}`;
      }
    }
  }

  return null;
}

const GIT_OPTIONS_WITH_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path']);
const GH_OPTIONS_WITH_VALUE = new Set(['-R', '--repo']);

/** The words from the program on: without the PowerShell call operator and `VAR=value` prefixes, unquoted. */
function programWords(commandWords) {
  let i = 0;
  while (i < commandWords.length && (commandWords[i] === '&' || /^\w+=/.test(commandWords[i]))) {
    i++;
  }

  return commandWords.slice(i).map(unquote);
}

/** The words that are not options (nor values of the options that take one). */
function positional(commandWords, optionsWithValue) {
  const result = [];
  for (let i = 0; i < commandWords.length; i++) {
    if (optionsWithValue.has(commandWords[i])) {
      i++;
    } else if (!commandWords[i].startsWith('-')) {
      result.push(commandWords[i]);
    }
  }

  return result;
}

function words(command) {
  return command.match(/"[^"]*"|'[^']*'|\S+/g) ?? [];
}

function unquote(word) {
  return word.replace(/^["']|["']$/g, '');
}
