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
    ('DOCTOR_VIEW', 'View doctor and specialization records'),
    ('DOCTOR_MANAGE', 'Manage doctor records'),
    ('PATIENT_VIEW', 'View patient records'),
    ('PATIENT_MANAGE', 'Manage patient records'),
    ('SPECIALIZATION_MANAGE', 'Manage specializations'),
    ('AVAILABILITY_VIEW', 'View doctor availability'),
    ('AVAILABILITY_MANAGE', 'Manage doctor availability'),
    ('APPOINTMENT_VIEW_ALL', 'View all appointments'),
    ('APPOINTMENT_VIEW_OWN', 'View own appointments'),
    ('APPOINTMENT_BOOK', 'Book appointments'),
    ('APPOINTMENT_CANCEL', 'Cancel appointments'),
    ('APPOINTMENT_RESCHEDULE', 'Reschedule appointments'),
    ('APPOINTMENT_COMPLETE', 'Complete appointments'),
    ('DASHBOARD_VIEW', 'View dashboard statistics'),
    ('REPORT_VIEW', 'View appointment reports');

INSERT INTO users (email, password_hash, is_active)
VALUES
    ('admin@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('doctor1@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('doctor2@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('doctor3@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('doctor4@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('doctor5@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('patient1@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('patient2@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('patient3@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('patient4@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('patient5@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('patient6@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('patient7@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
    ('patient8@medislot.com', 'TEMP_HASH_REPLACE_ME', TRUE),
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
    ),
    (
        'Dr. Aditi Mehta',
        (SELECT id FROM specializations WHERE name = 'Neurology'),
        (SELECT id FROM users WHERE email = 'doctor3@medislot.com')
    ),
    (
        'Dr. Kabir Shah',
        (SELECT id FROM specializations WHERE name = 'General Medicine'),
        (SELECT id FROM users WHERE email = 'doctor4@medislot.com')
    ),
    (
        'Dr. Meera Iyer',
        (SELECT id FROM specializations WHERE name = 'Orthopedics'),
        (SELECT id FROM users WHERE email = 'doctor5@medislot.com')
    );

INSERT INTO patients (name, contact, user_id)
VALUES
    ('Arjun Reddy', '9000000001', (SELECT id FROM users WHERE email = 'patient1@medislot.com')),
    ('Sneha Rao', '9000000002', (SELECT id FROM users WHERE email = 'patient2@medislot.com')),
    ('Kavya Nair', '9000000003', (SELECT id FROM users WHERE email = 'patient3@medislot.com')),
    ('Ishaan Verma', '9000000004', (SELECT id FROM users WHERE email = 'patient4@medislot.com')),
    ('Zoya Patel', '9000000005', (SELECT id FROM users WHERE email = 'patient5@medislot.com')),
    ('Rohan Desai', '9000000006', (SELECT id FROM users WHERE email = 'patient6@medislot.com')),
    ('Ananya Das', '9000000007', (SELECT id FROM users WHERE email = 'patient7@medislot.com')),
    ('Vivek Menon', '9000000008', (SELECT id FROM users WHERE email = 'patient8@medislot.com'));

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM (
    VALUES
        ('admin@medislot.com', 'Administrator'),
        ('patient1@medislot.com', 'Patient'),
        ('patient2@medislot.com', 'Patient'),
        ('patient3@medislot.com', 'Patient'),
        ('patient4@medislot.com', 'Patient'),
        ('patient5@medislot.com', 'Patient'),
        ('patient6@medislot.com', 'Patient'),
        ('patient7@medislot.com', 'Patient'),
        ('patient8@medislot.com', 'Patient'),
        ('doctor1@medislot.com', 'Doctor'),
        ('doctor2@medislot.com', 'Doctor'),
        ('doctor3@medislot.com', 'Doctor'),
        ('doctor4@medislot.com', 'Doctor'),
        ('doctor5@medislot.com', 'Doctor'),
        ('reception@medislot.com', 'Receptionist')
) AS assignments(email, role_name)
JOIN users u ON u.email = assignments.email
JOIN roles r ON r.name = assignments.role_name;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'Administrator'

UNION

SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN (
    'DOCTOR_VIEW',
    'AVAILABILITY_VIEW',
    'APPOINTMENT_VIEW_OWN',
    'APPOINTMENT_BOOK',
    'APPOINTMENT_CANCEL',
    'APPOINTMENT_RESCHEDULE',
    'DASHBOARD_VIEW'
)
WHERE r.name = 'Patient'

UNION

SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN (
    'DOCTOR_VIEW',
    'PATIENT_VIEW',
    'AVAILABILITY_VIEW',
    'AVAILABILITY_MANAGE',
    'APPOINTMENT_VIEW_OWN',
    'APPOINTMENT_COMPLETE',
    'DASHBOARD_VIEW'
)
WHERE r.name = 'Doctor'

UNION

SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN (
    'DOCTOR_VIEW',
    'PATIENT_VIEW',
    'PATIENT_MANAGE',
    'AVAILABILITY_VIEW',
    'APPOINTMENT_VIEW_ALL',
    'APPOINTMENT_BOOK',
    'APPOINTMENT_CANCEL',
    'APPOINTMENT_RESCHEDULE',
    'DASHBOARD_VIEW',
    'REPORT_VIEW'
)
WHERE r.name = 'Receptionist';

INSERT INTO doctor_availability
    (doctor_id, available_date, start_time, end_time)
SELECT
    d.id,
    CURRENT_DATE + schedule.day_offset,
    schedule.start_time,
    schedule.end_time
FROM (
    VALUES
        ('Dr. Ravi Kumar', 1, TIME '09:00', TIME '13:00'),
        ('Dr. Ravi Kumar', 2, TIME '09:00', TIME '13:00'),
        ('Dr. Priya Sharma', 1, TIME '10:00', TIME '14:00'),
        ('Dr. Priya Sharma', 2, TIME '10:00', TIME '14:00'),
        ('Dr. Aditi Mehta', 1, TIME '09:00', TIME '12:00'),
        ('Dr. Aditi Mehta', 2, TIME '09:00', TIME '12:00'),
        ('Dr. Kabir Shah', 1, TIME '10:00', TIME '13:00'),
        ('Dr. Kabir Shah', 2, TIME '10:00', TIME '13:00'),
        ('Dr. Meera Iyer', 1, TIME '13:00', TIME '16:00'),
        ('Dr. Meera Iyer', 2, TIME '13:00', TIME '16:00')
) AS schedule(doctor_name, day_offset, start_time, end_time)
JOIN doctors d ON d.name = schedule.doctor_name;

INSERT INTO appointments
    (doctor_id, patient_id, start_time, end_time, status)
SELECT
    d.id,
    p.id,
    (CURRENT_DATE + example.day_offset + example.start_time)
        AT TIME ZONE 'Asia/Kolkata',
    (CURRENT_DATE + example.day_offset + example.start_time + INTERVAL '30 minutes')
        AT TIME ZONE 'Asia/Kolkata',
    example.status
FROM (
    VALUES
        ('Dr. Ravi Kumar', 'Arjun Reddy', 1, TIME '09:00', 'Confirmed'),
        ('Dr. Priya Sharma', 'Sneha Rao', 1, TIME '10:00', 'Pending'),
        ('Dr. Aditi Mehta', 'Kavya Nair', 1, TIME '09:00', 'Pending'),
        ('Dr. Kabir Shah', 'Ishaan Verma', 1, TIME '10:00', 'Pending'),
        ('Dr. Meera Iyer', 'Zoya Patel', 1, TIME '13:00', 'Confirmed'),
        ('Dr. Ravi Kumar', 'Rohan Desai', 2, TIME '09:00', 'Pending'),
        ('Dr. Aditi Mehta', 'Ananya Das', 2, TIME '09:00', 'Pending'),
        ('Dr. Ravi Kumar', 'Sneha Rao', -3, TIME '09:00', 'Completed'),
        ('Dr. Priya Sharma', 'Arjun Reddy', -5, TIME '10:00', 'Cancelled')
) AS example(doctor_name, patient_name, day_offset, start_time, status)
JOIN doctors d ON d.name = example.doctor_name
JOIN patients p ON p.name = example.patient_name;
