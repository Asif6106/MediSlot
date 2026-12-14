
import {
    getAllDoctors,
    getDoctorById,
    createDoctor,
    updateDoctor,
    deleteDoctor
} from '../services/doctors.services.js';

// GET /api/doctors
export const getAllDoctorsController = async (req, res, next) => {
    try {
        const doctors = await getAllDoctors();

        res.status(200).json({
            success: true,
            data: doctors
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/doctors/:id
export const getDoctorByIdController = async (req, res, next) => {
    try {
        const doctor = await getDoctorById(req.params.id);

        res.status(200).json({
            success: true,
            data: doctor
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/doctors
export const createDoctorController = async (req, res, next) => {
    try {
        const doctor = await createDoctor(req.body);

        res.status(201).json({
            success: true,
            message: 'Doctor created successfully',
            data: doctor
        });
    } catch (error) {
        next(error);
    }
};

// PUT /api/doctors/:id
export const updateDoctorController = async (req, res, next) => {
    try {
        const doctor = await updateDoctor(
            req.params.id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: 'Doctor updated successfully',
            data: doctor
        });
    } catch (error) {
        next(error);
    }
};

// DELETE /api/doctors/:id
export const deleteDoctorController = async (req, res, next) => {
    try {
        await deleteDoctor(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Doctor deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
