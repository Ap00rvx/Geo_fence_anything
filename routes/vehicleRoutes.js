import express from 'express';
import { getVehicleZone } from '../controller/vehicleController.js';

const router = express.Router();

router.get('/:id/zone', getVehicleZone);

export default router;
