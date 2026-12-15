
import pool from '../config/db.js';

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Validate specialization ID.
const validateSpecializationId = (specializationId) => {
    const id = Number(specializationId);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError('Invalid specialization ID', 400);
    }

    return id;
};

// Get all specializations.
export const getAllSpecializations = async () => {
    const result = await pool.query(
        `
            SELECT
                id,
                name,
                created_at AS "createdAt"
            FROM specializations
            ORDER BY name
        `
    );

    return result.rows;
};

// Get one specialization.
export const getSpecializationById = async (specializationId) => {
    const id = validateSpecializationId(specializationId);

    const result = await pool.query(
        `
            SELECT
                id,
                name,
                created_at AS "createdAt"
            FROM specializations
            WHERE id = $1
        `,
        [id]
    );

    if (result.rowCount === 0) {
        throw createError('Specialization not found', 404);
    }

    return result.rows[0];
};

// Create a specialization.
export const createSpecialization = async ({ name }) => {
    // 1. Validate name.
    if (typeof name !== 'string' || !name.trim()) {
        throw createError('Specialization name is required', 400);
    }

    const cleanName = name.trim();

    // 2. Check for duplicate name.
    const existing = await pool.query(
        `
            SELECT id
            FROM specializations
            WHERE LOWER(name) = LOWER($1)
        `,
        [cleanName]
    );

    if (existing.rowCount > 0) {
        throw createError('Specialization already exists', 409);
    }

    // 3. Insert specialization.
    try {
        const result = await pool.query(
            `
                INSERT INTO specializations (name)
                VALUES ($1)
                RETURNING
                    id,
                    name,
                    created_at AS "createdAt"
            `,
            [cleanName]
        );

        return result.rows[0];

    } catch (error) {
        if (error.code === '23505') {
            throw createError('Specialization already exists', 409);
        }

        throw error;
    }
};

// Update a specialization.
export const updateSpecialization = async (
    specializationId,
    { name }
) => {
    // 1. Validate ID.
    const id = validateSpecializationId(specializationId);

    // 2. Validate name.
    if (typeof name !== 'string' || !name.trim()) {
        throw createError('Specialization name is required', 400);
    }

    const cleanName = name.trim();

    // 3. Check whether specialization exists.
    const current = await pool.query(
        'SELECT id FROM specializations WHERE id = $1',
        [id]
    );

    if (current.rowCount === 0) {
        throw createError('Specialization not found', 404);
    }

    // 4. Check duplicate name, excluding current record.
    const existing = await pool.query(
        `
            SELECT id
            FROM specializations
            WHERE LOWER(name) = LOWER($1)
            AND id != $2
        `,
        [cleanName, id]
    );

    if (existing.rowCount > 0) {
        throw createError('Specialization name already exists', 409);
    }

    // 5. Update specialization.
    try {
        const result = await pool.query(
            `
                UPDATE specializations
                SET name = $1
                WHERE id = $2
                RETURNING
                    id,
                    name,
                    created_at AS "createdAt"
            `,
            [cleanName, id]
        );

        return result.rows[0];

    } catch (error) {
        if (error.code === '23505') {
            throw createError('Specialization name already exists', 409);
        }

        throw error;
    }
};

// Delete a specialization.
export const deleteSpecialization = async (specializationId) => {
    const id = validateSpecializationId(specializationId);

    try {
        const result = await pool.query(
            `
                DELETE FROM specializations
                WHERE id = $1
                RETURNING id, name
            `,
            [id]
        );

        if (result.rowCount === 0) {
            throw createError('Specialization not found', 404);
        }

        return result.rows[0];

    } catch (error) {
        // PostgreSQL foreign-key violation.
        if (error.code === '23503' || error.code === '23001') {
            throw createError(
                'Cannot delete specialization because doctors are assigned to it',
                409
            );
        }

        throw error;
    }
};
