import { AuthService } from '../services/auth.service';

// Mock do Prisma
jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    nutricionista: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

import prisma from '../utils/prisma';

describe('AuthService', () => {
  const authService = new AuthService();

  beforeEach(() => jest.clearAllMocks());

  describe('registrar', () => {
    it('deve lançar erro se e-mail já existe', async () => {
      (prisma.nutricionista.findUnique as jest.Mock).mockResolvedValue({ id: '1' });

      await expect(
        authService.registrar({
          nome: 'Teste',
          email: 'teste@email.com',
          senha: '12345678',
        }),
      ).rejects.toThrow('E-mail já cadastrado');
    });

    it('deve criar nutricionista com sucesso', async () => {
      (prisma.nutricionista.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.nutricionista.create as jest.Mock).mockResolvedValue({
        id: 'cuid1',
        nome: 'Dr. João',
        email: 'joao@nutriplan.com',
        crn: null,
        criadoEm: new Date(),
      });

      const result = await authService.registrar({
        nome: 'Dr. João',
        email: 'joao@nutriplan.com',
        senha: 'senha1234',
      });

      expect(result.token).toBeDefined();
      expect(result.nutricionista.email).toBe('joao@nutriplan.com');
    });
  });
});
