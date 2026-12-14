// Asks the server whether the session reported work during the turn: the transcript may lag behind (hooks docs) and an
// agent may also write through REST, which the transcript does not show as an AgentTickets tool. Only the journal
// kinds of reporting writes count (a claim or a link alone is no report), as in the transcript.
import { callApi } from './http.mjs';
import { REPORTING_JOURNAL_KINDS } from './tools.mjs';

/** The first query reaches back far enough to bracket any plausible difference between the client's and server's clock. */
const LOOKBACK_MS = 24 * 60 * 60 * 1000;

/** Uncertainty of the measured clock difference (half the round trip, timestamp rounding). */
const MARGIN_MS = 500;

/**
 * @param {{ url: string, token: string, timeoutMs: number, stopTimeoutMs: number, stateDir: string }} config
 * @param {string} sessionId
 * @param {string | null} turnStartedAt the local timestamp of the message that started the turn
 * @param {() => number} [now] the local clock
 * @returns {Promise<boolean | null>} true = reported, false = reported nothing, null = cannot tell (server down, error)
 */
export async function reportedDuringTurn(config, sessionId, turnStartedAt, now = Date.now) {
  const started = Date.parse(turnStartedAt ?? '');
  if (!sessionId || Number.isNaN(started)) {
    return null;
  }

  const sentAt = now();
  const wide = await activity(config, sessionId, new Date(started - LOOKBACK_MS), now);
  if (typeof wide !== 'object' || wide === null) {
    return wide;
  }

  // The turn's start on the server's clock: the local start shifted by the measured difference between the clocks.
  const skew = wide.serverNow - (sentAt + now()) / 2;
  const startedOnServer = started + skew - MARGIN_MS;
  const inTurn = wide.tickets.filter((ticket) => Date.parse(ticket.lastWrittenAt) >= startedOnServer);
  if (!inTurn.some(reports)) {
    return false; // no write in the turn, or only kinds that report nothing (even counting earlier ones)
  }

  // A ticket's kinds cover the whole lookback: ask again for the turn alone to see which kinds it wrote.
  const turn = await activity(config, sessionId, new Date(startedOnServer), now);
  return typeof turn === 'object' && turn !== null ? turn.tickets.some(reports) : turn;
}

function reports(ticket) {
  return Array.isArray(ticket.kinds) && ticket.kinds.some((kind) => REPORTING_JOURNAL_KINDS.includes(kind));
}

/** @returns {Promise<{ serverNow: number, tickets: any[] } | false | null>} false = the session is unknown (wrote nothing) */
async function activity(config, sessionId, since, now) {
  const query = `/api/sessions/${encodeURIComponent(sessionId)}/activity?since=${encodeURIComponent(since.toISOString())}`;
  const result = await callApi(config, 'GET', query, undefined, { timeoutMs: config.stopTimeoutMs, now });
  if (!result.ok) {
    return result.status === 404 ? false : null;
  }

  const serverNow = Date.parse(result.data?.serverNow ?? '');
  return Array.isArray(result.data?.tickets) && !Number.isNaN(serverNow) ? { serverNow, tickets: result.data.tickets } : null;
}
