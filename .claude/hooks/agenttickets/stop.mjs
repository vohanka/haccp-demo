#!/usr/bin/env node
// Claude Code Stop hook of AgentTickets: when the turn changed files (or committed) and wrote nothing to AgentTickets,
// it keeps Claude from stopping once and asks it to evaluate the turn's relevance to tickets. Read-only turns, a
// second stop (stop_hook_active) and every infrastructure problem let Claude stop. AGENTTICKETS_STOP_HOOK=off disables it.
import { readHookInput, runHook } from './lib/hook-io.mjs';
import { stopDecision } from './lib/stop-check.mjs';

runHook({
  watchdogMs: 8000,
  fallback: () => null,
  main: async () => stopDecision(await readHookInput()),
});
