
import pool from '../config/db.js';

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Get all specializations.
export const getAllSpecializations = async () => {
    const result = await pool.query(
        `
            SELECT id, name, created_at AS "createdAt"
            FROM specializations
            ORDER BY name
        `
    );

    return result.rows;
};

// Get one specialization.
export const getSpecializationById = async (specializationId) => {
    const result = await pool.query(
        `
            SELECT id, name, created_at AS "createdAt"
            FROM specializations
            WHERE id = $1
        `,
        [specializationId]
    );

    if (result.rowCount === 0) {
        throw createError('Specialization not found', 404);
    }

    return result.rows[0];
};

// Create a specialization.
export const createSpecialization = async ({ name }) => {
    if (!name || !name.trim()) {
        throw createError('Specialization name is required', 400);
    }

    const result = await pool.query(
        `
            INSERT INTO specializations (name)
            VALUES ($1)
            RETURNING id, name, created_at AS "createdAt"
        `,
        [name.trim()]
    );

    return result.rows[0];
};

// Update a specialization.
export const updateSpecialization = async (
    specializationId,
    { name }
) => {
    if (!name || !name.trim()) {
        throw createError('Specialization name is required', 400);
    }

    const result = await pool.query(
        `
            UPDATE specializations
            SET name = $1
            WHERE id = $2
            RETURNING id, name, created_at AS "createdAt"
        `,
        [name.trim(), specializationId]
    );

    if (result.rowCount === 0) {
        throw createError('Specialization not found', 404);
    }

    return result.rows[0];
};

// Delete a specialization.
export const deleteSpecialization = async (specializationId) => {
    const result = await pool.query(
        'DELETE FROM specializations WHERE id = $1 RETURNING id, name',
        [specializationId]
    );

    if (result.rowCount === 0) {
        throw createError('Specialization not found', 404);
    }

    return result.rows[0];
};
