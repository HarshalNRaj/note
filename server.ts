import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';

// Exact unlock instant: January 1, 2027, 12:00 AM IST (Asia/Kolkata, UTC+05:30)
const UNLOCK_TIME_ISO = '2027-01-01T00:00:00+05:30';
const UNLOCK_TIME_MS = Date.parse(UNLOCK_TIME_ISO);
const TIMEZONE = 'Asia/Kolkata';

// HOST DESIGN MODE: locked strictly until January 1, 2027, 12:00 AM IST.
const HOST_DESIGN_MODE = false;

const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'capsule.db');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Initialize SQLite database (built-in node:sqlite in Node 22+)
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS friends (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    caption TEXT NOT NULL DEFAULT 'A special person in my 2026.',
    star_color TEXT NOT NULL DEFAULT '#E8C98A',
    pos_x REAL NOT NULL DEFAULT 50,
    pos_y REAL NOT NULL DEFAULT 50,
    photo_url TEXT NOT NULL DEFAULT '',
    greeting TEXT NOT NULL DEFAULT '',
    quote TEXT NOT NULL DEFAULT '',
    letter TEXT NOT NULL DEFAULT '',
    sign_off TEXT NOT NULL DEFAULT '',
    is_featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS wishes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author_name TEXT NOT NULL,
    wish_text TEXT NOT NULL,
    pos_x REAL NOT NULL DEFAULT 50,
    pos_y REAL NOT NULL DEFAULT 50,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

const MAIN_WISH_DATA = {
  title: 'To my favourite people,',
  paragraphs: [
    'As we step into 2027, I just want to take a moment to appreciate each one of you.',
    'Life gets busy, days pass quickly, and sometimes we forget to tell the people around us how much they mean to us.',
    'But before another year begins, I want you to know that having you as a part of my journey made 2026 a little more beautiful.',
    'Thank you for the random conversations, the laughter, the silly moments, the unforgettable memories and even the little things that might have seemed ordinary at the time.',
    "I don't know what 2027 has planned for any of us, but I genuinely hope it brings you happiness that stays, opportunities that excite you, success that makes you proud, peace when life gets overwhelming, and people who appreciate you just as much as you deserve.",
    "May you achieve the things you've been silently wishing for. May you find courage in difficult moments, reasons to smile on ordinary days, and countless beautiful memories along the way.",
    'No matter where life takes us, I hope we continue to have reasons to look back and smile.',
    "Here's to another year of growing, laughing, making memories and being there for one another.",
  ],
  closing: 'Happy New Year 2027!',
  signOff: 'With lots of love,\nYour friend ❤️',
};

const WORDS_THAT_MATTER = [
  'Some people make your world brighter without even trying.',
  'Years may change, places may change, but some connections remain special.',
  'Not every beautiful memory needs a perfect picture. Sometimes, the people in it are enough.',
  "Some friendships are life's unexpected little gifts.",
];

const VISHRUTHA_LETTER = `Well, where do I even start? ❤️

Looking back at 2026, I didn't want the year to end without telling you something honestly — not just fancy New Year wishes, but what I genuinely feel about our friendship.

The truth is, I'm really sorry for the time I misread things and drifted away from you without really understanding. I know I could have handled that better. Getting to know who you really are — and having this friendship today — means more to me than I usually say out loud.

What matters most to me is what we built after that. You're someone I can genuinely laugh with, talk to without pretending, and actually count on. In a year full of rushed days and changing people, having a friendship that feels this honest and comforting is really rare.

As we step into 2027, I truly wish you peace on the hard days, happiness that stays, and success in every dream you're working toward. I hope this new year gives you countless reasons to smile — and plenty more good memories for us to look back on.

Happy New Year 2027, Vishrutha! ❤️

Stay happy and keep smiling.`;

function seedDatabase() {
  const countRow = db.prepare('SELECT COUNT(*) AS count FROM friends').get() as { count: number };
  if (countRow.count === 0) {
    const insertFriend = db.prepare(`
      INSERT INTO friends
        (name, slug, caption, star_color, pos_x, pos_y, photo_url, greeting, quote, letter, sign_off, is_featured, sort_order)
      VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedFriends = [
      {
        name: 'Vishrutha',
        slug: 'vishrutha',
        caption: 'Unexpected friendships often become the best ones.',
        starColor: '#F6E2B3',
        posX: 50,
        posY: 42,
        photoUrl: '/assets/aistudio/IMG-20261231-WA0017_7bbc8426.jpg',
        greeting: 'Dear Vishrutha,',
        quote: "No matter how unexpectedly a friendship begins, sometimes it turns out to be something worth appreciating.",
        letter: VISHRUTHA_LETTER,
        signOff: 'With warm wishes,\nHarshal N Raj',
        isFeatured: 1,
        sortOrder: 1,
      },
      {
        name: 'Aarav',
        slug: 'aarav',
        caption: 'A special person in my 2026.',
        starColor: '#E8C98A',
        posX: 22,
        posY: 32,
        photoUrl: '/src/assets/images/portrait_aarav_1798716575763.jpg',
        greeting: 'Dear Aarav,',
        quote: 'Some people make ordinary days feel quietly lighter just by being around.',
        letter:
          'This is an editable placeholder letter waiting for your personal words.\n\nYou can update this message anytime from Creator Studio — share what you appreciate about this friendship, the wish you hold for them in 2027, and a note that sounds genuinely like you.\n\nWishing you a calm, joyful, and fulfilling 2027 filled with opportunities that excite you and moments that make you smile.',
        signOff: 'With warm wishes,\nYour friend',
        isFeatured: 0,
        sortOrder: 2,
      },
      {
        name: 'Ananya',
        slug: 'ananya',
        caption: 'A special person in my 2026.',
        starColor: '#F2D7A8',
        posX: 78,
        posY: 28,
        photoUrl: '/src/assets/images/portrait_ananya_1798716574476.jpg',
        greeting: 'Dear Ananya,',
        quote: 'Some friendships are life’s unexpected little gifts.',
        letter:
          'This is an editable placeholder letter waiting for your personal words.\n\nOpen Creator Studio to replace this photo and write a heartfelt message directly from you — no scripted memories, just honest appreciation for the year behind us.\n\nMay 2027 bring you kindness, courage on tough days, and plenty of reasons to look back and smile.',
        signOff: 'With warm wishes,\nYour friend',
        isFeatured: 0,
        sortOrder: 3,
      },
      {
        name: 'Rohan',
        slug: 'rohan',
        caption: 'A special person in my 2026.',
        starColor: '#D9C2FF',
        posX: 28,
        posY: 70,
        photoUrl: '/src/assets/images/portrait_rohan_1798716575013.jpg',
        greeting: 'Dear Rohan,',
        quote: 'Years may change, places may change, but some connections remain special.',
        letter:
          'This is an editable placeholder letter waiting for your personal words.\n\nUse Creator Studio to customize their name, upload their real photograph, and write your own New Year note whenever you are ready.\n\nHere is to steady progress, good health, and a genuinely bright 2027 ahead.',
        signOff: 'With warm wishes,\nYour friend',
        isFeatured: 0,
        sortOrder: 4,
      },
      {
        name: 'Meera',
        slug: 'meera',
        caption: 'A special person in my 2026.',
        starColor: '#F5C9B2',
        posX: 74,
        posY: 68,
        photoUrl: '/src/assets/images/portrait_meera_1798716576042.jpg',
        greeting: 'Dear Meera,',
        quote: 'Not every beautiful memory needs a perfect picture. Sometimes, the people in it are enough.',
        letter:
          'This is an editable placeholder letter waiting for your personal words.\n\nReplace this message in Creator Studio with your real thoughts, appreciation, and wishes as we welcome 2027.\n\nWishing you peace when life feels busy, pride in everything you build, and happiness that stays.',
        signOff: 'With warm wishes,\nYour friend',
        isFeatured: 0,
        sortOrder: 5,
      },
      {
        name: 'Kabir',
        slug: 'kabir',
        caption: 'A special person in my 2026.',
        starColor: '#C5D8FF',
        posX: 52,
        posY: 79,
        photoUrl: '',
        greeting: 'Dear Kabir,',
        quote: 'A good friend turns an ordinary season into something worth remembering.',
        letter:
          'This is an editable placeholder letter waiting for your personal words.\n\nAdd a real photograph and personalize this message anytime from Creator Studio.\n\nMay 2027 be kind, inspiring, and full of moments that make you genuinely happy.',
        signOff: 'With warm wishes,\nYour friend',
        isFeatured: 0,
        sortOrder: 6,
      },
    ];

    for (const f of seedFriends) {
      insertFriend.run(
        f.name,
        f.slug,
        f.caption,
        f.starColor,
        f.posX,
        f.posY,
        f.photoUrl,
        f.greeting,
        f.quote,
        f.letter,
        f.signOff,
        f.isFeatured,
        f.sortOrder
      );
    }
  }

  const wishCount = db.prepare('SELECT COUNT(*) AS count FROM wishes').get() as { count: number };
  if (wishCount.count === 0) {
    const insertWish = db.prepare(
      'INSERT INTO wishes (author_name, wish_text, pos_x, pos_y) VALUES (?, ?, ?, ?)'
    );
    const seedWishes = [
      ['2027 Starlight', 'May your quietest efforts finally bloom into the success you deserve.', 18, 28],
      ['Midnight Wish', 'May peace find you easily on the nights that feel overwhelming.', 42, 20],
      ['New Horizon', 'May you meet people who appreciate your warmth without making you earn it.', 68, 34],
      ['Golden Hour', 'May ordinary days surprise you with small, unforgettable reasons to smile.', 84, 58],
      ['Quiet Promise', 'May we keep finding excuses to laugh together long after college ends.', 30, 66],
      ['First Dawn', 'May every brave step you take in 2027 lead somewhere deeply rewarding.', 58, 76],
    ];
    for (const [author, text, x, y] of seedWishes) {
      insertWish.run(author, text, x, y);
    }
  }
}

seedDatabase();

// Session store in memory for creator authentication
interface AdminSession {
  previewUnlock: boolean;
  expiresAt: number;
}
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const sessions = new Map<string, AdminSession>();

setInterval(() => {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (session.expiresAt <= now) {
      sessions.delete(token);
    }
  }
}, 15 * 60 * 1000).unref();

// Password hashing helpers (scrypt + random salt)
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const expected = Buffer.from(keyHex, 'hex');
    const actual = crypto.scryptSync(password, salt, expected.length);
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const bufA = crypto.createHash('sha256').update(a).digest();
  const bufB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

function getEnvAdminPassword(): string {
  return (process.env.CAPSULE_ADMIN_PASSWORD ?? '').trim();
}

function getStoredAdminHash(): string | null {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('admin_password_hash') as
    | { value: string }
    | undefined;
  return row ? row.value : null;
}

function isAdminConfigured(): boolean {
  return getEnvAdminPassword().length > 0 || Boolean(getStoredAdminHash());
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function getActiveSession(req: Request): AdminSession | null {
  const token = extractBearerToken(req);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session;
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const session = getActiveSession(req);
  if (!session) {
    res.status(401).json({ error: 'Creator sign-in required.' });
    return;
  }
  next();
}

function isUnlockedByClock(): boolean {
  return Date.now() >= UNLOCK_TIME_MS;
}

function canViewLetters(req: Request): boolean {
  if (HOST_DESIGN_MODE) return true;
  if (isUnlockedByClock()) return true;
  const session = getActiveSession(req);
  return Boolean(session?.previewUnlock);
}

function normalizeGoogleDriveUrl(rawUrl: string): string {
  // Supports:
  // - https://drive.google.com/file/d/<FILE_ID>/view?usp=sharing
  // - https://drive.google.com/open?id=<FILE_ID>
  // - https://drive.google.com/uc?export=view&id=<FILE_ID>
  // - https://drive.google.com/thumbnail?id=<FILE_ID>
  try {
    const u = new URL(rawUrl);
    if (!/(^|\.)drive\.google\.com$/i.test(u.hostname)) {
      return rawUrl;
    }
    const fileMatch = u.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
    const idParam = u.searchParams.get('id');
    const fileId = fileMatch?.[1] || (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam) ? idParam : null);
    if (fileId) {
      return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`;
    }
  } catch {
    return rawUrl;
  }
  return rawUrl;
}

function sanitizePhotoUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/api/uploads/')
  ) {
    if (trimmed.includes('..') || trimmed.includes('\\')) return '';
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return normalizeGoogleDriveUrl(parsed.toString());
    }
  } catch {
    return '';
  }
  return '';
}

