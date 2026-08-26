import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';
import { AppError } from '../middleware/errorHandler';
import { LoginDto, RegistrarDto } from '../validators/auth.validator';

export class AuthService {
  async registrar(data: RegistrarDto) {
    const existe = await prisma.nutricionista.findUnique({
      where: { email: data.email },
    });
    if (existe) {
      throw new AppError('E-mail já cadastrado', 409, 'EMAIL_DUPLICADO');
    }

    const senhaHash = await bcrypt.hash(data.senha, 12);
    const nutricionista = await prisma.nutricionista.create({
      data: {
        nome: data.nome,
        email: data.email,
        senha: senhaHash,
        crn: data.crn,
      },
      select: { id: true, nome: true, email: true, crn: true, criadoEm: true },
    });

    const token = this.gerarToken({ id: nutricionista.id, email: nutricionista.email, nome: nutricionista.nome });
    return { nutricionista, token };
  }

  async login(data: LoginDto) {
    const nutricionista = await prisma.nutricionista.findUnique({
      where: { email: data.email },
    });

    if (!nutricionista || !nutricionista.ativo) {
      throw new AppError('Credenciais inválidas', 401, 'CREDENCIAIS_INVALIDAS');
    }

    const senhaValida = await bcrypt.compare(data.senha, nutricionista.senha);
    if (!senhaValida) {
      throw new AppError('Credenciais inválidas', 401, 'CREDENCIAIS_INVALIDAS');
    }

    const token = this.gerarToken({
      id: nutricionista.id,
      email: nutricionista.email,
      nome: nutricionista.nome,
    });

    return {
      nutricionista: {
        id: nutricionista.id,
        nome: nutricionista.nome,
        email: nutricionista.email,
        crn: nutricionista.crn,
      },
      token,
    };
  }

  private gerarToken(payload: { id: string; email: string; nome: string }): string {
    return jwt.sign(payload, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    } as jwt.SignOptions);
  }
}
