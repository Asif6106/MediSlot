
import pool from '../config/db.js';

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
            d.user_id AS "userId",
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
                d.user_id AS "userId",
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
    specializationId,
    userId
}) => {
    if (!name || !specializationId || !userId) {
        throw createError(
            'Name, specialization and user ID are required',
            400
        );
    }

    const result = await pool.query(
        `
            INSERT INTO doctors (name, specialization_id, user_id)
            VALUES ($1, $2, $3)
            RETURNING *
        `,
        [name, specializationId, userId]
    );

    return result.rows[0];
};

// Update a doctor's details.
export const updateDoctor = async (
    doctorId,
    { name, specializationId }
) => {
    if (!name || !specializationId) {
        throw createError(
            'Name and specialization are required',
            400
        );
    }

    const result = await pool.query(
        `
            UPDATE doctors
            SET name = $1,
                specialization_id = $2
            WHERE id = $3
            RETURNING *
        `,
        [name, specializationId, doctorId]
    );

    if (result.rowCount === 0) {
        throw createError('Doctor not found', 404);
    }

    return result.rows[0];
};

// Delete a doctor.
export const deleteDoctor = async (doctorId) => {
    const result = await pool.query(
        'DELETE FROM doctors WHERE id = $1 RETURNING *',
        [doctorId]
    );

    if (result.rowCount === 0) {
        throw createError('Doctor not found', 404);
    }

    return result.rows[0];
};
