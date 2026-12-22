# API

Sab raste `/api` se shuru hote hain. JSON in, JSON out. Login cookie (`zsid`, HttpOnly) se hota hai. GET ke ilawa har request par `X-Zahi: 1` header lazmi hai. Ghalti ki shakal: `{error, en, ur}`.
Files: body mein raw PDF/JPG/PNG (8 MB tak), `X-File-Name` aur `X-Title` header URL-encoded.

`Owner/staff` ka matlab: route khud check karta hai ke user us idare ka malik ya amla hai.

| Method | Path | Kaun |
|---|---|---|
| POST | `/api/auth/setup` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Koi bhi logged-in, phir malikiyat ki jaanch |
| POST | `/api/auth/password` | Koi bhi logged-in, phir malikiyat ki jaanch |
| GET | `/api/me` | Public |
| PUT | `/api/me` | Koi bhi logged-in, phir malikiyat ki jaanch |
| POST | `/api/me/deletion` | Koi bhi logged-in, phir malikiyat ki jaanch |
| GET | `/api/notifications` | Koi bhi logged-in, phir malikiyat ki jaanch |
| GET | `/api/complaints` | Koi bhi logged-in, phir malikiyat ki jaanch |
| POST | `/api/complaints` | Koi bhi logged-in, phir malikiyat ki jaanch |
| GET | `/api/health` | Public |
| GET | `/api/public/meta` | Public |
| GET | `/api/public/doctors` | Public |
| GET | `/api/public/doctors/:id` | Public |
| GET | `/api/slots` | Public |
| GET | `/api/public/facilities` | Public |
| GET | `/api/public/facilities/:id` | Public |
| GET | `/api/public/tests` | Public |
| GET | `/api/public/emergency` | Public |
| GET | `/api/patients` | patient |
| POST | `/api/patients` | patient |
| PUT | `/api/patients/:id` | patient |
| DELETE | `/api/patients/:id` | patient |
| GET | `/api/patients/:id/records` | patient |
| POST | `/api/patients/:id/records` | patient |
| DELETE | `/api/records/:id` | patient |
| POST | `/api/patients/:id/shares` | patient |
| DELETE | `/api/shares/:id` | patient |
| GET | `/api/doctor/patients/:id` | doctor |
| GET | `/api/files/:id` | Koi bhi logged-in, phir malikiyat ki jaanch |
| POST | `/api/appointments` | patient, receptionist, facility, doctor |
| GET | `/api/appointments` | patient, doctor, facility, receptionist, support |
| POST | `/api/appointments/:id/cancel` | Koi bhi logged-in, phir malikiyat ki jaanch |
| POST | `/api/appointments/:id/reschedule` | Koi bhi logged-in, phir malikiyat ki jaanch |
| POST | `/api/appointments/:id/status` | doctor, facility, receptionist |
| POST | `/api/appointments/:id/pay` | doctor, facility, receptionist |
| GET | `/api/appointments/:id/note` | patient, doctor |
| PUT | `/api/appointments/:id/note` | doctor |
| POST | `/api/appointments/:id/review` | patient |
| GET | `/api/doctor/me` | doctor |
| PUT | `/api/doctor/me` | doctor |
| POST | `/api/practices/:id/respond` | doctor |
| POST | `/api/practices/:id/schedule` | Koi bhi logged-in, phir malikiyat ki jaanch |
| DELETE | `/api/practices/:id/schedule/:sid` | Koi bhi logged-in, phir malikiyat ki jaanch |
| POST | `/api/doctor/time-off` | doctor |
| POST | `/api/facilities` | facility, doctor |
| GET | `/api/facilities/:id` | Owner/staff |
| PUT | `/api/facilities/:id` | Owner/staff |
| POST | `/api/facilities/:id/departments` | Owner/staff |
| DELETE | `/api/facilities/:id/departments/:d` | Owner/staff |
| POST | `/api/facilities/:id/doctors` | Owner/staff |
| DELETE | `/api/facilities/:id/doctors/:p` | Owner/staff |
| POST | `/api/facilities/:id/staff` | Owner/staff |
| POST | `/api/facilities/:id/staff/:u` | Owner/staff |
| POST | `/api/facilities/:id/tests` | Owner/staff |
| POST | `/api/facilities/:id/medicines` | Owner/staff |
| POST | `/api/verification-docs` | doctor, facility |
| POST | `/api/lab-bookings` | patient |
| GET | `/api/lab-bookings` | Koi bhi logged-in, phir malikiyat ki jaanch |
| POST | `/api/lab-bookings/:id/status` | Koi bhi logged-in, phir malikiyat ki jaanch |
| POST | `/api/lab-bookings/:id/report` | Owner/staff |
| POST | `/api/lab-bookings/:id/pay` | Owner/staff |
| POST | `/api/orders` | patient |
| GET | `/api/orders` | Koi bhi logged-in, phir malikiyat ki jaanch |
| POST | `/api/orders/:id/status` | Koi bhi logged-in, phir malikiyat ki jaanch |
| POST | `/api/orders/:id/pay` | Owner/staff |
| GET | `/api/admin/summary` | Super Admin, City Admin (apna shehr) |
| GET | `/api/admin/providers` | Super Admin, City Admin (apna shehr) |
| POST | `/api/admin/providers/:kind/:id` | Super Admin, City Admin (apna shehr) |
| POST | `/api/admin/featured/:kind/:id` | Super Admin |
| GET | `/api/admin/users` | Super Admin |
| POST | `/api/admin/users` | Super Admin |
| POST | `/api/admin/users/:id/status` | Super Admin |
| POST | `/api/admin/users/:id/reset-password` | Super Admin |
| GET | `/api/admin/appointments` | Super Admin, City Admin (apna shehr) |
| GET | `/api/admin/payments` | Super Admin |
| POST | `/api/admin/payments/:id/refund` | Super Admin |
| GET | `/api/admin/complaints` | Super Admin |
| POST | `/api/admin/complaints/:id` | Super Admin |
| GET | `/api/admin/reviews` | Super Admin |
| POST | `/api/admin/reviews/:id` | Super Admin |
| GET | `/api/admin/config` | Super Admin |
| PUT | `/api/admin/settings` | Super Admin |
| POST | `/api/admin/cities` | Super Admin |
| POST | `/api/admin/emergency` | Super Admin |
| POST | `/api/admin/plans` | Super Admin |
| POST | `/api/admin/subscriptions` | Super Admin |
| GET | `/api/admin/audit` | Super Admin |
