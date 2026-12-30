// Puts what goes online into dist. Vercel runs this for each deploy (vercel.json). The recorded voices are not in it:
// they come from https://github.com/DoviMaj/learnctl-media, because they are bigger than one deploy may be.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const site = `${root}/dist`;
rmSync(site, { recursive: true, force: true });
mkdirSync(site);
cpSync(`${root}/index.html`, `${site}/index.html`);
console.log('dist: the page');
