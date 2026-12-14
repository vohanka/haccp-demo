// How a hook talks to Claude Code: JSON on stdin, at most one JSON object on stdout, always exit code 0.
// A hook of AgentTickets fails open: whatever goes wrong (an exception, a hang), the session goes on.

/** Reads the hook input; null when stdin is empty or not a JSON object. */
export async function readHookInput(stream = process.stdin) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }

  try {
    const input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    return input !== null && typeof input === 'object' && !Array.isArray(input) ? input : null;
  } catch {
    return null;
  }
}

/**
 * Runs a hook. `main` returns the output object (or null for no output). If it throws or takes longer than
 * `watchdogMs`, `fallback` gives the output instead. The process always ends with exit code 0, after stdout is flushed.
 * @param {{ main: () => Promise<object | null>, fallback: () => object | null, watchdogMs: number }} hook
 */
export function runHook({ main, fallback, watchdogMs }) {
  let finished = false;
  const finish = (output) => {
    if (finished) {
      return;
    }

    finished = true;
    if (output) {
      process.stdout.write(JSON.stringify(output), () => process.exit(0));
    } else {
      process.exit(0);
    }
  };

  setTimeout(() => finish(safely(fallback)), watchdogMs).unref();
  main().then(finish, () => finish(safely(fallback)));
}

function safely(fallback) {
  try {
    return fallback();
  } catch {
    return null;
  }
}

/** Context for Claude at session start (hooks docs: `hookSpecificOutput.additionalContext`). */
export function sessionStartContext(text) {
  return { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } };
}

/** Keeps Claude from stopping; `reason` tells it what to do (hooks docs: Stop decision control). */
export function blockStop(reason) {
  return { decision: 'block', reason };
}
