// Turns on any hidden post whose release time has passed.
// A post is waiting when its frontmatter has both `draft: true` and a `publishAt` time.
// Run by .github/workflows/release-posts.yml. Posts without `publishAt` are never touched.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'content/posts';
const now = process.env.RELEASE_NOW ? new Date(process.env.RELEASE_NOW) : new Date();

for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
  const path = join(dir, file);
  const text = readFileSync(path, 'utf8');
  const head = text.match(/^---\r?\n[\s\S]*?\r?\n---/)?.[0];
  if (!head || !/^draft:\s*true\s*$/m.test(head)) continue;
  const at = head.match(/^publishAt:\s*["']?([^"'\r\n]+)["']?\s*$/m)?.[1];
  if (!at) continue;
  const due = new Date(at);
  if (Number.isNaN(due.getTime())) throw new Error(`${file}: publishAt is not a valid time: ${at}`);
  if (due > now) {
    console.log(`Waiting: ${file} until ${due.toISOString()}`);
    continue;
  }
  writeFileSync(path, text.replace(head, head.replace(/^draft:\s*true\s*$/m, 'draft: false')));
  console.log(`Released: ${file}`);
}
