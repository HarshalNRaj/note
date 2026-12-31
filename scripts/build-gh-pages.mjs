import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.resolve(rootDir, 'dist');
const serverTsPath = path.resolve(rootDir, 'server.ts');

// 1. Run Vite static build configured for GitHub Pages subpaths
console.log('Building static site for GitHub Pages...');
execSync('npx vite build', {
  stdio: 'inherit',
  env: {
    ...process.env,
    GITHUB_PAGES: 'true',
    VITE_STATIC_PAGES: 'true',
  },
});

// 2. Extract Vishrutha's exact letter from server.ts so src/ stays clean
const serverSrc = fs.readFileSync(serverTsPath, 'utf8');
const letterMatch = serverSrc.match(/const VISHRUTHA_LETTER = `([\s\S]*?)`;/);
if (!letterMatch) {
  throw new Error('Could not find VISHRUTHA_LETTER in server.ts');
}

const payload = {
  id: 1,
  name: 'Vishrutha',
  slug: 'vishrutha',
  caption: 'Unexpected friendships often become the best ones.',
  starColor: '#F6E2B3',
  posX: 50,
  posY: 42,
  photoUrl: './assets/aistudio/IMG-20261231-WA0017_7bbc8426.jpg',
  isFeatured: true,
  sortOrder: 1,
  isLetterLocked: false,
  greeting: 'Dear Vishrutha,',
  quote: 'Unexpected friendships often become the best ones.',
  letter: letterMatch[1],
  signOff: 'With warm wishes,\nHarshal N Raj',
};

// Lightweight encoding so the letter is not casually readable in plain text
const key = '2027-01-01T00:00:00+05:30';
const utf8Bytes = Buffer.from(JSON.stringify(payload), 'utf8');
const keyBytes = Buffer.from(key, 'utf8');
const encoded = Buffer.alloc(utf8Bytes.length);
for (let i = 0; i < utf8Bytes.length; i++) {
  encoded[i] = utf8Bytes[i] ^ keyBytes[i % keyBytes.length];
}

fs.writeFileSync(
  path.resolve(distDir, 'capsule-letter.json'),
  JSON.stringify({ v: 1, d: encoded.toString('base64') }),
  'utf8'
);

// 3. Ensure GitHub Pages serves everything directly without Jekyll filtering
fs.writeFileSync(path.resolve(distDir, '.nojekyll'), '', 'utf8');

console.log('GitHub Pages build ready in dist/ (with capsule-letter.json & .nojekyll).');
