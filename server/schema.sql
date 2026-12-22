CREATE TABLE cities(id int generated always as identity primary key, name_en text not null unique, name_ur text not null, district text not null, province text not null, active boolean not null default true);
CREATE TABLE specialties(id int generated always as identity primary key, name_en text not null unique, name_ur text not null);
CREATE TABLE users(
  id int generated always as identity primary key,
  role text not null check(role in('super_admin','city_admin','patient','doctor','facility','receptionist','support')),
  name text not null, phone text not null unique, password_hash text not null, city_id int references cities,
  status text not null default 'active' check(status in('active','blocked','deleted')),
  lang text not null default 'ur', must_change boolean not null default false, failed int not null default 0, locked_until timestamptz, deletion_requested_at timestamptz,
  created_at timestamptz not null default now());
CREATE UNIQUE INDEX one_super_admin ON users(role) WHERE role='super_admin';
CREATE TABLE sessions(token_hash text primary key, user_id int not null references users on delete cascade, expires_at timestamptz not null, created_at timestamptz not null default now());
CREATE TABLE consents(id int generated always as identity primary key, user_id int not null references users, kind text not null, version text not null, ip text, at timestamptz not null default now());
CREATE TABLE patients(
  id int generated always as identity primary key, owner_user_id int references users, name text not null, relation text not null default 'self',
  phone text, dob date, gender text check(gender in('male','female','other')), health_enc text, active boolean not null default true, created_at timestamptz not null default now());
CREATE INDEX ON patients(owner_user_id);
CREATE TABLE doctors(
  id int primary key references users, specialty_id int not null references specialties, qualifications text not null, pmdc_no text not null unique,
  experience int not null default 0, bio text not null default '', gender text, city_id int not null references cities,
  status text not null default 'pending' check(status in('pending','verified','rejected','suspended')),
  verified_by int references users, verified_at timestamptz, verify_source text, licence_expiry date, reject_reason text, featured_until date);
CREATE TABLE facilities(
  id int generated always as identity primary key, owner_user_id int not null references users, parent_id int references facilities,
  type text not null check(type in('hospital','clinic','laboratory','diagnostic','pharmacy')),
  name text not null, city_id int not null references cities, address text not null, phone text not null, licence_no text not null,
  services text not null default '', amenities text not null default '', lat double precision, lng double precision,
  home_service boolean not null default false, emergency_24h boolean not null default false,
  status text not null default 'pending' check(status in('pending','verified','rejected','suspended')),
  verified_by int references users, verified_at timestamptz, verify_source text, licence_expiry date, reject_reason text, featured_until date,
  created_at timestamptz not null default now());
CREATE INDEX ON facilities(type,city_id,status);
CREATE TABLE departments(id int generated always as identity primary key, facility_id int not null references facilities, name text not null, unique(facility_id,name));
CREATE TABLE staff(user_id int primary key references users, facility_id int not null references facilities);
CREATE TABLE practices(
  id int generated always as identity primary key, doctor_id int not null references doctors, facility_id int not null references facilities,
  department_id int references departments, fee int not null check(fee>=0), status text not null default 'invited' check(status in('invited','active','ended')), unique(doctor_id,facility_id));
CREATE TABLE schedules(
  id int generated always as identity primary key, practice_id int not null references practices, weekday int not null check(weekday between 0 and 6),
  start_min int not null, end_min int not null, slot_min int not null check(slot_min between 5 and 120), check(start_min>=0 and end_min<=1440 and end_min>start_min));
CREATE TABLE time_off(doctor_id int not null references doctors, day date not null, primary key(doctor_id,day));
CREATE TABLE appointments(
  id int generated always as identity primary key, ref text not null unique, patient_id int not null references patients, booked_by int not null references users,
  doctor_id int not null references doctors, facility_id int not null references facilities, starts_at timestamptz not null, ends_at timestamptz not null check(ends_at>starts_at),
  status text not null default 'booked' check(status in('booked','completed','cancelled','no_show')),
  fee int not null, service_fee int not null default 0, pay_status text not null default 'unpaid' check(pay_status in('unpaid','paid','refunded')),
  reason_enc text, cancel_reason text, cancelled_by int references users, reminded_24 boolean not null default false, reminded_2 boolean not null default false, created_at timestamptz not null default now(),
  -- The database itself refuses overlapping live appointments, whatever the application does.
  CONSTRAINT no_doctor_overlap EXCLUDE USING gist (int4range(doctor_id,doctor_id,'[]') WITH &&, tstzrange(starts_at,ends_at) WITH &&) WHERE (status in('booked','completed')),
  CONSTRAINT no_patient_overlap EXCLUDE USING gist (int4range(patient_id,patient_id,'[]') WITH &&, tstzrange(starts_at,ends_at) WITH &&) WHERE (status in('booked','completed')));
