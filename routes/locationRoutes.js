import express from 'express';
import { addLocation } from '../controller/locationController.js';

const router = express.Router();

router.post('/', addLocation);

export default router;
