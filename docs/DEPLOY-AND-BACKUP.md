# Server par lagana
Linux server, Docker, aur aik domain chahiye.
1. `.env.example` ki copy `.env` banayein aur bharein. `DATA_KEY` ke liye `npm run new-key`.
2. `docker compose up -d --build`
3. HTTPS proxy (maslan Caddy) ko `127.0.0.1:4600` par bhejein. App `X-Forwarded-For` par bharosa karti hai, is liye port 4600 bahar na kholein.
4. `docker compose logs app` mein Super Admin ka link aata hai.

Ek hi app process chalayein: login ki raftaar ki had memory mein ginti hai.
Docker files likhi hui hain magar yahan image bana kar test nahin hui; app aur PostgreSQL alag se test hue hain.

# Backup
**Windows / built-in database:** app band karein, `npm run backup`. Wapas lane ke liye `npm run restore -- backups/<folder>`.

**PostgreSQL server:**
```
pg_dump -Fc "$DATABASE_URL" -f zahi-$(date +%F).dump
createdb zahi_restored && pg_restore -d zahi_restored zahi-2026-01-31.dump
```
Backup mein key nahin hoti. Key alag jagah rakhein; key ke baghair backup se sehat ka data nahin khulega.
