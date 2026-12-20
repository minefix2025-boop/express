const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');  

const app = express();
const PORT = process.env.PORT || 7777;
const ROOT = __dirname;
const DIST_DIRS = [
  path.resolve(ROOT, 'dist'),
  path.resolve(process.cwd(), 'dist'),
  path.resolve(ROOT, '../../dist')
];
const DIST = DIST_DIRS.find(dir => fs.existsSync(dir)) || DIST_DIRS[0];
const ASSET_DIRS = [
  path.resolve(ROOT, 'asset'),
  path.resolve(process.cwd(), 'asset'),
  path.resolve(ROOT, '../../asset'),
  path.resolve(ROOT, '../../../asset')
];
const ASSETS = ASSET_DIRS.find(dir => fs.existsSync(dir)) || ASSET_DIRS[0];

const ADMIN_LOGIN = process.env.ADMIN_LOGIN || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin';
const SESSION_SECRET = process.env.SESSION_SECRET || 'change-this-secret-before-production';
const COOKIE_NAME = 'express_admin_session';

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use('/asset', express.static(ASSETS));

app.get('/asset/:file', (req, res) => {
  const file = path.basename(req.params.file);
  const filePath = path.join(ASSETS, file);
  if (!fs.existsSync(filePath)) return res.status(404).send('Asset not found');
  res.sendFile(filePath);
});

function sign(value) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(value).digest('hex');
}

function createSession(login) {
  const payload = Buffer.from(JSON.stringify({
    login,
    expires: Date.now() + 8 * 60 * 60 * 1000
  })).toString('base64url');

  return payload + '.' + sign(payload);
}

function getSession(req) {
  const cookieHeader = req.headers.cookie || '';
  const cookie = cookieHeader.split('; ').find(item => item.startsWith(COOKIE_NAME + '='));
  if (!cookie) return null;

  const token = decodeURIComponent(cookie.slice(COOKIE_NAME.length + 1));
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payload, signature] = parts;
  const expected = sign(payload);

  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (actualBuffer.length !== expectedBuffer.length) return null;
  if (!crypto.timingSafeEqual(actualBuffer, expectedBuffer)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (session.login !== ADMIN_LOGIN || session.expires < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

function requireAdmin(req, res, next) {
  if (!getSession(req)) {
    if (req.path === '/home') return res.redirect('/');
    return res.status(401).json({ success: false, message: 'Avval admin sifatida kiring.' });
  }
  next();
}

app.get('/', (req, res) => {
  if (getSession(req)) return res.redirect('/home');
  res.sendFile(path.resolve(DIST, 'index.html'));
});

app.use(express.static(DIST));

app.post('/login', (req, res) => {
  const { login, password } = req.body || {};

  if (login !== ADMIN_LOGIN || password !== ADMIN_PASSWORD) {
    return res.status(401).json({
      success: false,
      message: 'Siz admin emassiz! Admin login va parolni yozing.'
    });
  }

  const session = createSession(ADMIN_LOGIN);
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';

  res.setHeader(
    'Set-Cookie',
    COOKIE_NAME + '=' + encodeURIComponent(session) +
    '; HttpOnly; Path=/; SameSite=Lax; Max-Age=28800' + secure
  );

  return res.json({ success: true, redirect: '/home' });
});

app.get('/home', requireAdmin, (req, res) => {
  res.sendFile(path.resolve(DIST, 'home.html'));
});

app.post('/logout', (req, res) => {
  res.setHeader(
    'Set-Cookie',
    COOKIE_NAME + '=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0'
  );
  res.json({ success: true, redirect: '/' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`http://localhost:${PORT}`);
  });
}

module.exports = app;
