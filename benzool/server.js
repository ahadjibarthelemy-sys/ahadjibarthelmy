const express  = require('express');
const Database = require('better-sqlite3');
const path     = require('path');
const fs       = require('fs');

const app  = express();
const PORT = process.env.PORT || 3000;

const dbDir  = path.join(__dirname, 'db');
const dbPath = path.join(dbDir, 'benzool.sqlite');
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    sender     TEXT,
    phone      TEXT,
    anon       INTEGER NOT NULL DEFAULT 0,
    voeux      TEXT,
    conseil    TEXT,
    reproche   TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
  );
`);
console.log('[DB]  SQLite pret ->', dbPath);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/messages', (req, res) => {
  const { sender, phone, anon, messages } = req.body;
  if (!messages || typeof messages !== 'object')
    return res.status(400).json({ error: 'Payload invalide.' });
  if (!messages.voeux && !messages.conseil && !messages.reproche)
    return res.status(400).json({ error: 'Au moins un message est requis.' });

  const info = db.prepare(
    'INSERT INTO messages (sender,phone,anon,voeux,conseil,reproche) VALUES (?,?,?,?,?,?)'
  ).run(
    anon?null:(sender||null), anon?null:(phone||null), anon?1:0,
    messages.voeux||null, messages.conseil||null, messages.reproche||null
  );
  console.log(`[MSG] #${info.lastInsertRowid} - ${anon?'Anonyme':sender}`);
  res.json({ ok:true, id:info.lastInsertRowid });
});

app.get('/api/messages', (_req, res) => {
  res.json(db.prepare('SELECT * FROM messages ORDER BY created_at DESC').all());
});

app.get('/api/stats', (_req, res) => {
  const g = q => db.prepare(q).get().n;
  res.json({
    total:    g('SELECT COUNT(*) as n FROM messages'),
    anons:    g('SELECT COUNT(*) as n FROM messages WHERE anon=1'),
    named:    g('SELECT COUNT(*) as n FROM messages WHERE anon=0'),
    voeux:    g('SELECT COUNT(*) as n FROM messages WHERE voeux    IS NOT NULL'),
    conseil:  g('SELECT COUNT(*) as n FROM messages WHERE conseil  IS NOT NULL'),
    reproche: g('SELECT COUNT(*) as n FROM messages WHERE reproche IS NOT NULL'),
  });
});

app.get('*', (_req, res) =>
  res.sendFile(path.join(__dirname,'public','index.html'))
);

app.listen(PORT, () =>
  console.log(`[APP] Benzool Birthday -> http://localhost:${PORT}`)
);
