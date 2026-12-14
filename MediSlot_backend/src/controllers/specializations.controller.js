
import {
    getAllSpecializations,
    getSpecializationById,
    createSpecialization,
    updateSpecialization,
    deleteSpecialization
} from '../services/specializations.services.js';

// GET /api/specializations
export const getAllSpecializationsController = async (req, res, next) => {
    try {
        const specializations = await getAllSpecializations();

        res.status(200).json({
            success: true,
            data: specializations
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/specializations/:id
export const getSpecializationByIdController = async (req, res, next) => {
    try {
        const specialization = await getSpecializationById(req.params.id);

        res.status(200).json({
            success: true,
            data: specialization
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/specializations
export const createSpecializationController = async (req, res, next) => {
    try {
        const specialization = await createSpecialization(req.body);

        res.status(201).json({
            success: true,
            message: 'Specialization created successfully',
            data: specialization
        });
    } catch (error) {
        next(error);
    }
};

// PUT /api/specializations/:id
export const updateSpecializationController = async (req, res, next) => {
    try {
        const specialization = await updateSpecialization(
            req.params.id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: 'Specialization updated successfully',
            data: specialization
        });
    } catch (error) {
        next(error);
    }
};

// DELETE /api/specializations/:id
export const deleteSpecializationController = async (req, res, next) => {
    try {
        await deleteSpecialization(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Specialization deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
