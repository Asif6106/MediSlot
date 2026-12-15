
import pool from '../config/db.js';

// Get dashboard statistics based on logged-in user's role.
export const getDashboardStatistics = async (user) => {

    // Admin and Receptionist dashboard
    if (
        user.role === 'Administrator' ||
        user.role === 'Receptionist'
    ) {
        const query = `
            SELECT
                (SELECT COUNT(*)::integer FROM doctors)
                    AS "totalDoctors",

                (SELECT COUNT(*)::integer FROM patients)
                    AS "totalPatients",

                (
                    SELECT COUNT(*)::integer
                    FROM appointments
                    WHERE (start_time AT TIME ZONE 'Asia/Kolkata')::date =
                          (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date
                ) AS "todayAppointments",

                (
                    SELECT COUNT(*)::integer
                    FROM appointments
                    WHERE status = 'Pending'
                ) AS "pendingAppointments"
        `;

        const result = await pool.query(query);
        return result.rows[0];
    }

    // Doctor dashboard
    if (user.role === 'Doctor') {
        const query = `
            SELECT
                d.id AS "doctorId",
                d.name AS "doctorName",
                s.name AS specialization,

                (
                    SELECT COUNT(*)::integer
                    FROM appointments a
                    WHERE a.doctor_id = d.id
                ) AS "totalAppointments",

                (
                    SELECT COUNT(*)::integer
                    FROM appointments a
                    WHERE a.doctor_id = d.id
                    AND (a.start_time AT TIME ZONE 'Asia/Kolkata')::date =
                        (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date
                ) AS "todayAppointments",

                (
                    SELECT COUNT(*)::integer
                    FROM appointments a
                    WHERE a.doctor_id = d.id
                    AND a.status = 'Pending'
                ) AS "pendingAppointments",

                (
                    SELECT COUNT(*)::integer
                    FROM appointments a
                    WHERE a.doctor_id = d.id
                    AND a.status = 'Completed'
                ) AS "completedAppointments"

            FROM doctors d
            JOIN specializations s ON s.id = d.specialization_id
            WHERE d.user_id = $1
        `;

        const result = await pool.query(query, [user.id]);
        return result.rows[0] || null;
    }

    // Patient dashboard
    if (user.role === 'Patient') {
        const query = `
            SELECT
                p.id AS "patientId",
                p.name AS "patientName",
                p.contact,

                (
                    SELECT COUNT(*)::integer
                    FROM appointments a
                    WHERE a.patient_id = p.id
                ) AS "totalAppointments",

                (
                    SELECT COUNT(*)::integer
                    FROM appointments a
                    WHERE a.patient_id = p.id
                    AND (a.start_time AT TIME ZONE 'Asia/Kolkata')::date =
                        (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date
                ) AS "todayAppointments",

                (
                    SELECT COUNT(*)::integer
                    FROM appointments a
                    WHERE a.patient_id = p.id
                    AND a.status = 'Pending'
                ) AS "pendingAppointments",

                (
                    SELECT COUNT(*)::integer
                    FROM appointments a
                    WHERE a.patient_id = p.id
                    AND a.status = 'Completed'
                ) AS "completedAppointments"

            FROM patients p
            WHERE p.user_id = $1
        `;

        const result = await pool.query(query, [user.id]);
        return result.rows[0] || null;
    }

    return null;
};
