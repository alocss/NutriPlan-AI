import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';

export const authRoutes = Router();

authRoutes.post('/registrar', authController.registrar);
authRoutes.post('/login', authController.login);
authRoutes.get('/me', authenticate, authController.me);
