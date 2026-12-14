
import pool from '../config/db.js';

// Create an error that the controller can convert into an HTTP response.
const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


// Return appointments based on the logged-in user's role.
export const getAllAppointments = async (filters = {}, user) => {
    if (!user?.id || !user?.role) {
        throw createError('User information is missing', 401);
    }

    const conditions = [];
    const values = [];

    const addFilter = (column, value) => {
        if (value !== undefined && value !== null && value !== '') {
            values.push(value);
            conditions.push(`${column} = $${values.length}`);
        }
    };

    // Apply ownership restrictions.
    if (user.role === 'Patient') {
        addFilter('p.user_id', user.id);
    } else if (user.role === 'Doctor') {
        addFilter('d.user_id', user.id);
    } else if (!['Administrator', 'Receptionist'].includes(user.role)) {
        throw createError('You cannot view appointments', 403);
    }

    // Apply optional query filters.
    addFilter('a.status', filters.status);
    addFilter('a.doctor_id', filters.doctorId);
    addFilter('a.patient_id', filters.patientId);

    if (filters.date) {
        addFilter(
            "(a.start_time AT TIME ZONE 'Asia/Kolkata')::date",
            filters.date
        );
    }

    const whereClause = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : '';

    const query = `
        SELECT
            a.id,
            a.doctor_id AS "doctorId",
            d.name AS "doctorName",
            a.patient_id AS "patientId",
            p.name AS "patientName",
            s.name AS specialization,
            a.start_time AS "startTime",
            a.end_time AS "endTime",
            a.status,
            a.created_at AS "createdAt",
            a.updated_at AS "updatedAt"
        FROM appointments a
        JOIN doctors d ON d.id = a.doctor_id
        JOIN patients p ON p.id = a.patient_id
        JOIN specializations s ON s.id = d.specialization_id
        ${whereClause}
        ORDER BY a.start_time ASC
    `;

    const result = await pool.query(query, values);
    return result.rows;
};


// Return one appointment only if the logged-in user can access it.
export const getAppointmentById = async (appointmentId, user) => {
    if (!user?.id || !user?.role) {
        throw createError('User information is missing', 401);
    }

    let ownershipCondition = '';

    if (user.role === 'Patient') {
        ownershipCondition = 'AND p.user_id = $2';
    } else if (user.role === 'Doctor') {
        ownershipCondition = 'AND d.user_id = $2';
    } else if (!['Administrator', 'Receptionist'].includes(user.role)) {
        throw createError('You cannot view appointments', 403);
    }

    const query = `
        SELECT
            a.id,
            a.doctor_id AS "doctorId",
            d.name AS "doctorName",
            a.patient_id AS "patientId",
            p.name AS "patientName",
            s.name AS specialization,
            a.start_time AS "startTime",
            a.end_time AS "endTime",
            a.status,
            a.created_at AS "createdAt",
            a.updated_at AS "updatedAt"
        FROM appointments a
        JOIN doctors d ON d.id = a.doctor_id
        JOIN patients p ON p.id = a.patient_id
        JOIN specializations s ON s.id = d.specialization_id
        WHERE a.id = $1
        ${ownershipCondition}
    `;

    const values = user.role === 'Patient' || user.role === 'Doctor'
        ? [appointmentId, user.id]
        : [appointmentId];

    const result = await pool.query(query, values);

    if (result.rowCount === 0) {
        // Do not reveal whether another user's appointment exists.
        throw createError('Appointment not found', 404);
    }

    return result.rows[0];
};


// Check whether the requested time is within the doctor's availability.
const checkDoctorAvailability = async (
    client,
    doctorId,
    startTime,
    endTime
) => {
    const query = `
        SELECT id
        FROM doctor_availability
        WHERE doctor_id = $1
          AND available_date =
              ($2::timestamptz AT TIME ZONE 'Asia/Kolkata')::date
          AND available_date =
              ($3::timestamptz AT TIME ZONE 'Asia/Kolkata')::date
          AND start_time <=
              ($2::timestamptz AT TIME ZONE 'Asia/Kolkata')::time
          AND end_time >=
              ($3::timestamptz AT TIME ZONE 'Asia/Kolkata')::time
        LIMIT 1
    `;

    const result = await client.query(query, [
        doctorId,
        startTime,
        endTime
    ]);

    if (result.rowCount === 0) {
        throw createError(
            'The doctor is not available during this time',
            409
        );
    }
};

