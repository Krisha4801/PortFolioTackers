import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { createAsset, deleteAsset, listAssets, patchAsset, updateAsset } from '../controllers/portfolioController.js';
const router = Router();
router.use(authenticate);
router.route('/assets').get(listAssets).post(createAsset);
router.route('/assets/:assetId').put(updateAsset).patch(patchAsset).delete(deleteAsset);
export default router;
