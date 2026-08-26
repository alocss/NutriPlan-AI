import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler';

export interface JwtPayload {
  id: string;
  email: string;
  nome: string;
}

// Augmenta o tipo Request do Express
declare global {
  namespace Express {
    interface Request {
      nutricionista?: JwtPayload;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Token de autenticação não fornecido', 401, 'UNAUTHORIZED');
  }

  const token = authHeader.split(' ')[1];

  try {
    const secret = process.env.JWT_SECRET!;
    const payload = jwt.verify(token, secret) as JwtPayload;
    req.nutricionista = payload;
    next();
  } catch {
    throw new AppError('Token inválido ou expirado', 401, 'TOKEN_INVALID');
  }
}
