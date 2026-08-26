import { PacienteService } from '../services/paciente.service';

describe('PacienteService — calcularIndicadores', () => {
  const service = new PacienteService();

  it('calcula IMC corretamente', () => {
    const r = service.calcularIndicadores(170, 70, 30, 'M', 'MODERADO');
    expect(r.imc).toBeCloseTo(24.2, 0);
  });

  it('calcula TMB masculino pelo Harris-Benedict', () => {
    const r = service.calcularIndicadores(175, 80, 25, 'M', 'SEDENTARIO');
    // TMB = 88.36 + (13.4 * 80) + (4.8 * 175) - (5.7 * 25) = 1857.86
    expect(r.tmb).toBeCloseTo(1858, 0);
    expect(r.get).toBeCloseTo(Math.round(1857.86 * 1.2), 0);
  });

  it('calcula TMB feminino pelo Harris-Benedict', () => {
    const r = service.calcularIndicadores(165, 60, 28, 'F', 'LEVE');
    // TMB = 447.6 + (9.2 * 60) + (3.1 * 165) - (4.3 * 28) = 1390.7
    expect(r.tmb).toBeCloseTo(1391, 0);
    expect(r.get).toBeCloseTo(Math.round(1390.7 * 1.375), 0);
  });
});
