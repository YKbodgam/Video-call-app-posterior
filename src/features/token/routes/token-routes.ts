import { Router } from 'express';
import { generateToken } from '../controller/token-controller.js';
import { asyncHandler } from '../../../core/middleware/error-handler.js';

const router = Router();

router.post('/token', asyncHandler(generateToken));

export default router;
