import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { registrarSchema, loginSchema } from '../validators/auth.validator';

const authService = new AuthService();

export const authController = {
  async registrar(req: Request, res: Response) {
    const data = registrarSchema.parse(req.body);
    const result = await authService.registrar(data);
    res.status(201).json(result);
  },

  async login(req: Request, res: Response) {
    const data = loginSchema.parse(req.body);
    const result = await authService.login(data);
    res.json(result);
  },

  async me(req: Request, res: Response) {
    res.json({ nutricionista: req.nutricionista });
  },
};
