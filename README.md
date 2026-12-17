# MediSlot

## Demo setup

Create the PostgreSQL database, then run `MediSlot_database/schema.sql` followed by
`MediSlot_database/seed.sql`. Configure `MediSlot_backend/.env`, install each
application's dependencies, and run `npm run seed:users` from `MediSlot_backend`
to set the demo passwords.

The demo accounts use `MediSlot@123`:

- Administrator: `admin@medislot.com`
- Receptionist: `reception@medislot.com`
- Doctors: `doctor1@medislot.com` through `doctor5@medislot.com`
- Patients: `patient1@medislot.com` through `patient8@medislot.com`

The seed includes five doctors, eight patient accounts, upcoming availability,
and appointments in pending, confirmed, completed, and cancelled states. The
availability and appointment dates are generated relative to the seed date so
booking and rescheduling can be tried after setup.

For the Postman `getAvailableSlots` request, set `availableDate` to a future
date with availability for the selected doctor.