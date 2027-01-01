// node ci/check-headers.mjs   (run after "hugo", before a deploy)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const walk = d => fs.readdirSync(d, { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const headers = fs.readFileSync('public/_headers', 'utf8');
const problems = new Set();
if (!/^\s+Content-Security-Policy:/m.test(headers)) problems.add('no Content-Security-Policy in public/_headers');
for (const line of headers.split('\n')) if (line.length > 2000) problems.add('a line is longer than 2000 characters');
for (const file of walk('public').filter(f => f.endsWith('.html'))) {
  const html = fs.readFileSync(file, 'utf8');
  for (const m of html.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/type=["']?(text\/plain|application\/(ld\+)?json|speculationrules)/i.test(m[1])) continue;
    const hash = 'sha256-' + crypto.createHash('sha256').update(m[2]).digest('base64');
    if (!headers.includes(`'${hash}'`)) problems.add(`add '${hash}' to script-src (first seen in ${file})`);
  }
  for (const m of html.matchAll(/<(?:script|link|img|iframe)[^>]*\s(?:src|href)=["']?(?:https?:)?\/\/(fonts\.googleapis|fonts\.gstatic|cdn\.jsdelivr|www\.youtube)\.[^>]*>/gi))
    problems.add(`${file}: loads from ${m[1]}`);
}
for (const p of problems) console.error('FAIL', p);
console.log(problems.size ? `${problems.size} problem(s)` : 'OK');
process.exit(problems.size ? 1 : 0);
