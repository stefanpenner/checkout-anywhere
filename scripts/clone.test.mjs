import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { cloneCommands } from './clone.mjs';

describe('cloneCommands', () => {
  it('inits, adds the plain remote, fetches the ref, and checks out FETCH_HEAD', () => {
    const cmds = cloneCommands({ repository: 'o/repo', ref: 'abc123', dir: '../_x', token: '' });
    assert.deepEqual(cmds, [
      ['git', ['init', '-q', '../_x']],
      ['git', ['-C', '../_x', 'remote', 'add', 'origin', 'https://github.com/o/repo.git']],
      ['git', ['-C', '../_x', 'fetch', '-q', '--depth', '1', 'origin', 'abc123']],
      ['git', ['-C', '../_x', 'checkout', '-q', 'FETCH_HEAD']],
    ]);
  });

  it('adds an extraheader (not a URL token) when a token is given', () => {
    const cmds = cloneCommands({ repository: 'o/repo', ref: 'main', dir: 'd', token: 'secret' });
    const url = cmds.find(([, a]) => a.includes('add'))?.[1].at(-1);
    assert.equal(url, 'https://github.com/o/repo.git'); // token NOT in the URL
    const header = cmds.find(([, a]) => a.includes('http.https://github.com/.extraheader'));
    assert.ok(header, 'sets an auth extraheader');
    const expected = Buffer.from('x-access-token:secret').toString('base64');
    assert.match(header[1].at(-1), new RegExp(`AUTHORIZATION: basic ${expected}$`));
  });

  it('supports a SHA ref (fetched, then checked out as FETCH_HEAD)', () => {
    const cmds = cloneCommands({ repository: 'o/r', ref: 'deadbeef', dir: 'd', token: '' });
    assert.ok(cmds.some(([, a]) => a.includes('fetch') && a.includes('deadbeef')));
    assert.ok(cmds.some(([, a]) => a.includes('checkout') && a.includes('FETCH_HEAD')));
  });
});
