
import pool from '../config/db.js';

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Validate availability ID
const validateAvailabilityId = (availabilityId) => {
    const id = Number(availabilityId);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError('Invalid availability ID', 400);
    }

    return id;
};

// Validate doctor ID
const validateDoctorId = (doctorId) => {
    const id = Number(doctorId);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError('Invalid doctor ID', 400);
    }

    return id;
};

// Validate date format and actual date
const validateDate = (date) => {
    if (
        typeof date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        throw createError(
            'Invalid date. Use YYYY-MM-DD format',
            400
        );
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        throw createError('Invalid available date', 400);
    }
};

// Validate time format
const validateTime = (time, fieldName) => {
    if (
        typeof time !== 'string' ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
    ) {
        throw createError(
            `Invalid ${fieldName}. Use HH:MM format`,
            400
        );
    }
};

// Find doctor profile using logged-in user ID
const getDoctorIdForUser = async (client, user) => {
    if (user.role !== 'Doctor') {
        throw createError(
            'Only doctors can use this operation',
            403
        );
    }

    const result = await client.query(
        `
        SELECT id
        FROM doctors
        WHERE user_id = $1
        `,
        [user.id]
    );

    if (result.rowCount === 0) {
        throw createError('Doctor profile not found', 404);
    }

    return result.rows[0].id;
};

// ==========================================
// 1. GET ALL AVAILABILITY
// ==========================================

export const getAllAvailability = async (filters = {}) => {
    let query = `
        SELECT
            a.id,
            a.doctor_id AS "doctorId",
            d.name AS "doctorName",
            a.available_date AS "availableDate",
            a.start_time AS "startTime",
            a.end_time AS "endTime",
            a.created_at AS "createdAt"
        FROM doctor_availability a
        JOIN doctors d ON d.id = a.doctor_id
    `;

    const conditions = [];
    const values = [];

    if (filters.doctorId) {
        const doctorId = validateDoctorId(filters.doctorId);

        values.push(doctorId);
        conditions.push(`a.doctor_id = $${values.length}`);
    }

    if (filters.date) {
        validateDate(filters.date);

        values.push(filters.date);
        conditions.push(`a.available_date = $${values.length}`);
    }

    if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` ORDER BY a.available_date, a.start_time`;

    const result = await pool.query(query, values);

    return result.rows;
};

export const getAvailableSlots = async ({ doctorId, date } = {}) => {
    if (!doctorId || !date) {
        throw createError('Doctor ID and date are required', 400);
    }

    const id = validateDoctorId(doctorId);
    validateDate(date);

    const [availabilityResult, appointmentsResult] = await Promise.all([
        pool.query(
            `SELECT start_time AS "startTime", end_time AS "endTime"
             FROM doctor_availability
             WHERE doctor_id = $1 AND available_date = $2
             ORDER BY start_time`,
            [id, date]
        ),
        pool.query(
            `SELECT start_time AS "startTime", end_time AS "endTime"
             FROM appointments
             WHERE doctor_id = $1
               AND status IN ('Pending', 'Confirmed')
               AND start_time <
                   (($2::date + 1)::timestamp AT TIME ZONE 'Asia/Kolkata')
               AND end_time >
                   (($2::date)::timestamp AT TIME ZONE 'Asia/Kolkata')`,
            [id, date]
        )
    ]);

    const bookedAppointments = appointmentsResult.rows.map((appointment) => ({
        start: new Date(appointment.startTime),
        end: new Date(appointment.endTime)
    }));
    const now = Date.now();
    const slots = [];

    for (const window of availabilityResult.rows) {
        const [startHour, startMinute] = window.startTime
            .slice(0, 5)
            .split(':')
            .map(Number);
        const [endHour, endMinute] = window.endTime
            .slice(0, 5)
            .split(':')
            .map(Number);
        const windowStart = startHour * 60 + startMinute;
        const windowEnd = endHour * 60 + endMinute;

        for (
            let minutes = windowStart;
            minutes + 30 <= windowEnd;
            minutes += 30
        ) {
            const hour = String(Math.floor(minutes / 60)).padStart(2, '0');
            const minute = String(minutes % 60).padStart(2, '0');
            const start = new Date(`${date}T${hour}:${minute}:00+05:30`);
            const end = new Date(start.getTime() + 30 * 60 * 1000);

            if (
                start.getTime() <= now ||
                bookedAppointments.some(
                    (appointment) =>
                        appointment.start < end && appointment.end > start
                )
            ) {
                continue;
            }

            slots.push(start.toISOString());
        }
    }

    return slots;
};