CREATE INDEX ON appointments(patient_id); CREATE INDEX ON appointments(facility_id,starts_at);
CREATE TABLE consult_notes(appointment_id int primary key references appointments, body_enc text not null, updated_at timestamptz not null default now());
CREATE TABLE shares(id int generated always as identity primary key, patient_id int not null references patients, doctor_id int not null references doctors, expires_at timestamptz not null, revoked_at timestamptz, created_at timestamptz not null default now());
CREATE INDEX ON shares(patient_id,doctor_id);
CREATE TABLE lab_tests(id int generated always as identity primary key, facility_id int not null references facilities, name text not null, price int not null check(price>=0), prep text not null default '', active boolean not null default true);
CREATE TABLE lab_bookings(
  id int generated always as identity primary key, ref text not null unique, patient_id int not null references patients, booked_by int not null references users, facility_id int not null references facilities,
  home boolean not null default false, address_enc text, scheduled_at timestamptz not null, items_enc text not null,
  status text not null default 'requested' check(status in('requested','accepted','sample_collected','report_ready','cancelled')),
  total int not null, commission int not null default 0, pay_status text not null default 'unpaid' check(pay_status in('unpaid','paid','refunded')), cancel_reason text, created_at timestamptz not null default now());
CREATE INDEX ON lab_bookings(patient_id); CREATE INDEX ON lab_bookings(facility_id);
CREATE TABLE files(id int generated always as identity primary key, purpose text not null check(purpose in('record','verification')), uploaded_by int not null references users,
  doctor_id int references doctors, facility_id int references facilities, name text not null, mime text not null, size int not null, body_enc bytea not null, created_at timestamptz not null default now());
CREATE TABLE records(id int generated always as identity primary key, patient_id int not null references patients, kind text not null check(kind in('lab_report','prescription','other')),
  title_enc text not null, file_id int not null references files, lab_booking_id int references lab_bookings, uploaded_by int not null references users, deleted_at timestamptz, created_at timestamptz not null default now());
CREATE INDEX ON records(patient_id);
CREATE TABLE medicines(id int generated always as identity primary key, facility_id int not null references facilities, name text not null, strength text not null default '', price int not null check(price>=0), in_stock boolean not null default true, rx_required boolean not null default true, active boolean not null default true);
CREATE TABLE orders(
  id int generated always as identity primary key, ref text not null unique, patient_id int not null references patients, booked_by int not null references users, facility_id int not null references facilities,
  record_id int references records, items_enc text not null, address_enc text, total int, commission int not null default 0, note text not null default '',
  status text not null default 'submitted' check(status in('submitted','quoted','confirmed','preparing','out_for_delivery','delivered','rejected','cancelled')),
  pay_status text not null default 'unpaid' check(pay_status in('unpaid','paid','refunded')), created_at timestamptz not null default now());
CREATE TABLE order_events(id int generated always as identity primary key, order_id int not null references orders, status text not null, at timestamptz not null default now());
CREATE TABLE payments(id int generated always as identity primary key, kind text not null check(kind in('appointment','lab','order','subscription')), ref_id int not null, type text not null check(type in('payment','refund')),
  amount int not null check(amount>=0), platform_amount int not null default 0, method text not null, note text not null default '', recorded_by int not null references users, at timestamptz not null default now());
CREATE UNIQUE INDEX one_payment ON payments(kind,ref_id,type) WHERE kind<>'subscription';
CREATE TABLE plans(id int generated always as identity primary key, name text not null, audience text not null check(audience in('doctor','facility')), price int not null check(price>=0), months int not null check(months between 1 and 36), active boolean not null default true);
CREATE TABLE subscriptions(id int generated always as identity primary key, plan_id int not null references plans, doctor_id int references doctors, facility_id int references facilities, starts date not null, ends date not null, created_at timestamptz not null default now(), check((doctor_id is null)<>(facility_id is null)));
CREATE TABLE reviews(id int generated always as identity primary key, appointment_id int not null unique references appointments, doctor_id int not null references doctors, rating int not null check(rating between 1 and 5), comment text not null default '', status text not null default 'pending' check(status in('pending','approved','hidden')), created_at timestamptz not null default now());
CREATE TABLE complaints(id int generated always as identity primary key, user_id int not null references users, subject text not null, body text not null, status text not null default 'open' check(status in('open','resolved')), reply text, created_at timestamptz not null default now());
CREATE TABLE notifications(id int generated always as identity primary key, user_id int not null references users, en text not null, ur text not null, link text, read_at timestamptz, created_at timestamptz not null default now());
CREATE INDEX ON notifications(user_id,read_at);
CREATE TABLE emergency_contacts(id int generated always as identity primary key, city_id int references cities, name_en text not null, name_ur text not null, phone text not null, source text not null, active boolean not null default true);
CREATE TABLE settings(key text primary key, value text not null);
CREATE TABLE audit_logs(id bigint generated always as identity primary key, user_id int, role text, action text not null, entity text, entity_id int, meta jsonb, ip text, at timestamptz not null default now());
CREATE INDEX ON audit_logs(entity,entity_id);
CREATE FUNCTION audit_is_append_only() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'audit log is append-only'; END $$;
CREATE TRIGGER audit_lock BEFORE UPDATE OR DELETE ON audit_logs FOR EACH ROW EXECUTE FUNCTION audit_is_append_only();
