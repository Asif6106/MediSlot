
import express from 'express';

import {
    getAllAppointmentsController,
    getAppointmentByIdController,
    bookAppointmentController,
    rescheduleAppointmentController,
    cancelAppointmentController,
    completeAppointmentController
} from '../controllers/appointments.controller.js';


import { authenticateToken } from '../middlewares/auth.middleware.js';
import { authorizePermission } from '../middlewares/authorize.middleware.js';


const router = express.Router();

// All appointment routes require authentication
router.use(authenticateToken);


router.get(
    '/',
    authorizePermission([
        'APPOINTMENT_VIEW_ALL',
        'APPOINTMENT_VIEW_OWN'
    ]),
    getAllAppointmentsController
);

router.get(
    '/:id',
    authorizePermission([
        'APPOINTMENT_VIEW_ALL',
        'APPOINTMENT_VIEW_OWN'
    ]),
    getAppointmentByIdController
);
// Book appointment
router.post('/',
    authorizePermission('APPOINTMENT_BOOK'),
    bookAppointmentController);

// Reschedule appointment
router.patch(
    '/:id/reschedule',
    authorizePermission('APPOINTMENT_RESCHEDULE'),
    rescheduleAppointmentController
);

// Cancel appointment
router.patch(
    '/:id/cancel',
    authorizePermission('APPOINTMENT_CANCEL'),
    cancelAppointmentController
);

// Complete appointment
router.patch(
    '/:id/complete',
    authorizePermission('APPOINTMENT_COMPLETE'),
    completeAppointmentController
);

export default router;