// ==========================================
// 2. GET AVAILABILITY BY ID
// ==========================================

export const getAvailabilityById = async (availabilityId) => {
    const id = validateAvailabilityId(availabilityId);

    const result = await pool.query(
        `
        SELECT
            a.id,
            a.doctor_id AS "doctorId",
            d.name AS "doctorName",
            a.available_date AS "availableDate",
            a.start_time AS "startTime",
            a.end_time AS "endTime",
            a.created_at AS "createdAt"
        FROM doctor_availability a
        JOIN doctors d ON d.id = a.doctor_id
        WHERE a.id = $1
        `,
        [id]
    );

    if (result.rowCount === 0) {
        throw createError('Availability not found', 404);
    }

    return result.rows[0];
};

// ==========================================
// 3. CREATE AVAILABILITY
// ==========================================

export const createAvailability = async (data, user) => {
    const {
        doctorId: requestedDoctorId,
        availableDate,
        startTime,
        endTime
    } = data || {};

    if (!user || !user.id || !user.role) {
        throw createError('Invalid authenticated user', 401);
    }

    validateDate(availableDate);
    validateTime(startTime, 'start time');
    validateTime(endTime, 'end time');

    if (endTime <= startTime) {
        throw createError(
            'End time must be later than start time',
            400
        );
    }

    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query('BEGIN');
        transactionStarted = true;

        let doctorId;

        if (user.role === 'Administrator') {
            doctorId = validateDoctorId(requestedDoctorId);
        } else if (user.role === 'Doctor') {
            doctorId = await getDoctorIdForUser(client, user);
        } else {
            throw createError(
                'You are not allowed to manage availability',
                403
            );
        }

        // Lock doctor row to prevent concurrent overlapping inserts
        const doctorResult = await client.query(
            `
            SELECT id
            FROM doctors
            WHERE id = $1
            FOR UPDATE
            `,
            [doctorId]
        );

        if (doctorResult.rowCount === 0) {
            throw createError('Doctor not found', 404);
        }

        // Check overlapping availability
        const overlapResult = await client.query(
            `
            SELECT id
            FROM doctor_availability
            WHERE doctor_id = $1
              AND available_date = $2
              AND start_time < $4
              AND end_time > $3
            LIMIT 1
            `,
            [doctorId, availableDate, startTime, endTime]
        );

        if (overlapResult.rowCount > 0) {
            throw createError(
                'Availability overlaps with an existing time slot',
                409
            );
        }

        const result = await client.query(
            `
            INSERT INTO doctor_availability
                (doctor_id, available_date, start_time, end_time)
            VALUES ($1, $2, $3, $4)
            RETURNING
                id,
                doctor_id AS "doctorId",
                available_date AS "availableDate",
                start_time AS "startTime",
                end_time AS "endTime",
                created_at AS "createdAt"
            `,
            [doctorId, availableDate, startTime, endTime]
        );

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        if (transactionStarted) {
            await client.query('ROLLBACK');
        }

        if (error.code === '23505') {
            throw createError('Availability already exists', 409);
        }

        if (error.code === '23503') {
            throw createError('Doctor not found', 404);
        }

        throw error;

    } finally {
        client.release();
    }
};

// ==========================================
// 4. UPDATE AVAILABILITY
// ==========================================

