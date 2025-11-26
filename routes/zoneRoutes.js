import express from 'express';
import { listZones } from '../controller/zoneController.js';

const router = express.Router();

router.get('/', listZones);

export default router;
