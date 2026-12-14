
import pool from '../config/db.js';

export const authorizePermission = (requiredPermission) => {

    const permissions = Array.isArray(requiredPermission)
        ? requiredPermission
        : [requiredPermission];

    return async (req, res, next) => {
        try {
            const role = req.user.role;

            const result = await pool.query(
                `SELECT EXISTS (
                    SELECT 1
                    FROM role_permissions rp
                    JOIN roles r ON r.id = rp.role_id
                    JOIN permissions p ON p.id = rp.permission_id
                    WHERE r.name = $1
                    AND p.code = ANY($2::text[])
                ) AS has_permission`,
                [role, permissions]
            );

            if (!result.rows[0].has_permission) {
                return res.status(403).json({
                    success: false,
                    message: 'You do not have permission to perform this action.'
                });
            }

            next();

        } catch (error) {
            next(error);
        }
    };
};
