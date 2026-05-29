// Entry the action invokes: read flags (+ token from env), run the git commands. No logic of its own.
import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { cloneCommands } from './clone.mjs';

const { values } = parseArgs({
  options: {
    repository: { type: 'string' },
    ref: { type: 'string' },
    path: { type: 'string' },
  },
});

for (const name of ['repository', 'ref', 'path']) {
  if (!values[name]) {
    console.error(`missing required --${name}`);
    process.exit(1);
  }
}

const token = process.env.CLONE_TOKEN ?? '';
if (token) console.log(`::add-mask::${token}`); // keep it out of logs

for (const [command, args] of cloneCommands({ repository: values.repository, ref: values.ref, dir: values.path, token })) {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

console.log(`✅ cloned ${values.repository}@${values.ref} → ${values.path}`);
