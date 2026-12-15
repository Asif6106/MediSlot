
import pool from '../config/db.js';

// Helper: Create errors with HTTP status codes.
const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


// 1. Get all patients.
export const getAllPatients = async (user) => {

    // Administrator and Receptionist can view all patients.
    if (
        user.role === 'Administrator' ||
        user.role === 'Receptionist'
    ) {
        const query = `
            SELECT
                id,
                name,
                contact,
                user_id AS "userId",
                created_at AS "createdAt"
            FROM patients
            ORDER BY id
        `;

        const result = await pool.query(query);
        return result.rows;
    }

    // Doctor can view patients who have appointments with them.
    if (user.role === 'Doctor') {
        const query = `
            SELECT DISTINCT
                p.id,
                p.name,
                p.contact,
                p.user_id AS "userId",
                p.created_at AS "createdAt"
            FROM patients p
            JOIN appointments a ON a.patient_id = p.id
            JOIN doctors d ON d.id = a.doctor_id
            WHERE d.user_id = $1
            ORDER BY p.id
        `;

        const result = await pool.query(query, [user.id]);
        return result.rows;
    }

    // Patient can view only their own profile.
    if (user.role === 'Patient') {
        const query = `
            SELECT
                id,
                name,
                contact,
                user_id AS "userId",
                created_at AS "createdAt"
            FROM patients
            WHERE user_id = $1
        `;

        const result = await pool.query(query, [user.id]);
        return result.rows;
    }

    return [];
};


// 2. Get patient by ID.
export const getPatientById = async (patientId, user) => {

    let query;
    let values;

    if (
        user.role === 'Administrator' ||
        user.role === 'Receptionist'
    ) {
        query = `
            SELECT
                id,
                name,
                contact,
                user_id AS "userId",
                created_at AS "createdAt"
            FROM patients
            WHERE id = $1
        `;

        values = [patientId];

    } else if (user.role === 'Doctor') {
        query = `
            SELECT DISTINCT
                p.id,
                p.name,
                p.contact,
                p.user_id AS "userId",
                p.created_at AS "createdAt"
            FROM patients p
            JOIN appointments a ON a.patient_id = p.id
            JOIN doctors d ON d.id = a.doctor_id
            WHERE p.id = $1
            AND d.user_id = $2
        `;

        values = [patientId, user.id];

    } else if (user.role === 'Patient') {
        query = `
            SELECT
                id,
                name,
                contact,
                user_id AS "userId",
                created_at AS "createdAt"
            FROM patients
            WHERE id = $1
            AND user_id = $2
        `;

        values = [patientId, user.id];

    } else {
        return null;
    }

    const result = await pool.query(query, values);
    return result.rows[0] || null;
};


// 3. Create patient.
export const createPatient = async (patientData, user) => {

    // Only Administrator and Receptionist can create patients.
    if (
        user.role !== 'Administrator' &&
        user.role !== 'Receptionist'
    ) {
        throw createError(
            'You do not have permission to create patients.',
            403
        );
    }

    const { name, contact, userId } = patientData;

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof contact !== 'string' ||
        !contact.trim()
    ) {
        throw createError(
            'Patient name and contact are required.',
            400
        );
    }

    // Validate optional user ID.
    if (
        userId !== undefined &&
        userId !== null &&
        (!Number.isInteger(Number(userId)) || Number(userId) <= 0)
    ) {
        throw createError('Invalid user ID.', 400);
    }

    // If userId is supplied, it must belong to a Patient account.
    if (userId !== undefined && userId !== null) {

        const accountQuery = `
            SELECT u.id
            FROM users u
            JOIN user_roles ur ON ur.user_id = u.id
            JOIN roles r ON r.id = ur.role_id
            WHERE u.id = $1
            AND r.name = 'Patient'
        `;

        const accountResult = await pool.query(
            accountQuery,
            [Number(userId)]
        );

        if (accountResult.rowCount === 0) {
            throw createError(
                'The provided user ID does not belong to a Patient account.',
                400
            );
        }

        // Prevent one account from being linked to multiple patient profiles.
        const existingProfile = await pool.query(
            'SELECT id FROM patients WHERE user_id = $1',
            [Number(userId)]
        );

        if (existingProfile.rowCount > 0) {
            throw createError(
                'This user account already has a patient profile.',
                409
            );
        }
    }

    const query = `
        INSERT INTO patients (name, contact, user_id)
        VALUES ($1, $2, $3)
        RETURNING
            id,
            name,
            contact,
            user_id AS "userId",
            created_at AS "createdAt"
    `;

    const values = [
        name.trim(),
        contact.trim(),
        userId == null ? null : Number(userId)
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
};


// 4. Update patient.
export const updatePatient = async (patientId, patientData, user) => {

    // Administrator and Receptionist can update patient profiles.
    if (
        user.role !== 'Administrator' &&
        user.role !== 'Receptionist'
    ) {
        throw createError(
            'You do not have permission to update patients.',
            403
        );
    }

    const { name, contact } = patientData;

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof contact !== 'string' ||
        !contact.trim()
    ) {
        throw createError(
            'Patient name and contact are required.',
            400
        );
    }

    const query = `
        UPDATE patients
        SET
            name = $1,
            contact = $2
        WHERE id = $3
        RETURNING
            id,
            name,
            contact,
            user_id AS "userId",
            created_at AS "createdAt"
    `;

    const values = [
        name.trim(),
        contact.trim(),
        patientId
    ];

    const result = await pool.query(query, values);

    if (result.rowCount === 0) {
        throw createError('Patient not found.', 404);
    }

    return result.rows[0];
};


// 5. Delete patient.


export const deletePatient = async (patientId, user) => {

    // Only Administrator can delete patient profiles.
    if (user.role !== 'Administrator') {
        throw createError(
            'Only Administrator can delete patients.',
            403
        );
    }

    try {
        const query = `
            DELETE FROM patients
            WHERE id = $1
            RETURNING id
        `;

        const result = await pool.query(query, [patientId]);

        if (result.rowCount === 0) {
            throw createError('Patient not found.', 404);
        }

        return {
            id: result.rows[0].id
        };


    } catch (error) {

        // PostgreSQL RESTRICT or foreign-key violation.
        if (error.code === '23001' || error.code === '23503') {
            throw createError(
                'Cannot delete this patient because appointment records exist.',
                409
            );
        }

        throw error;
    }
}