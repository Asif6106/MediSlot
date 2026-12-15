
import {
    getAllAppointments,
    getAppointmentById,
    bookAppointment,
    rescheduleAppointment,
    cancelAppointment,
    completeAppointment
} from '../services/appointments.services.js';

// GET /api/appointments
export const getAllAppointmentsController = async (req, res, next) => {
    try {
        const appointments = await getAllAppointments(req.query, req.user);

        res.status(200).json({
            success: true,
            data: appointments
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/appointments/:id
export const getAppointmentByIdController = async (req, res, next) => {
    try {
        const appointment = await getAppointmentById(req.params.id, req.user);

        res.status(200).json({
            success: true,
            data: appointment
        });
    } catch (error) {
        res.status(403).json({
            success: false,
            message: `appointment not found of id ${req.params.id}`
        });
    }
};

// POST /api/appointments
export const bookAppointmentController = async (req, res, next) => {
    try {
        const appointment = await bookAppointment(req.body, req.user);

        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully',
            data: appointment
        });
    } catch (error) {
        next(error);
    }
};

// PATCH /api/appointments/:id/reschedule
export const rescheduleAppointmentController = async (req, res, next) => {
    try {
        const appointment = await rescheduleAppointment(
            req.params.id,
            req.body,
            req.user
        );

        res.status(200).json({
            success: true,
            message: 'Appointment rescheduled successfully',
            data: appointment
        });
    } catch (error) {
        next(error);
    }
};

// PATCH /api/appointments/:id/cancel
export const cancelAppointmentController = async (req, res, next) => {
    try {
        const appointment = await cancelAppointment(req.params.id, req.user);

        res.status(200).json({
            success: true,
            message: 'Appointment cancelled successfully',
            data: appointment
        });
    } catch (error) {
        next(error);
    }
};

// PATCH /api/appointments/:id/complete
export const completeAppointmentController = async (req, res, next) => {
    try {
        const appointment = await completeAppointment(req.params.id, req.user);

        res.status(200).json({
            success: true,
            message: 'Appointment completed successfully',
            data: appointment
        });
    } catch (error) {
        next(error);
    }
};
