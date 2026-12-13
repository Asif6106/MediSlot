

-- verify that the inserted data is correct and matches the schema constraints, such as foreign key relationships, unique constraints, and check constraints. Ensure that the doctor availability times do not overlap and that appointment times fall within the available slots of the respective doctors.

SELECT 'specializations' AS table_name, COUNT(*) AS total FROM specializations
UNION ALL
SELECT 'roles', COUNT(*) FROM roles
UNION ALL
SELECT 'permissions', COUNT(*) FROM permissions
UNION ALL
SELECT 'users', COUNT(*) FROM users
UNION ALL
SELECT 'doctors', COUNT(*) FROM doctors
UNION ALL
SELECT 'patients', COUNT(*) FROM patients
UNION ALL
SELECT 'user_roles', COUNT(*) FROM user_roles
UNION ALL
SELECT 'role_permissions', COUNT(*) FROM role_permissions
UNION ALL
SELECT 'doctor_availability', COUNT(*) FROM doctor_availability
UNION ALL
SELECT 'appointments', COUNT(*) FROM appointments;

-- Test the appointment JOIN 
SELECT
    a.id AS appointment_id,
    p.name AS patient_name,
    d.name AS doctor_name,
    s.name AS specialization,
    a.start_time,
    a.end_time,
    a.status
FROM appointments a
JOIN patients p ON a.patient_id = p.id
JOIN doctors d ON a.doctor_id = d.id
JOIN specializations s ON d.specialization_id = s.id
ORDER BY a.start_time;