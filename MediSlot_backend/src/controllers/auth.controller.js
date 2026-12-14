import { loginUser } from '../services/auth.services.js';

export const loginController = async (req, res, next) => {
    try {
        // Get email and password from request body
        const { email, password } = req.body;

        // Call authentication service
        const result = await loginUser({
            email,
            password
        });

        // Send successful login response
        res.status(200).json({
            success: true,
            message: 'Login successful.',
            data: result
        });

    } catch (error) {
        next(error);
    }
};


export const getCurrentUserController = (req, res) => {
    res.status(200).json({
        success: true,
        data: {
            id: req.user.id,
            email: req.user.email,
            role: req.user.role
        }
    });
};
