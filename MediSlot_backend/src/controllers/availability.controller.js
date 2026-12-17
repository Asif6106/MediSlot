
import {
    getAllAvailability,
    getAvailableSlots,
    getAvailabilityById,
    createAvailability,
    updateAvailability,
    deleteAvailability
} from '../services/availability.services.js';

export const getAllAvailabilityController = async (req, res, next) => {
    try {
        const data = await getAllAvailability(req.query);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getAvailableSlotsController = async (req, res, next) => {
    try {
        const data = await getAvailableSlots(req.query);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getAvailabilityByIdController = async (req, res, next) => {
    try {
        const data = await getAvailabilityById(req.params.id);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const createAvailabilityController = async (req, res, next) => {
    try {
        const data = await createAvailability(req.body, req.user);

        res.status(201).json({
            success: true,
            message: 'Doctor availability created successfully',
            data
        });
    } catch (error) {
        next(error);
    }
};

export const updateAvailabilityController = async (req, res, next) => {
    try {
        const data = await updateAvailability(req.params.id, req.body, req.user);

        res.status(200).json({
            success: true,
            message: 'Doctor availability updated successfully',
            data
        });
    } catch (error) {
        next(error);
    }
};

export const deleteAvailabilityController = async (req, res, next) => {
    try {
        await deleteAvailability(req.params.id, req.user);

        res.status(200).json({
            success: true,
            message: 'Doctor availability deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
