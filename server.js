const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3088;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const WISHES_FILE = path.join(DATA_DIR, 'wishes.json');
const KEY_FILE = path.join(DATA_DIR, '.seal.key');

// Strict unlock timestamp: default 2027-01-01 00:00:00 Beijing Time (UTC+8)
const UNLOCK_ISO = process.env.UNLOCK_ISO || '2027-01-01T00:00:00+08:00';
const UNLOCK_TIMESTAMP = new Date(UNLOCK_ISO).getTime();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.ico': 'image/x-icon',
};

// Ensure data directory and AES-256 encryption key exist (supports cloud env var SEAL_KEY)
fs.mkdirSync(DATA_DIR, { recursive: true });
let SEAL_KEY;
if (process.env.SEAL_KEY) {
  SEAL_KEY = crypto.createHash('sha256').update(process.env.SEAL_KEY).digest();
} else if (fs.existsSync(KEY_FILE)) {
  SEAL_KEY = Buffer.from(fs.readFileSync(KEY_FILE, 'utf8').trim(), 'hex');
} else {
  SEAL_KEY = crypto.randomBytes(32);
  fs.writeFileSync(KEY_FILE, SEAL_KEY.toString('hex'), { mode: 0o600 });
}

function encryptText(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', SEAL_KEY, iv);
  const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${enc.toString('hex')}`;
}

function decryptText(payload) {
  const [ivHex, tagHex, encHex] = payload.split(':');
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    SEAL_KEY,
    Buffer.from(ivHex, 'hex')
  );
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const dec = Buffer.concat([
    decipher.update(Buffer.from(encHex, 'hex')),
    decipher.final(),
  ]);
  return dec.toString('utf8');
}

function sanitizeRoom(raw) {
  const clean = String(raw || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  return clean || 'default';
}

function readWishesRaw() {
  if (!fs.existsSync(WISHES_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(WISHES_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function saveWishesRaw(list) {
  fs.writeFileSync(WISHES_FILE, JSON.stringify(list, null, 2), 'utf8');
}

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_POSTS = 20;
const rateBuckets = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const bucket = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (bucket.length >= RATE_MAX_POSTS) {
    rateBuckets.set(ip, bucket);
    return true;
  }
  bucket.push(now);
  rateBuckets.set(ip, bucket);
  return false;
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'no-referrer',
};

function sendJSON(res, status, data) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 100 * 1024) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  if (pathname === '/health') {
    return sendJSON(res, 200, { ok: true, unlockIso: UNLOCK_ISO });
  }

  // =========================================================================
  // API: Friend Wishes with Multi-Room Isolation + Strict Jan 1 Time-Lock
  // =========================================================================
  if (pathname === '/api/wishes' && req.method === 'GET') {
    const room = sanitizeRoom(parsedUrl.searchParams.get('room'));
    const now = Date.now();
    const isUnlocked = now >= UNLOCK_TIMESTAMP;
    const rawList = readWishesRaw().filter((item) => sanitizeRoom(item.room) === room);

    const wishes = rawList.map((item) => {
      const base = {
        id: item.id,
        room,
        sender: item.sender,
        sealStyle: item.sealStyle || 'cinnabar',
        createdAt: item.createdAt,
        locked: !isUnlocked,
      };
      // Strictly ONLY decrypt and return content after 2027-01-01 00:00:00+08:00
      if (isUnlocked && item.cipher) {
        try {
          base.content = decryptText(item.cipher);
        } catch {
          base.content = '（信笺解封异常）';
        }
      }
      return base;
    });

    return sendJSON(res, 200, {
      room,
      serverTime: now,
      unlockAt: UNLOCK_TIMESTAMP,
      unlockIso: UNLOCK_ISO,
      isUnlocked,
      count: wishes.length,
      wishes,
    });
  }

  if (pathname === '/api/wishes' && req.method === 'POST') {
    const clientIp =
      String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
    if (isRateLimited(clientIp)) {
      return sendJSON(res, 429, { error: '提交太频繁了，请稍后再试' });
    }
    try {
      const body = await parseBody(req);
      const room = sanitizeRoom(body.room || parsedUrl.searchParams.get('room'));
      const sender = String(body.sender || '').trim().slice(0, 24);
      const content = String(body.content || '').trim().slice(0, 600);
      const sealStyle = ['cinnabar', 'gold', 'jade', 'plum'].includes(body.sealStyle)
        ? body.sealStyle
        : 'cinnabar';

      if (!sender || !content) {
        return sendJSON(res, 400, { error: '请填写你的署名和新年祝福哦' });
      }

      const list = readWishesRaw();
      const roomCount = list.filter((it) => sanitizeRoom(it.room) === room).length;
      if (roomCount >= 200) {
        return sendJSON(res, 400, { error: '这辆马车的祝福信封已经装满啦' });
      }
      const entry = {
        id: crypto.randomUUID(),
        room,
        sender,
        sealStyle,
        createdAt: Date.now(),
        // Content is encrypted at rest so the owner cannot peek in wishes.json
        cipher: encryptText(content),
      };
      list.unshift(entry);
      saveWishesRaw(list);

      return sendJSON(res, 201, {
        ok: true,
        id: entry.id,
        room,
        unlockIso: UNLOCK_ISO,
        message: '祝福已加盖火漆印，封存进鎏金马车，将在 1 月 1 日 00:00 自动解封！',
      });
    } catch (err) {
      return sendJSON(res, 400, { error: err.message || '提交失败' });
    }
  }

  // =========================================================================
  // Strict Allowlist Static File Serving (blocks /data, /.git, server.js, etc.)
  // =========================================================================
  const STATIC_ALLOWLIST = new Set([
    '/index.html',
    '/bless.html',
    '/style.css',
    '/js/main.js',
    '/js/lanternScene.js',
    '/js/handController.js',
    '/js/audioEngine.js',
    '/audio/tonghua.mp3',
  ]);

  let targetRel = pathname;
  if (pathname === '/') targetRel = '/index.html';
  else if (pathname === '/bless' || pathname === '/bless/') targetRel = '/bless.html';

  if (!STATIC_ALLOWLIST.has(targetRel)) {
    res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const filePath = path.join(ROOT, targetRel.slice(1));
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': contentType,
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  ✨ 千里走马灯 · 琉璃宫灯与鎏金马车`);
  console.log(`  🏮 主体验页:   http://localhost:${PORT}`);
  console.log(`  💌 朋友投递页: http://localhost:${PORT}/bless`);
  console.log(`  🔒 解封时间:   ${UNLOCK_ISO}（正文 AES-256 加密封存）\n`);
});
