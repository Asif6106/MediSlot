
import pool from '../config/db.js';
import bcrypt from 'bcrypt';

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Get all doctors with their specialization.
export const getAllDoctors = async () => {
    const query = `
        SELECT
            d.id,
            d.name,
            d.specialization_id AS "specializationId",
            s.name AS specialization,
            d.created_at AS "createdAt"
        FROM doctors d
        JOIN specializations s ON s.id = d.specialization_id
        ORDER BY d.id
    `;

    const result = await pool.query(query);
    return result.rows;
};

// Get one doctor.
export const getDoctorById = async (doctorId) => {
    const result = await pool.query(
        `
            SELECT
                d.id,
                d.name,
                d.specialization_id AS "specializationId",
                s.name AS specialization,
                d.created_at AS "createdAt"
            FROM doctors d
            JOIN specializations s ON s.id = d.specialization_id
            WHERE d.id = $1
        `,
        [doctorId]
    );

    if (result.rowCount === 0) {
        throw createError('Doctor not found', 404);
    }

    return result.rows[0];
};

// Create a doctor record linked to an existing user account.


export const createDoctor = async ({
    name,
    email,
    password,
    specializationId
}) => {
    // 1. Validate input
    if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof email !== 'string' ||
        !email.trim() ||
        typeof password !== 'string' ||
        !password ||
        specializationId === undefined ||
        specializationId === null
    ) {
        throw createError(
            'Name, email, password and specialization ID are required',
            400
        );
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const specId = Number(specializationId);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        throw createError('Invalid email format', 400);
    }

    if (password.length < 8) {
        throw createError(
            'Password must be at least 8 characters long',
            400
        );
    }

    if (!Number.isSafeInteger(specId) || specId <= 0) {
        throw createError('Invalid specialization ID', 400);
    }

    // 2. Hash password before opening transaction
    const passwordHash = await bcrypt.hash(password, 12);

    const client = await pool.connect();

    let transactionStarted = false;

    try {
        await client.query('BEGIN');
        transactionStarted = true;

        // 3. Verify specialization
        const specialization = await client.query(
            'SELECT id FROM specializations WHERE id = $1',
            [specId]
        );

        if (specialization.rowCount === 0) {
            throw createError('Specialization not found', 404);
        }

        // 4. Get Doctor role
        const role = await client.query(
            "SELECT id FROM roles WHERE name = 'Doctor'"
        );

        if (role.rowCount === 0) {
            throw createError('Doctor role not found', 500);
        }

        // 5. Create user account
        const user = await client.query(
            `
            INSERT INTO users (email, password_hash, is_active)
            VALUES ($1, $2, TRUE)
            RETURNING id, email
            `,
            [cleanEmail, passwordHash]
        );

        const userId = user.rows[0].id;

        // 6. Assign Doctor role
        await client.query(
            `
            INSERT INTO user_roles (user_id, role_id)
            VALUES ($1, $2)
            `,
            [userId, role.rows[0].id]
        );

        // 7. Create doctor profile
        const doctor = await client.query(
            `
            INSERT INTO doctors (name, specialization_id, user_id)
            VALUES ($1, $2, $3)
            RETURNING id, name,
                specialization_id AS "specializationId",
                created_at AS "createdAt"
            `,
            [cleanName, specId, userId]
        );

        await client.query('COMMIT');
        transactionStarted = false;

        return {
            ...doctor.rows[0],
            email: user.rows[0].email
        };

    } catch (error) {
        if (transactionStarted) {
            await client.query('ROLLBACK');
        }

        // PostgreSQL unique violation
        if (error.code === '23505') {
            throw createError('Email already registered', 409);
        }

        throw error;

    } finally {
        client.release();
    }
};


// Update a doctor's details.
export const updateDoctor = async (
    doctorId,
    { name, specializationId }
) => {
    const id = Number(doctorId);
    const specId = Number(specializationId);

    // 1. Validate doctor ID
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError('Invalid doctor ID', 400);
    }

    // 2. Validate name
    if (typeof name !== 'string' || !name.trim()) {
        throw createError('Valid doctor name is required', 400);
    }

    // 3. Validate specialization ID
    if (!Number.isSafeInteger(specId) || specId <= 0) {
        throw createError('Valid specialization ID is required', 400);
    }

    // 4. Check specialization
    const specialization = await pool.query(
        'SELECT id FROM specializations WHERE id = $1',
        [specId]
    );

    if (specialization.rowCount === 0) {
        throw createError('Specialization not found', 404);
    }

    // 5. Update doctor
    const result = await pool.query(
        `
        UPDATE doctors
        SET name = $1,
            specialization_id = $2
        WHERE id = $3
        RETURNING
            id,
            name,
            specialization_id AS "specializationId",
            created_at AS "createdAt"
        `,
        [name.trim(), specId, id]
    );

    if (result.rowCount === 0) {
        throw createError('Doctor not found', 404);
    }

    return result.rows[0];
};

// Delete a doctor.
export const deleteDoctor = async (doctorId) => {
    const id = Number(doctorId);

    // 1. Validate doctor ID
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError('Invalid doctor ID', 400);
    }

    try {
        // 2. Delete doctor
        const result = await pool.query(
            `
            DELETE FROM doctors
            WHERE id = $1
            RETURNING id, name
            `,
            [id]
        );

        if (result.rowCount === 0) {
            throw createError('Doctor not found', 404);
        }

        return result.rows[0];

    } catch (error) {
        // Foreign-key violation
        if (error.code === '23503' || error.code === '23001') {
            throw createError(
                'Cannot delete doctor because related appointment or availability records exist',
                409
            );
        }

        throw error;
    }
};
