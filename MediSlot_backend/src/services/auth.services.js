
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

export const loginUser = async ({ email, password }) => {

    // 1. Validate input
    if (!email || !password) {
        const error = new Error('Email and password are required.');
        error.statusCode = 400;
        throw error;
    }

    // 2. Find the user and their assigned role
    const result = await pool.query(
        `SELECT
            u.id,
            u.email,
            u.password_hash,
            u.is_active,
            r.name AS role
         FROM users u
         JOIN user_roles ur ON u.id = ur.user_id
         JOIN roles r ON ur.role_id = r.id
         WHERE LOWER(u.email) = LOWER($1)`,
        [email.trim()]
    );

    const user = result.rows[0];

    // 3. Check whether the user exists
    if (!user) {
        const error = new Error('Invalid email or password.');
        error.statusCode = 401;
        throw error;
    }

    // 4. Verify the submitted password
    const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!isPasswordValid) {
        const error = new Error('Invalid email or password.');
        error.statusCode = 401;
        throw error;
    }

    // 5. Check whether the account is active
    if (!user.is_active) {
        const error = new Error('Your account is inactive.');
        error.statusCode = 403;
        throw error;
    }

    // 6. Check JWT configuration
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured.');
    }

    // 7. Generate JWT
    const token = jwt.sign(
        {
            sub: user.id,
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '1h'
        }
    );

    // 8. Return token and safe user details
    return {
        token,
        user: {
            id: user.id,
            email: user.email,
            role: user.role
        }
    };
};