export const updateAvailability = async (
    availabilityId,
    data,
    user
) => {
    const id = validateAvailabilityId(availabilityId);

    const {
        doctorId: requestedDoctorId,
        availableDate,
        startTime,
        endTime
    } = data || {};

    if (!user || !user.id || !user.role) {
        throw createError('Invalid authenticated user', 401);
    }

    validateDate(availableDate);
    validateTime(startTime, 'start time');
    validateTime(endTime, 'end time');

    if (endTime <= startTime) {
        throw createError(
            'End time must be later than start time',
            400
        );
    }

    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query('BEGIN');
        transactionStarted = true;

        // Find and lock existing availability
        const existingResult = await client.query(
            `
            SELECT id, doctor_id
            FROM doctor_availability
            WHERE id = $1
            FOR UPDATE
            `,
            [id]
        );

        if (existingResult.rowCount === 0) {
            throw createError('Availability not found', 404);
        }

        const existingAvailability = existingResult.rows[0];

        let doctorId;

        if (user.role === 'Administrator') {
            doctorId = requestedDoctorId
                ? validateDoctorId(requestedDoctorId)
                : existingAvailability.doctor_id;

        } else if (user.role === 'Doctor') {
            doctorId = await getDoctorIdForUser(client, user);

            if (doctorId !== existingAvailability.doctor_id) {
                throw createError(
                    'You can only update your own availability',
                    403
                );
            }

        } else {
            throw createError(
                'You are not allowed to manage availability',
                403
            );
        }

        // Lock target doctor
        const doctorResult = await client.query(
            `
            SELECT id
            FROM doctors
            WHERE id = $1
            FOR UPDATE
            `,
            [doctorId]
        );

        if (doctorResult.rowCount === 0) {
            throw createError('Doctor not found', 404);
        }

        // Check overlapping slots except current record
        const overlapResult = await client.query(
            `
            SELECT id
            FROM doctor_availability
            WHERE doctor_id = $1
              AND available_date = $2
              AND id != $5
              AND start_time < $4
              AND end_time > $3
            LIMIT 1
            `,
            [doctorId, availableDate, startTime, endTime, id]
        );

        if (overlapResult.rowCount > 0) {
            throw createError(
                'Availability overlaps with an existing time slot',
                409
            );
        }

        const result = await client.query(
            `
            UPDATE doctor_availability
            SET
                doctor_id = $1,
                available_date = $2,
                start_time = $3,
                end_time = $4
            WHERE id = $5
            RETURNING
                id,
                doctor_id AS "doctorId",
                available_date AS "availableDate",
                start_time AS "startTime",
                end_time AS "endTime",
                created_at AS "createdAt"
            `,
            [doctorId, availableDate, startTime, endTime, id]
        );

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        if (transactionStarted) {
            await client.query('ROLLBACK');
        }

        if (error.code === '23503') {
            throw createError('Doctor not found', 404);
        }

        if (error.code === '23505') {
            throw createError('Availability already exists', 409);
        }

        throw error;

    } finally {
        client.release();
    }
};

// ==========================================
// 5. DELETE AVAILABILITY
// ==========================================

export const deleteAvailability = async (availabilityId, user) => {
    const id = validateAvailabilityId(availabilityId);

    if (!user || !user.id || !user.role) {
        throw createError('Invalid authenticated user', 401);
    }

    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query('BEGIN');
        transactionStarted = true;

        // Find and lock availability
        const existingResult = await client.query(
            `
            SELECT id, doctor_id
            FROM doctor_availability
            WHERE id = $1
            FOR UPDATE
            `,
            [id]
        );

        if (existingResult.rowCount === 0) {
            throw createError('Availability not found', 404);
        }

        const existingAvailability = existingResult.rows[0];

        if (user.role === 'Doctor') {
            const doctorId = await getDoctorIdForUser(client, user);

            if (doctorId !== existingAvailability.doctor_id) {
                throw createError(
                    'You can only delete your own availability',
                    403
                );
            }

        } else if (user.role !== 'Administrator') {
            throw createError(
                'You are not allowed to manage availability',
                403
            );
        }

        const result = await client.query(
            `
            DELETE FROM doctor_availability
            WHERE id = $1
            RETURNING id, doctor_id AS "doctorId"
            `,
            [id]
        );

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        if (transactionStarted) {
            await client.query('ROLLBACK');
        }

        if (error.code === '23503' || error.code === '23001') {
            throw createError(
                'Cannot delete availability because related records exist',
                409
            );
        }

        throw error;

    } finally {
        client.release();
    }
};
