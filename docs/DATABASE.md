# Database
PostgreSQL 16. Poora schema: `server/schema.sql`. Pehli baar khud banta hai; version `schema_version` table mein.

- **Log:** users, sessions, consents, patients (ghar wale), doctors, facilities, staff, departments
- **Booking:** practices (doctor + idara + fee), schedules, time_off, appointments, consult_notes, reviews
- **Record:** records, files, shares (kis doctor ko, kab tak)
- **Lab / pharmacy:** lab_tests, lab_bookings, medicines, orders, order_events
- **Raqam:** payments (wasooli aur wapsi), plans, subscriptions
- **Nizam:** cities, specialties, emergency_contacts, settings, notifications, complaints, audit_logs

`*_enc` columns encrypted hain (`server/crypto.js`). `appointments` par do exclusion constraints hain: aik doctor ya aik mareez ki do bookings ka waqt takra nahin sakta. Raqam poore rupay mein. Waqt `timestamptz`, dikhata Pakistan ka waqt hai.
