import { Router } from 'express';
import {
  listServices,
  createService,
  updateService,
  deleteService,
  triggerHealthCheck,
  getServiceLogs,
} from '../controllers/serviceController.js';

const router = Router();

router.get('/', listServices);
router.post('/', createService);
router.patch('/:id', updateService);
router.delete('/:id', deleteService);
router.post('/:id/check', triggerHealthCheck);
router.get('/:id/logs', getServiceLogs);

export default router;
