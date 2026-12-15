
import express from 'express';

import {
    getAllDoctorsController,
    getDoctorByIdController,
    createDoctorController,
    updateDoctorController,
    deleteDoctorController
} from '../controllers/doctors.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { authorizePermission } from '../middlewares/authorize.middleware.js';

const router = express.Router();

router.use(authenticateToken);

// View doctors
router.get(
    '/',
    authorizePermission('DOCTOR_VIEW'),
    getAllDoctorsController
);

router.get(
    '/:id',
    authorizePermission('DOCTOR_VIEW'),
    getDoctorByIdController
);

// Manage doctors
router.post(
    '/',
    authorizePermission('DOCTOR_MANAGE'),
    createDoctorController
);

router.put(
    '/:id',
    authorizePermission('DOCTOR_MANAGE'),
    updateDoctorController
);

router.delete(
    '/:id',
    authorizePermission('DOCTOR_MANAGE'),
    deleteDoctorController
);
export default router;
