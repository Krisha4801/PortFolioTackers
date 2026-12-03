import { Router } from 'express';
import { chatWithAdvisor } from '../controllers/aiController.js';

const router = Router();
router.post('/', chatWithAdvisor);
export default router;
