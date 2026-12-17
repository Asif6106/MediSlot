

import bcrypt from 'bcrypt';
import pool from '../src/config/db.js';

const temporaryPassword = 'MediSlot@123';

const accounts = [
    'admin@medislot.com',
    'doctor1@medislot.com',
    'doctor2@medislot.com',
    'doctor3@medislot.com',
    'doctor4@medislot.com',
    'doctor5@medislot.com',
    'patient1@medislot.com',
    'patient2@medislot.com',
    'patient3@medislot.com',
    'patient4@medislot.com',
    'patient5@medislot.com',
    'patient6@medislot.com',
    'patient7@medislot.com',
    'patient8@medislot.com',
    'reception@medislot.com'
];

const resetPasswords = async () => {
    try {
        for (const email of accounts) {
            const passwordHash = await bcrypt.hash(
                temporaryPassword,
                12
            );

            const result = await pool.query(
                `UPDATE users
                 SET password_hash = $1
                 WHERE email = $2`,
                [passwordHash, email]
            );

            if (result.rowCount !== 1) {
                throw new Error(`Account not found: ${email}`);
            }

            console.log(`Password updated: ${email}`);
        }

        console.log('All seed passwords updated successfully.');
    } catch (error) {
        console.error('Password update failed:', error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
};

resetPasswords();
