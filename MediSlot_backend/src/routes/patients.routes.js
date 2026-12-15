
import express from 'express';

import {
    getAllPatientsController,
    getPatientByIdController,
    createPatientController,
    updatePatientController,
    deletePatientController
} from '../controllers/patients.controller.js';

import { authenticateToken } from '../middlewares/auth.middleware.js';
import { authorizePermission } from '../middlewares/authorize.middleware.js';

const router = express.Router();

// All patient routes require authentication.
router.use(authenticateToken);

// Get all patients.
router.get(
    '/',
    authorizePermission('PATIENT_VIEW'),
    getAllPatientsController
);

// Get patient by ID.
router.get(
    '/:id',
    authorizePermission('PATIENT_VIEW'),
    getPatientByIdController
);

// Create patient.
router.post(
    '/',
    authorizePermission('PATIENT_MANAGE'),
    createPatientController
);

// Update patient.
router.put(
    '/:id',
    authorizePermission('PATIENT_MANAGE'),
    updatePatientController
);

// Delete patient.
router.delete(
    '/:id',
    authorizePermission('PATIENT_MANAGE'),
    deletePatientController
);

export default router;
