
import express from 'express';

import {
    getAllDoctorsController,
    getDoctorByIdController,
    createDoctorController,
    updateDoctorController,
    deleteDoctorController
} from '../controllers/doctors.controller.js';

const router = express.Router();

router.get('/', getAllDoctorsController);

router.get('/:id', getDoctorByIdController);

router.post('/', createDoctorController);

router.put('/:id', updateDoctorController);

router.delete('/:id', deleteDoctorController);

export default router;
