import express from 'express';

import {
    getDashboardStatisticsController
} from '../controllers/dashboard.controller.js';

import { authenticateToken } from '../middlewares/auth.middleware.js';
import { authorizePermission } from '../middlewares/authorize.middleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get(
    '/statistics',
    authorizePermission('DASHBOARD_VIEW'),
    getDashboardStatisticsController
);

export default router;