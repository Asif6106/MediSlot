INSERT INTO specializations (name)
VALUES
('Cardiology'),
('Dermatology'),
('Neurology'),
('Orthopedics'),
('General Medicine');

INSERT INTO roles (name)
VALUES
('Administrator'),
('Patient'),
('Doctor'),
('Receptionist');


INSERT INTO permissions (code, description)
VALUES
('USER_MANAGE', 'Manage users and accounts'),
('ROLE_MANAGE', 'Manage roles and permissions'),
('DOCTOR_MANAGE', 'Manage doctor records'),
('SPECIALIZATION_MANAGE', 'Manage specializations'),
('APPOINTMENT_VIEW_ALL', 'View all appointments'),
('APPOINTMENT_VIEW_OWN', 'View own appointments'),
('APPOINTMENT_BOOK', 'Book appointments'),
('APPOINTMENT_CANCEL', 'Cancel appointments'),
('APPOINTMENT_RESCHEDULE', 'Reschedule appointments'),
('APPOINTMENT_COMPLETE_OWN', 'Complete own doctor appointments'),
('REPORT_VIEW', 'View appointment reports');

INSERT INTO users (email, password_hash, is_active)
VALUES
('admin@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
('doctor1@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
('doctor2@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
('patient1@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
('patient2@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
('reception@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE);

INSERT INTO doctors (name, specialization_id, user_id)
VALUES
(
    'Dr. Ravi Kumar',
    (SELECT id FROM specializations WHERE name = 'Cardiology'),
    (SELECT id FROM users WHERE email = 'doctor1@medislot.com')
),
(
    'Dr. Priya Sharma',
    (SELECT id FROM specializations WHERE name = 'Dermatology'),
    (SELECT id FROM users WHERE email = 'doctor2@medislot.com')
);

INSERT INTO patients (name, contact, user_id)
VALUES
(
    'Arjun Reddy',
    '9000000001',
    (SELECT id FROM users WHERE email = 'patient1@medislot.com')
),
(
    'Sneha Rao',
    '9000000002',
    (SELECT id FROM users WHERE email = 'patient2@medislot.com')
);


INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM (
    VALUES
        ('admin@medislot.com', 'Administrator'),
        ('patient1@medislot.com', 'Patient'),
        ('patient2@medislot.com', 'Patient'),
        ('doctor1@medislot.com', 'Doctor'),
        ('doctor2@medislot.com', 'Doctor'),
        ('reception@medislot.com', 'Receptionist')
) AS assignments(email, role_name)
JOIN users u ON u.email = assignments.email
JOIN roles r ON r.name = assignments.role_name;



INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE
    r.name = 'Administrator'

UNION

SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN (
    'APPOINTMENT_VIEW_OWN',
    'APPOINTMENT_BOOK',
    'APPOINTMENT_CANCEL',
    'APPOINTMENT_RESCHEDULE'
)
WHERE r.name = 'Patient'

UNION

SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN (
    'APPOINTMENT_VIEW_OWN',
    'APPOINTMENT_COMPLETE_OWN'
)
WHERE r.name = 'Doctor'

UNION

SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN (
    'APPOINTMENT_VIEW_ALL',
    'APPOINTMENT_BOOK',
    'APPOINTMENT_CANCEL',
    'APPOINTMENT_RESCHEDULE',
    'REPORT_VIEW'
)
WHERE r.name = 'Receptionist';


INSERT INTO doctor_availability
(doctor_id, available_date, start_time, end_time)
VALUES
(
    (SELECT id FROM doctors WHERE name = 'Dr. Ravi Kumar'),
    '2026-12-15', '09:00', '13:00'
),
(
    (SELECT id FROM doctors WHERE name = 'Dr. Ravi Kumar'),
    '2026-12-16', '09:00', '13:00'
),
(
    (SELECT id FROM doctors WHERE name = 'Dr. Priya Sharma'),
    '2026-12-15', '10:00', '14:00'
),
(
    (SELECT id FROM doctors WHERE name = 'Dr. Priya Sharma'),
    '2026-12-16', '10:00', '14:00'
);

INSERT INTO appointments
(doctor_id, patient_id, start_time, end_time, status)
VALUES
(
    (SELECT id FROM doctors WHERE name = 'Dr. Ravi Kumar'),
    (SELECT id FROM patients WHERE name = 'Arjun Reddy'),
    '2026-12-15 09:00:00+05:30',
    '2026-12-15 09:30:00+05:30',
    'Confirmed'
),
(
    (SELECT id FROM doctors WHERE name = 'Dr. Priya Sharma'),
    (SELECT id FROM patients WHERE name = 'Sneha Rao'),
    '2026-12-15 10:00:00+05:30',
    '2026-12-15 10:30:00+05:30',
    'Confirmed'
),
(
    (SELECT id FROM doctors WHERE name = 'Dr. Ravi Kumar'),
    (SELECT id FROM patients WHERE name = 'Sneha Rao'),
    '2026-12-10 09:00:00+05:30',
    '2026-12-10 09:30:00+05:30',
    'Completed'
);

