#!/usr/bin/env node
// Claude Code SessionEnd hook of AgentTickets: when a session ends (exit, /clear, switching with /resume, logout), it
// releases the tickets the session still claims. After /clear or a fork Claude Code goes on under a new session id, and
// the old id could never release them; without this they stay blocked until the claims expire. Every reason counts:
// an ended session works on nothing, and a resumed one claims again when it continues a ticket. Fails open and quietly:
// Claude Code ignores the output of SessionEnd hooks, and nothing here may delay the exit for long.
import { readConfig } from './lib/config.mjs';
import { readHookInput, runHook } from './lib/hook-io.mjs';
import { callApi } from './lib/http.mjs';

runHook({
  watchdogMs: 4000,
  fallback: () => null,
  main: async () => {
    await releaseClaims(await readHookInput());
    return null;
  },
});

async function releaseClaims(input) {
  const sessionId = typeof input?.session_id === 'string' && input.session_id ? input.session_id : null;
  const config = readConfig();
  if (!sessionId || config.problem) {
    return;
  }

  await callApi(config, 'POST', `/api/sessions/${encodeURIComponent(sessionId)}/release-claims`, undefined, {
    timeoutMs: config.sessionEndTimeoutMs,
  });
}
