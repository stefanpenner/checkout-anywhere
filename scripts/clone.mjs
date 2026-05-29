/**
 * Build the git commands to shallow-clone `repository` at `ref` into `dir`.
 *
 * Uses init + fetch + checkout (not `git clone --branch`) so `ref` can be a branch, tag, OR a
 * commit SHA. `dir` may be anywhere — including outside `$GITHUB_WORKSPACE` (e.g. `../_x`), which a
 * caller can then reference with `uses: ./../_x/...`. If `token` is set, auth goes in an
 * `extraheader` git config entry (never in the URL), so it isn't part of the remote URL in logs.
 *
 * Pure: returns an ordered list of `[command, args]`; runs nothing.
 */
export function cloneCommands({ repository, ref, dir, token }) {
  const url = `https://github.com/${repository}.git`;
  const commands = [
    ['git', ['init', '-q', dir]],
    ['git', ['-C', dir, 'remote', 'add', 'origin', url]],
  ];

  if (token) {
    const basic = Buffer.from(`x-access-token:${token}`).toString('base64');
    commands.push(['git', ['-C', dir, 'config', 'http.https://github.com/.extraheader', `AUTHORIZATION: basic ${basic}`]]);
  }

  commands.push(['git', ['-C', dir, 'fetch', '-q', '--depth', '1', 'origin', ref]]);
  commands.push(['git', ['-C', dir, 'checkout', '-q', 'FETCH_HEAD']]);
  return commands;
}
