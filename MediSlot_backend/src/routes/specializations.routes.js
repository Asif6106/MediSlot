
import express from 'express';

import {
    getAllSpecializationsController,
    getSpecializationByIdController,
    createSpecializationController,
    updateSpecializationController,
    deleteSpecializationController
} from '../controllers/specializations.controller.js';

const router = express.Router();

router.get('/', getAllSpecializationsController);

router.get('/:id', getSpecializationByIdController);

router.post('/', createSpecializationController);

router.put('/:id', updateSpecializationController);

router.delete('/:id', deleteSpecializationController);

export default router;
