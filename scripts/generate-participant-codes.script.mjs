import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const [countArgument, siteArgument] = process.argv.slice(2);
const count = Number(countArgument);

if (!Number.isInteger(count) || count < 1 || !siteArgument) {
  console.error('Usage: npm run participants -- <count> <site url>');
  process.exit(1);
}

const { module } = await runnerImport(join(projectRoot, 'src/domain/research/participant-code.model.ts'), {
  root: projectRoot,
  configFile: false,
});

const secureRandom = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const site = siteArgument.replace(/\/+$/, '');
const codes = new Set();
while (codes.size < count) codes.add(module.generateParticipantCode(secureRandom));

console.log('code,link');
for (const code of codes) console.log(`${code},${site}/#/research?p=${code}`);
