
import {
    getAllPatients,
    getPatientById,
    createPatient,
    updatePatient,
    deletePatient
} from '../services/patients.services.js';


// 1. Get all patients.
export const getAllPatientsController = async (req, res, next) => {
    try {
        const patients = await getAllPatients(req.user);

        res.status(200).json({
            success: true,
            data: patients
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get patient by ID.
export const getPatientByIdController = async (req, res, next) => {
    try {
        const patientId = Number(req.params.id);

        if (!Number.isInteger(patientId) || patientId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid patient ID.'
            });
        }

        const patient = await getPatientById(patientId, req.user);

        if (!patient) {
            return res.status(404).json({
                success: false,
                message: 'Patient not found.'
            });
        }

        res.status(200).json({
            success: true,
            data: patient
        });

    } catch (error) {
        next(error);
    }
};


// 3. Create patient.
export const createPatientController = async (req, res, next) => {
    try {
        const patient = await createPatient(req.body, req.user);

        res.status(201).json({
            success: true,
            message: 'Patient created successfully.',
            data: patient
        });

    } catch (error) {
        next(error);
    }
};


// 4. Update patient.
export const updatePatientController = async (req, res, next) => {
    try {
        const patientId = Number(req.params.id);

        if (!Number.isInteger(patientId) || patientId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid patient ID.'
            });
        }

        const patient = await updatePatient(
            patientId,
            req.body,
            req.user
        );

        res.status(200).json({
            success: true,
            message: 'Patient updated successfully.',
            data: patient
        });

    } catch (error) {
        next(error);
    }
};


// 5. Delete patient.
export const deletePatientController = async (req, res, next) => {
    try {
        const patientId = Number(req.params.id);

        if (!Number.isInteger(patientId) || patientId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid patient ID.'
            });
        }

        const result = await deletePatient(patientId, req.user);

        res.status(200).json({
            success: true,
            message: 'Patient deleted successfully.',
            data: result
        });

    } catch (error) {
        next(error);
    }
};