function clampCoord(val: unknown, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(8, Math.min(92, Math.round(n * 10) / 10));
}

function toSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const suffix = crypto.randomBytes(2).toString('hex');
  return `${base || 'friend'}-${suffix}`;
}

interface FriendRow {
  id: number;
  name: string;
  slug: string;
  caption: string;
  star_color: string;
  pos_x: number;
  pos_y: number;
  photo_url: string;
  greeting: string;
  quote: string;
  letter: string;
  sign_off: string;
  is_featured: number;
  sort_order: number;
  created_at: string;
}

function formatPublicFriend(row: FriendRow, unlocked: boolean) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    caption: row.caption,
    starColor: row.star_color,
    posX: row.pos_x,
    posY: row.pos_y,
    photoUrl: sanitizePhotoUrl(row.photo_url),
    isFeatured: row.is_featured === 1,
    sortOrder: row.sort_order,
    isLetterLocked: !unlocked,
  };
}

function formatFullFriend(row: FriendRow) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    caption: row.caption,
    starColor: row.star_color,
    posX: row.pos_x,
    posY: row.pos_y,
    photoUrl: sanitizePhotoUrl(row.photo_url),
    greeting: row.greeting,
    quote: row.quote,
    letter: row.letter,
    signOff: row.sign_off,
    isFeatured: row.is_featured === 1,
    sortOrder: row.sort_order,
    isLetterLocked: false,
  };
}

