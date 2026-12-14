
import pool from '../config/db.js';

// Get dashboard statistics.
export const getDashboardStatistics = async () => {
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
};
