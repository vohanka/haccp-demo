// Where the session works: repository name and branch, read with git (short timeout, never throws).
import { execFileSync } from 'node:child_process';

const GIT_TIMEOUT_MS = 2000;

/**
 * @param {string} cwd the session's working directory
 * @param {string | null} repositoryOverride AGENTTICKETS_REPOSITORY, wins over git
 * @returns {{ repository: string | null, branch: string | null }}
 */
export function workspaceInfo(cwd, repositoryOverride = null) {
  return {
    repository: repositoryOverride ?? repositoryName(cwd),
    branch: currentBranch(cwd),
  };
}

/** The name of the origin remote's repository, else of the working tree's folder, else of the folder itself. */
export function repositoryName(cwd) {
  return repositoryNameFromRemote(git(cwd, ['remote', 'get-url', 'origin']))
    ?? lastSegment(git(cwd, ['rev-parse', '--show-toplevel']))
    ?? lastSegment(cwd);
}

/**
 * The checked-out branch; null on a detached HEAD or outside git. `symbolic-ref` rather than
 * `rev-parse --abbrev-ref HEAD`: it also names the branch of a repository without commits and fails on a detached HEAD
 * instead of answering "HEAD".
 */
export function currentBranch(cwd) {
  return git(cwd, ['symbolic-ref', '--short', '-q', 'HEAD']);
}

/** `git@github.com:owner/Repo.git`, `https://host/owner/Repo.git`, `C:\repos\Repo` → `Repo`. */
export function repositoryNameFromRemote(remoteUrl) {
  if (!remoteUrl) {
    return null;
  }

  return lastSegment(remoteUrl.trim().replace(/[\\/]+$/, '').replace(/\.git$/i, '').split(':').pop());
}

function lastSegment(value) {
  if (!value) {
    return null;
  }

  const segments = value.split(/[\\/]+/).filter(Boolean);
  return segments.length > 0 ? segments[segments.length - 1] : null;
}

function git(cwd, args) {
  try {
    const output = execFileSync('git', args, {
      cwd,
      encoding: 'utf8',
      timeout: GIT_TIMEOUT_MS,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return output || null;
  } catch {
    return null;
  }
}