// Configure secure image upload handling
const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TO_EXT[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, or WebP images are allowed.'));
    }
  },
});

function formatIstDisplay(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: TIMEZONE,
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(iso));
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Basic security headers (no X-Frame-Options so AI Studio iframe works)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Capsule status endpoint — authoritative server clock in Asia/Kolkata
  app.get('/api/capsule/status', (req, res) => {
    const nowMs = Date.now();
    const clockUnlocked = nowMs >= UNLOCK_TIME_MS;
    const session = getActiveSession(req);
    const previewMode = Boolean(session?.previewUnlock);
    const isUnlocked = HOST_DESIGN_MODE || clockUnlocked || previewMode;
    const remainingMs = Math.max(0, UNLOCK_TIME_MS - nowMs);

    res.json({
      isUnlocked,
      clockUnlocked,
      isDesignMode: HOST_DESIGN_MODE,
      isPreviewMode: previewMode,
      isOwnerAuthenticated: Boolean(session),
      hasAdminConfigured: isAdminConfigured(),
      serverTimeIso: new Date(nowMs).toISOString(),
      unlockTimeIso: UNLOCK_TIME_ISO,
      unlockTimeIstDisplay: formatIstDisplay(UNLOCK_TIME_ISO),
      remainingMs,
      timezone: TIMEZONE,
    });
  });

  // Public friends metadata list (NEVER exposes personalized letters before unlock)
  app.get('/api/friends', (req, res) => {
    const unlocked = canViewLetters(req);
    const rows = db
      .prepare('SELECT * FROM friends ORDER BY is_featured DESC, sort_order ASC, id ASC')
      .all() as unknown as FriendRow[];
    res.json({
      unlocked,
      friends: rows.map((row) => formatPublicFriend(row, unlocked)),
    });
  });

  // Protected individual friend letter (403 before midnight IST unless creator preview)
  app.get('/api/friends/:id/letter', (req, res) => {
    if (!canViewLetters(req)) {
      res.status(403).json({
        error: 'This letter is sealed until January 1, 2027 at 12:00 AM IST.',
        unlockTimeIso: UNLOCK_TIME_ISO,
        timezone: TIMEZONE,
      });
      return;
    }

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid friend ID.' });
      return;
    }

    const row = db.prepare('SELECT * FROM friends WHERE id = ?').get(id) as FriendRow | undefined;
    if (!row) {
      res.status(404).json({ error: 'Friend not found.' });
      return;
    }

    res.json({ friend: formatFullFriend(row) });
  });

  // Protected central New Year wish
  app.get('/api/main-wish', (req, res) => {
    if (!canViewLetters(req)) {
      res.status(403).json({
        error: 'The New Year wish is sealed until January 1, 2027 at 12:00 AM IST.',
        unlockTimeIso: UNLOCK_TIME_ISO,
        timezone: TIMEZONE,
      });
      return;
    }
    res.json({ wish: MAIN_WISH_DATA });
  });

  // Curated quotes
  app.get('/api/quotes', (_req, res) => {
    res.json({ quotes: WORDS_THAT_MATTER });
  });

  // Interactive wishes sky
  app.get('/api/wishes', (_req, res) => {
    const rows = db
      .prepare('SELECT id, author_name, wish_text, pos_x, pos_y, created_at FROM wishes ORDER BY id DESC LIMIT 40')
      .all() as Array<{
      id: number;
      author_name: string;
      wish_text: string;
      pos_x: number;
      pos_y: number;
      created_at: string;
    }>;

    res.json({
      wishes: rows.map((r) => ({
        id: r.id,
        authorName: r.author_name,
        wishText: r.wish_text,
        posX: r.pos_x,
        posY: r.pos_y,
        createdAt: r.created_at,
      })),
    });
  });

  app.post('/api/wishes', (req, res) => {
    const rawAuthor = typeof req.body?.authorName === 'string' ? req.body.authorName.trim() : '';
    const rawWish = typeof req.body?.wishText === 'string' ? req.body.wishText.trim() : '';

    if (rawWish.length < 4 || rawWish.length > 260) {
      res.status(400).json({ error: 'Please write a wish between 4 and 260 characters.' });
      return;
    }

    const authorName = (rawAuthor || 'A friend').slice(0, 40);
    const posX = Math.round((12 + Math.random() * 76) * 10) / 10;
    const posY = Math.round((16 + Math.random() * 68) * 10) / 10;

    const result = db
      .prepare('INSERT INTO wishes (author_name, wish_text, pos_x, pos_y) VALUES (?, ?, ?, ?)')
      .run(authorName, rawWish, posX, posY);

    res.status(201).json({
      wish: {
        id: Number(result.lastInsertRowid),
        authorName,
        wishText: rawWish,
        posX,
        posY,
        createdAt: new Date().toISOString(),
      },
    });
  });

  // Safe image upload serving (path-traversal protected)
  app.get('/api/uploads/:filename', (req, res) => {
    const requested = path.basename(req.params.filename);
    if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(requested)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const resolved = path.resolve(UPLOAD_DIR, requested);
    if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Image not found.' });
      return;
    }
    res.sendFile(resolved);
  });

  // --- Creator Studio Authentication & Management ---

  // First-run creator password setup (locks itself permanently once claimed or if env secret is set)
  app.post('/api/admin/claim', (req, res) => {
    if (getEnvAdminPassword().length > 0) {
      res.status(409).json({ error: 'Creator passcode is already configured in server secrets.' });
      return;
    }
    if (getStoredAdminHash()) {
      res.status(409).json({ error: 'Creator password has already been claimed. Please sign in.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Choose a creator password between 6 and 128 characters.' });
      return;
    }

    const hash = hashPassword(password);
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('admin_password_hash', hash);

    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, { previewUnlock: false, expiresAt: Date.now() + SESSION_TTL_MS });
    res.status(201).json({ token, previewUnlock: false });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    const envPassword = getEnvAdminPassword();
    let ok = false;
    if (envPassword.length > 0) {
      ok = timingSafeStringMatch(password, envPassword);
    } else {
      const storedHash = getStoredAdminHash();
      if (!storedHash) {
        res.status(409).json({ error: 'No creator password set yet. Claim it first.' });
        return;
      }
      ok = verifyPasswordHash(password, storedHash);
    }

    if (!ok) {
      res.status(401).json({ error: 'Incorrect creator password.' });
      return;
    }

    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, { previewUnlock: false, expiresAt: Date.now() + SESSION_TTL_MS });
    res.json({ token, previewUnlock: false });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  app.post('/api/admin/preview', requireAdmin, (req, res) => {
    const session = getActiveSession(req);
    if (!session) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }
    session.previewUnlock = Boolean(req.body?.enabled);
    res.json({ isPreviewMode: session.previewUnlock });
  });

  app.get('/api/admin/friends', requireAdmin, (_req, res) => {
    const rows = db
      .prepare('SELECT * FROM friends ORDER BY is_featured DESC, sort_order ASC, id ASC')
      .all() as unknown as FriendRow[];
    res.json({ friends: rows.map(formatFullFriend) });
  });

  app.post('/api/admin/friends', requireAdmin, (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 60) : '';
    if (!name) {
      res.status(400).json({ error: 'Friend name is required.' });
      return;
    }
    const caption =
      (typeof req.body?.caption === 'string' ? req.body.caption.trim() : '') ||
      'A special person in my 2026.';
    const starColor =
      typeof req.body?.starColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(req.body.starColor)
        ? req.body.starColor
        : '#E8C98A';
    const posX = clampCoord(req.body?.posX, 50);
    const posY = clampCoord(req.body?.posY, 50);
    const photoUrl = sanitizePhotoUrl(req.body?.photoUrl);
    const greeting =
      typeof req.body?.greeting === 'string' ? req.body.greeting.trim().slice(0, 120) : `Dear ${name},`;
    const quote = typeof req.body?.quote === 'string' ? req.body.quote.trim().slice(0, 280) : '';
    const letter = typeof req.body?.letter === 'string' ? req.body.letter.trim().slice(0, 6000) : '';
    const signOff =
      typeof req.body?.signOff === 'string' ? req.body.signOff.trim().slice(0, 160) : 'With warm wishes,\nYour friend';
    const isFeatured = req.body?.isFeatured ? 1 : 0;

    const maxOrder = db
      .prepare('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM friends')
      .get() as { maxOrder: number };

    const slug = toSlug(name);
    const result = db
      .prepare(`
        INSERT INTO friends
          (name, slug, caption, star_color, pos_x, pos_y, photo_url, greeting, quote, letter, sign_off, is_featured, sort_order)
        VALUES
          (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        name,
        slug,
        caption.slice(0, 140),
        starColor,
        posX,
        posY,
        photoUrl,
        greeting,
        quote,
        letter,
        signOff,
        isFeatured,
        maxOrder.maxOrder + 1
      );

    const created = db
      .prepare('SELECT * FROM friends WHERE id = ?')
      .get(Number(result.lastInsertRowid)) as unknown as FriendRow;
    res.status(201).json({ friend: formatFullFriend(created) });
  });

  app.put('/api/admin/friends/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid friend ID.' });
      return;
    }

    const existing = db.prepare('SELECT * FROM friends WHERE id = ?').get(id) as FriendRow | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Friend not found.' });
      return;
    }

    const name =
      typeof req.body?.name === 'string' && req.body.name.trim()
        ? req.body.name.trim().slice(0, 60)
        : existing.name;
    const caption =
      typeof req.body?.caption === 'string' ? req.body.caption.trim().slice(0, 140) : existing.caption;
    const starColor =
      typeof req.body?.starColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(req.body.starColor)
        ? req.body.starColor
        : existing.star_color;
    const posX = req.body?.posX !== undefined ? clampCoord(req.body.posX, existing.pos_x) : existing.pos_x;
    const posY = req.body?.posY !== undefined ? clampCoord(req.body.posY, existing.pos_y) : existing.pos_y;
    const photoUrl =
      req.body?.photoUrl !== undefined ? sanitizePhotoUrl(req.body.photoUrl) : existing.photo_url;
    const greeting =
      typeof req.body?.greeting === 'string' ? req.body.greeting.trim().slice(0, 120) : existing.greeting;
    const quote = typeof req.body?.quote === 'string' ? req.body.quote.trim().slice(0, 280) : existing.quote;
    const letter = typeof req.body?.letter === 'string' ? req.body.letter.trim().slice(0, 6000) : existing.letter;
    const signOff =
      typeof req.body?.signOff === 'string' ? req.body.signOff.trim().slice(0, 160) : existing.sign_off;
    const isFeatured =
      req.body?.isFeatured !== undefined ? (req.body.isFeatured ? 1 : 0) : existing.is_featured;

    db.prepare(`
      UPDATE friends
      SET name = ?, caption = ?, star_color = ?, pos_x = ?, pos_y = ?, photo_url = ?,
          greeting = ?, quote = ?, letter = ?, sign_off = ?, is_featured = ?
      WHERE id = ?
    `).run(
      name,
      caption || 'A special person in my 2026.',
      starColor,
      posX,
      posY,
      photoUrl,
      greeting,
      quote,
      letter,
      signOff,
      isFeatured,
      id
    );

    const updated = db.prepare('SELECT * FROM friends WHERE id = ?').get(id) as unknown as FriendRow;
    res.json({ friend: formatFullFriend(updated) });
  });

  app.delete('/api/admin/friends/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid friend ID.' });
      return;
    }
    const result = db.prepare('DELETE FROM friends WHERE id = ?').run(id);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Friend not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Safe image upload for friend Polaroids
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    upload.single('photo')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err.message || 'Image upload failed.' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'No image file provided.' });
        return;
      }
      const ext = ALLOWED_MIME_TO_EXT[req.file.mimetype];
      if (!ext) {
        res.status(400).json({ error: 'Unsupported image type.' });
        return;
      }
      const filename = `friend_${crypto.randomUUID()}${ext}`;
      const targetPath = path.resolve(UPLOAD_DIR, filename);
      if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid destination path.' });
        return;
      }
      fs.writeFileSync(targetPath, req.file.buffer);
      res.status(201).json({ photoUrl: `/api/uploads/${filename}` });
    });
  });

  // Mount Vite middleware in dev, or static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`The 12:00 Time Capsule server running on http://localhost:${port}`);
    console.log(`Target unlock (IST): ${UNLOCK_TIME_ISO} (${formatIstDisplay(UNLOCK_TIME_ISO)})`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
