// The one HTTP client of the hooks: short timeout, token in the header only, and failures described in a few words
// without any request details (so the token can never end up in a message).
//
// Off the home network every call would wait for its timeout. So when the server cannot be reached, that is remembered
// for a few minutes in a small file in the state folder (keyed by a hash of the URL, never the token) and the next
// calls fail at once; the first call that gets any answer forgets it.
import { createHash } from 'node:crypto';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const UNREACHABLE_MEMORY_MS = 5 * 60 * 1000;

/**
 * @typedef {{ ok: true, status: number, data: any } | { ok: false, status?: number, problem: string }} ApiResult
 */

/**
 * Calls the AgentTickets REST API. Never throws.
 * @param {{ url: string, token: string, timeoutMs: number, stateDir: string }} config
 * @param {'GET' | 'POST'} method
 * @param {string} apiPath starting with /api/
 * @param {unknown} [body]
 * @param {{ timeoutMs?: number, now?: () => number }} [options] a shorter timeout for this call
 * @returns {Promise<ApiResult>}
 */
export async function callApi(config, method, apiPath, body, { timeoutMs = config.timeoutMs, now = Date.now } = {}) {
  const memory = memoryFile(config);
  if (rememberedUnreachable(memory, now())) {
    return { ok: false, problem: 'server unreachable (remembered for a few minutes)' };
  }

  try {
    const response = await fetch(config.url + apiPath, {
      method,
      headers: {
        Authorization: `Bearer ${config.token}`,
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const text = await response.text();
    forget(memory);
    if (!response.ok) {
      return { ok: false, status: response.status, problem: describeStatus(response.status) };
    }

    return parse(text, response.status);
  } catch (error) {
    remember(memory, now());
    const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError';
    return { ok: false, problem: timedOut ? `no answer within ${timeoutMs / 1000} s` : 'server unreachable' };
  }
}

function memoryFile(config) {
  const key = createHash('sha256').update(config.url).digest('hex').slice(0, 16);
  return path.join(config.stateDir, `agenttickets-unreachable-${key}.json`);
}

function rememberedUnreachable(file, now) {
  try {
    const { until } = JSON.parse(readFileSync(file, 'utf8'));
    return typeof until === 'number' && now < until && until - now <= UNREACHABLE_MEMORY_MS;
  } catch {
    return false;
  }
}

function remember(file, now) {
  try {
    writeFileSync(file, JSON.stringify({ until: now + UNREACHABLE_MEMORY_MS }));
  } catch {
    // Without the memory the next call just waits for its timeout again.
  }
}

function forget(file) {
  try {
    rmSync(file, { force: true });
  } catch {
    // Nothing to forget.
  }
}

function parse(text, status) {
  try {
    return { ok: true, status, data: JSON.parse(text) };
  } catch {
    return { ok: false, status, problem: 'answer is not JSON' };
  }
}

function describeStatus(status) {
  if (status === 401) {
    return 'token rejected (HTTP 401)';
  }

  return status === 403 ? 'access denied (HTTP 403)' : `HTTP ${status}`;
}
