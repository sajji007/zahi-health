# Zahi Health · زاہی ہیلتھ (0.1.0)
Zahi Tech ka healthcare platform: patient, doctor, hospital, clinic, lab, pharmacy aur admin, ek hi mobile web app mein, Urdu aur English.

**Halat: testing ke liye. Production-ready nahin.** Asli mareezon ka data dalne se pehle `docs/LAUNCH-CHECKLIST.md` poori karein.

## Apne PC par chalana (Windows)
1. https://nodejs.org se Node.js LTS install karein.
2. Zip ko kisi folder mein extract karein.
3. **DEMO-Windows.bat** par double-click karein. Pehli baar internet chahiye. Phir browser mein http://localhost:4600 kholein.

Demo mein sab naam "نمونہ" hain. Password sab ka `demo12345`:

| Kaun | Mobile |
|---|---|
| Super Admin | 03000000001 |
| Doctor | 03000000002 |
| Hospital | 03000000003 |
| Patient | 03000000004 |
| Laboratory | 03000000008 |

Demo har baar naya banta hai aur alag folder (`data-demo`) mein rehta hai.

**Khali, asli system:** START-Windows.bat chalayein. Pehli baar window mein ek link aayega; usi se Super Admin banta hai. `data/secret.key` ki copy alag jagah zaroor rakhein: yeh kho gayi to sehat ka data kabhi nahin khulega.

## Developer
`npm ci`, `npm start`, `npm run demo`, `npm test`. Test asli PostgreSQL par: `TEST_DATABASE_URL=postgres://.../zahi_test npm test` (yeh database saaf ho jata hai).

`server/` API, `public/` app (koi build step nahin), `test/` tests, `docs/` baqi documents. Database: `DATABASE_URL` ho to PostgreSQL, warna built-in PostgreSQL (PGlite) `data/` folder mein.
