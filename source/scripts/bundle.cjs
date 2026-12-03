// Bundle the build output into a standalone HTML file without changing the published copy.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const dist = path.resolve(__dirname, '../dist');
const read = file => fs.readFileSync(path.join(dist, file), 'utf8').replace(/\r\n?/g, '\n');
const hash = content => `'sha256-${crypto.createHash('sha256').update(content).digest('base64')}'`;
const scripts = [];
const css = read('app.css');
let html = read('index.html')
  .replace(/^[\t ]*<script defer src="([\w.-]+\.js)"><\/script>\n/gm, (_, file) => {
    const source = read(file);
    if (/<\/script/i.test(source)) throw new Error(`Unexpected HTML closing tag in ${file}`);
    scripts.push(source);
    return '';
  })
  .replace('<link rel="stylesheet" href="app.css">', () => `<style>${css}</style>`);

if (scripts.length !== 8 || /<\/style/i.test(css)) throw new Error('Unexpected application assets');
html = html.replace("script-src 'self'; style-src 'self'", `script-src ${scripts.map(hash).join(' ')}; style-src ${hash(css)}`)
  .replace('</body>', () => `${scripts.map(source => `<script>${source}</script>`).join('\n')}\n</body>`);
fs.writeFileSync(path.join(dist, 'standalone.html'), html);
