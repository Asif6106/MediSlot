
import express from 'express';
import { loginController, getCurrentUserController } from '../controllers/auth.controller.js';

import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = express.Router();


router.post('/login', loginController);
router.get('/me', authenticateToken, getCurrentUserController);
export default router;
