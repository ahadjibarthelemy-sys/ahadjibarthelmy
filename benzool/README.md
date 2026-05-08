# Benzool Birthday — Node.js + SQLite

Site d'anniversaire de **Benjamin Komi FEDA (Benzool / Zool)** — 10 Mai 2026.

## Structure du projet

```
benzool/
├── server.js          ← Serveur Express + SQLite
├── package.json
├── db/
│   └── benzool.sqlite ← Créé automatiquement au premier lancement
└── public/
    ├── index.html     ← Page 1 : choix du message + identité
    └── page2.html     ← Page 2 : rédaction et envoi
```

## Installation

```bash
cd benzool
npm install
```

## Lancement

```bash
# Production
npm start

# Développement (rechargement auto)
npm run dev
```

Ouvre http://localhost:3000 dans ton navigateur.

## API

| Méthode | Route           | Description                        |
|---------|-----------------|------------------------------------|
| POST    | /api/messages   | Enregistre un nouveau message      |
| GET     | /api/messages   | Liste tous les messages (admin)    |
| GET     | /api/stats      | Statistiques rapides               |

### Exemple de payload POST /api/messages

```json
{
  "sender": "Kofi",
  "phone": "90123456",
  "anon": false,
  "messages": {
    "voeux": "Joyeux anniversaire Benzool !",
    "conseil": "Continue à jouer aux échecs.",
    "reproche": null
  }
}
```

## Consulter les messages (SQLite)

```bash
# Depuis le terminal
sqlite3 db/benzool.sqlite "SELECT * FROM messages;"

# Ou via l'API
curl http://localhost:3000/api/messages
curl http://localhost:3000/api/stats
```

## Changer le port

```bash
PORT=8080 npm start
```
