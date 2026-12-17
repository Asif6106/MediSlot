
import express from 'express';

import {
    getAllAvailabilityController,
    getAvailableSlotsController,
    getAvailabilityByIdController,
    createAvailabilityController,
    updateAvailabilityController,
    deleteAvailabilityController
} from '../controllers/availability.controller.js';

import { authenticateToken } from '../middlewares/auth.middleware.js';
import { authorizePermission } from '../middlewares/authorize.middleware.js';

const router = express.Router();

router.use(authenticateToken);

// View availability
router.get(
    '/',
    authorizePermission('AVAILABILITY_VIEW'),
    getAllAvailabilityController
);

router.get(
    '/slots',
    authorizePermission('AVAILABILITY_VIEW'),
    getAvailableSlotsController
);

router.get(
    '/:id',
    authorizePermission('AVAILABILITY_VIEW'),
    getAvailabilityByIdController
);

// Manage availability
router.post(
    '/',
    authorizePermission('AVAILABILITY_MANAGE'),
    createAvailabilityController
);

router.put(
    '/:id',
    authorizePermission('AVAILABILITY_MANAGE'),
    updateAvailabilityController
);

router.delete(
    '/:id',
    authorizePermission('AVAILABILITY_MANAGE'),
    deleteAvailabilityController
);

export default router;
