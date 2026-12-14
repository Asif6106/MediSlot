
import express from 'express';

import {
    getDashboardStatisticsController
} from '../controllers/dashboard.controller.js';

const router = express.Router();

router.get('/statistics', getDashboardStatisticsController);

export default router;
