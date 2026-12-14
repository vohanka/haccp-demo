#!/usr/bin/env node
// Claude Code SessionStart hook of AgentTickets: registers the session and injects where it stands (tickets of the
// branch, claimed and recent tickets, answered questions; after a compaction without marking the answers seen). Fails
// open: without the server the session goes on with a one-line note instead. Configuration: AGENTTICKETS_URL,
// AGENTTICKETS_TOKEN, optional AGENTTICKETS_REPOSITORY.
import { readConfig } from './lib/config.mjs';
import { workspaceInfo } from './lib/git.mjs';
import { readHookInput, runHook, sessionStartContext } from './lib/hook-io.mjs';
import { callApi } from './lib/http.mjs';
import { isSessionContext, marksContextSeen, renderSessionContext, unavailableNote } from './lib/session-context.mjs';

let sessionId = null;

runHook({
  watchdogMs: 8000,
  fallback: () => sessionStartContext(unavailableNote('session start hook did not finish', sessionId)),
  main: async () => sessionStartContext(await contextText()),
});

async function contextText() {
  const input = await readHookInput();
  sessionId = typeof input?.session_id === 'string' && input.session_id ? input.session_id : null;
  if (!sessionId) {
    return unavailableNote('the hook got no session id', null);
  }

  const config = readConfig();
  if (config.problem) {
    return unavailableNote(config.problem, sessionId);
  }

  const workspace = workspaceInfo(typeof input.cwd === 'string' && input.cwd ? input.cwd : process.cwd(), config.repository);
  const result = await callApi(config, 'POST', '/api/sessions/context', {
    sessionId,
    repository: workspace.repository,
    branch: workspace.branch,
    markSeen: marksContextSeen(input.source),
  });
  if (!result.ok) {
    return unavailableNote(result.problem, sessionId);
  }

  return isSessionContext(result.data)
    ? renderSessionContext(result.data, { sessionId, ...workspace })
    : unavailableNote('unexpected answer from the server', sessionId);
}