// Reject overlapping Pending or Confirmed appointments.
const checkAppointmentConflict = async (
    client,
    doctorId,
    startTime,
    endTime,
    excludedAppointmentId = null
) => {
    const query = `
        SELECT id
        FROM appointments
        WHERE doctor_id = $1
          AND status IN ('Pending', 'Confirmed')
          AND start_time < $3
          AND end_time > $2
          AND ($4::integer IS NULL OR id <> $4)
        LIMIT 1
    `;

    const result = await client.query(query, [
        doctorId,
        startTime,
        endTime,
        excludedAppointmentId
    ]);

    if (result.rowCount > 0) {
        throw createError(
            'This time slot is already booked',
            409
        );
    }
};


export const bookAppointment = async (data, user) => {
    const { doctorId, startTime, endTime } = data;
    let { patientId } = data;

    // Validate authenticated user.
    if (!user?.id || !user?.role) {
        throw createError('User information is missing', 401);
    }

    // Only these roles can book appointments.
    if (!['Patient', 'Administrator', 'Receptionist'].includes(user.role)) {
        throw createError('You cannot book appointments', 403);
    }

    // Validate common appointment fields.
    if (!doctorId || !startTime || !endTime) {
        throw createError(
            'Doctor, start time and end time are required',
            400
        );
    }

    // Staff must specify which patient they are booking for.
    if (
        ['Administrator', 'Receptionist'].includes(user.role) &&
        !patientId
    ) {
        throw createError('Patient ID is required', 400);
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        end <= start
    ) {
        throw createError('Invalid appointment date or time', 400);
    }

    if (start <= new Date()) {
        throw createError(
            'Appointments cannot be booked in the past',
            400
        );
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // For Patients, derive patientId from their authenticated account.
        if (user.role === 'Patient') {
            const patient = await client.query(
                'SELECT id FROM patients WHERE user_id = $1',
                [user.id]
            );

            if (patient.rowCount === 0) {
                throw createError(
                    'Patient profile not found for this user',
                    404
                );
            }

            patientId = patient.rows[0].id;
        }

        // Lock the doctor row to prevent simultaneous bookings
        // for the same doctor from passing availability checks.
        const doctor = await client.query(
            'SELECT id FROM doctors WHERE id = $1 FOR UPDATE',
            [doctorId]
        );

        if (doctor.rowCount === 0) {
            throw createError('Doctor not found', 404);
        }

        // Verify that the selected patient exists.
        const patient = await client.query(
            'SELECT id FROM patients WHERE id = $1',
            [patientId]
        );

        if (patient.rowCount === 0) {
            throw createError('Patient not found', 404);
        }

        await checkDoctorAvailability(
            client,
            doctorId,
            startTime,
            endTime
        );

        await checkAppointmentConflict(
            client,
            doctorId,
            startTime,
            endTime
        );

        const result = await client.query(
            `
                INSERT INTO appointments
                    (doctor_id, patient_id, start_time, end_time, status)
                VALUES ($1, $2, $3, $4, 'Pending')
                RETURNING *
            `,
            [doctorId, patientId, startTime, endTime]
        );

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};



export const rescheduleAppointment = async (
    appointmentId,
    { startTime, endTime },
    user
) => {
    // 1. Validate authenticated user and allowed roles.
    if (!user?.id || !user?.role) {
        throw createError('Authentication required', 401);
    }

    if (!['Patient', 'Administrator', 'Receptionist'].includes(user.role)) {
        throw createError('You are not allowed to reschedule appointments', 403);
    }

    // 2. Validate the new appointment time.
    if (!startTime || !endTime) {
        throw createError('Start time and end time are required', 400);
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        end <= start
    ) {
        throw createError('Invalid appointment date or time', 400);
    }

    if (start <= new Date()) {
        throw createError('Appointments cannot be rescheduled to the past', 400);
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 3. Lock the appointment while processing the reschedule.
        const appointmentResult = await client.query(
            'SELECT * FROM appointments WHERE id = $1 FOR UPDATE',
            [appointmentId]
        );

        if (appointmentResult.rowCount === 0) {
            throw createError('Appointment not found', 404);
        }

        const appointment = appointmentResult.rows[0];

        // 4. Verify that the Patient owns this appointment.
        if (user.role === 'Patient') {
            const ownership = await client.query(
                `SELECT id
                 FROM patients
                 WHERE id = $1 AND user_id = $2`,
                [appointment.patient_id, user.id]
            );

            if (ownership.rowCount === 0) {
                throw createError('Appointment not found', 404);
            }
        }

        // 5. Check whether the appointment can be rescheduled.
        if (!['Pending', 'Confirmed'].includes(appointment.status)) {
            throw createError(
                'Only Pending or Confirmed appointments can be rescheduled',
                409
            );
        }

        // 6. Lock the doctor while checking the new time slot.
        const doctor = await client.query(
            'SELECT id FROM doctors WHERE id = $1 FOR UPDATE',
            [appointment.doctor_id]
        );

        if (doctor.rowCount === 0) {
            throw createError('Doctor not found', 404);
        }

        // 7. Check availability and booking conflicts.
        await checkDoctorAvailability(
            client,
            appointment.doctor_id,
            startTime,
            endTime
        );

        await checkAppointmentConflict(
            client,
            appointment.doctor_id,
            startTime,
            endTime,
            appointmentId
        );

        // 8. Update the appointment.
        const result = await client.query(
            `UPDATE appointments
             SET start_time = $1,
                 end_time = $2,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $3
             RETURNING *`,
            [startTime, endTime, appointmentId]
        );

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};



export const cancelAppointment = async (appointmentId, user) => {
    // 1. Validate user and role.
    if (!user?.id || !user?.role) {
        throw createError('Authentication required', 401);
    }

    if (!['Patient', 'Administrator', 'Receptionist'].includes(user.role)) {
        throw createError('You are not allowed to cancel appointments', 403);
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 2. Find and lock the appointment.
        const appointmentResult = await client.query(
            'SELECT * FROM appointments WHERE id = $1 FOR UPDATE',
            [appointmentId]
        );

        if (appointmentResult.rowCount === 0) {
            throw createError('Appointment not found', 404);
        }

        const appointment = appointmentResult.rows[0];

        // 3. Verify Patient ownership.
        if (user.role === 'Patient') {
            const ownership = await client.query(
                `SELECT id
                 FROM patients
                 WHERE id = $1 AND user_id = $2`,
                [appointment.patient_id, user.id]
            );

            if (ownership.rowCount === 0) {
                throw createError('Appointment not found', 404);
            }
        }

        // 4. Only Pending or Confirmed appointments can be cancelled.
        if (!['Pending', 'Confirmed'].includes(appointment.status)) {
            throw createError(
                'Only Pending or Confirmed appointments can be cancelled',
                409
            );
        }

        // 5. Update appointment status.
        const result = await client.query(
            `UPDATE appointments
             SET status = 'Cancelled',
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $1
             RETURNING *`,
            [appointmentId]
        );

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};



export const completeAppointment = async (appointmentId, user) => {
    // 1. Validate user and role.
    if (!user?.id || !user?.role) {
        throw createError('Authentication required', 401);
    }

    if (!['Doctor', 'Administrator'].includes(user.role)) {
        throw createError('You are not allowed to complete appointments', 403);
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 2. Find and lock the appointment.
        const appointmentResult = await client.query(
            'SELECT * FROM appointments WHERE id = $1 FOR UPDATE',
            [appointmentId]
        );

        if (appointmentResult.rowCount === 0) {
            throw createError('Appointment not found', 404);
        }

        const appointment = appointmentResult.rows[0];

        // 3. Verify Doctor ownership.
        if (user.role === 'Doctor') {
            const ownership = await client.query(
                `SELECT id
                 FROM doctors
                 WHERE id = $1 AND user_id = $2`,
                [appointment.doctor_id, user.id]
            );

            if (ownership.rowCount === 0) {
                throw createError('Appointment not found', 404);
            }
        }

        // 4. Validate current appointment status.
        if (!['Pending', 'Confirmed'].includes(appointment.status)) {
            throw createError(
                'Only Pending or Confirmed appointments can be completed',
                409
            );
        }

        // 5. Update appointment status.
        const result = await client.query(
            `UPDATE appointments
             SET status = 'Completed',
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $1
             RETURNING *`,
            [appointmentId]
        );

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};

