// Configuration of the hooks, read from environment variables only (never from files, so no token lands in a repository).
import { tmpdir } from 'node:os';

/** Upper bound of every HTTP call: a hook must never hold up the session for long. */
export const MAX_TIMEOUT_MS = 3000;

/** The stop hook runs after every turn, so it waits even less (off the home network it must not slow every turn). */
export const STOP_TIMEOUT_MS = 1500;

/**
 * The session end hook runs while the user waits for `/clear` or the exit to finish. Claude Code gives all SessionEnd
 * hooks 1.5 s together unless a hook's `timeout` in the settings raises that budget (settings.example.json does).
 */
export const SESSION_END_TIMEOUT_MS = 1500;

const DEFAULT_MCP_SERVER = 'agenttickets';
const OFF_VALUES = new Set(['off', '0', 'false', 'no']);

/**
 * @param {NodeJS.ProcessEnv} env
 * @returns {{
 *   url: string, token: string, repository: string | null, stopHookEnabled: boolean,
 *   mcpServer: string, timeoutMs: number, stopTimeoutMs: number, sessionEndTimeoutMs: number, stateDir: string,
 *   projectDir: string | null,
 *   problem: string | null
 * }} `problem` says in a few words why AgentTickets cannot be used (null when it can). `stateDir` keeps the note that
 *   the server is unreachable (AGENTTICKETS_STATE_DIR, default the temp folder); `projectDir` is CLAUDE_PROJECT_DIR.
 */
export function readConfig(env = process.env) {
  const url = text(env.AGENTTICKETS_URL).replace(/\/+$/, '');
  const token = text(env.AGENTTICKETS_TOKEN);

  return {
    url,
    token,
    repository: text(env.AGENTTICKETS_REPOSITORY) || null,
    stopHookEnabled: !OFF_VALUES.has(text(env.AGENTTICKETS_STOP_HOOK).toLowerCase()),
    mcpServer: text(env.AGENTTICKETS_MCP_SERVER) || DEFAULT_MCP_SERVER,
    timeoutMs: timeout(env.AGENTTICKETS_TIMEOUT_MS),
    stopTimeoutMs: Math.min(timeout(env.AGENTTICKETS_TIMEOUT_MS), STOP_TIMEOUT_MS),
    sessionEndTimeoutMs: Math.min(timeout(env.AGENTTICKETS_TIMEOUT_MS), SESSION_END_TIMEOUT_MS),
    stateDir: text(env.AGENTTICKETS_STATE_DIR) || tmpdir(),
    projectDir: text(env.CLAUDE_PROJECT_DIR) || null,
    problem: problemOf(url, token),
  };
}

function problemOf(url, token) {
  const missing = [!url && 'AGENTTICKETS_URL', !token && 'AGENTTICKETS_TOKEN'].filter(Boolean);
  if (missing.length > 0) {
    return `${missing.join(' and ')} not set`;
  }

  return /^https?:\/\/[^\s/]+/i.test(url) ? null : 'AGENTTICKETS_URL is not an http(s) URL';
}

/** A shorter timeout may be set (tests use it); a longer one than MAX_TIMEOUT_MS never. */
function timeout(value) {
  const ms = Number.parseInt(text(value), 10);
  return Number.isFinite(ms) && ms > 0 ? Math.min(ms, MAX_TIMEOUT_MS) : MAX_TIMEOUT_MS;
}

function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}
