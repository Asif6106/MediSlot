
import express from 'express';

import {
    getAllSpecializationsController,
    getSpecializationByIdController,
    createSpecializationController,
    updateSpecializationController,
    deleteSpecializationController
} from '../controllers/specializations.controller.js';

import { authenticateToken } from '../middlewares/auth.middleware.js';
import { authorizePermission } from '../middlewares/authorize.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Read operations
router.get(
    '/',
    authorizePermission('DOCTOR_VIEW'),
    getAllSpecializationsController
);

router.get(
    '/:id',
    authorizePermission('DOCTOR_VIEW'),
    getSpecializationByIdController
);

// Management operations
router.post(
    '/',
    authorizePermission('SPECIALIZATION_MANAGE'),
    createSpecializationController
);

router.put(
    '/:id',
    authorizePermission('SPECIALIZATION_MANAGE'),
    updateSpecializationController
);

router.delete(
    '/:id',
    authorizePermission('SPECIALIZATION_MANAGE'),
    deleteSpecializationController
);

export default router;
