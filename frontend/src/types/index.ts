// ── Enums ─────────────────────────────────────────────────────
export type Sexo = 'M' | 'F';
export type NivelAtividade = 'SEDENTARIO' | 'LEVE' | 'MODERADO' | 'ATIVO' | 'MUITO_ATIVO';
export type Objetivo = 'EMAGRECIMENTO' | 'HIPERTROFIA' | 'MANUTENCAO' | 'SAUDE_GERAL' | 'PERFORMANCE';
export type TipoAlimento = 'PREFERIDO' | 'RESTRITO';

// ── Auth ───────────────────────────────────────────────────────
export interface Nutricionista {
  id: string;
  nome: string;
  email: string;
  crn?: string;
}

export interface AuthState {
  nutricionista: Nutricionista | null;
  token: string | null;
  isAuthenticated: boolean;
}

// ── Paciente ───────────────────────────────────────────────────
export interface Paciente {
  id: string;
  nome: string;
  idade: number;
  sexo: Sexo;
  altura: number;
  peso: number;
  nivelAtividade: NivelAtividade;
  objetivo: Objetivo;
  condicoesMedicas?: string;
  consentimentoLgpd: boolean;
  criadoEm: string;
}

export interface PacienteForm {
  nome: string;
  idade: number;
  sexo: Sexo;
  altura: number;
  peso: number;
  nivelAtividade: NivelAtividade;
  objetivo: Objetivo;
  condicoesMedicas?: string;
  consentimentoLgpd: boolean;
}

export interface Indicadores {
  imc: number;
  tmb: number;
  get: number;
}

// ── Meta ───────────────────────────────────────────────────────
export interface MetaNutricional {
  id: string;
  pacienteId: string;
  caloriasTotal: number;
  carbPct: number;
  protPct: number;
  gordPct: number;
  distribuicaoPorRefeicao?: Record<string, number>;
}

export interface MetaForm {
  caloriasTotal: number;
  carbPct: number;
  protPct: number;
  gordPct: number;
  distribuicaoPorRefeicao?: Record<string, number>;
}

// ── Alimentos ──────────────────────────────────────────────────
export interface AlimentoItem {
  id?: string;
  nome: string;
  categoria: string;
  tipo: TipoAlimento;
  tacoId?: string;
}

export interface AlimentoTaco {
  id: string;
  nome: string;
  categoria: string;
  kcal: number;
  carboidratos: number;
  proteinas: number;
  gorduras: number;
  fibra: number;
}

// ── Plano ──────────────────────────────────────────────────────
export interface AlimentoPlano {
  nome: string;
  quantidade: string;
  calorias: number;
  carboidratos: string;
  proteinas: string;
  gorduras: string;
}

export interface RefeicaoPlano {
  nome: string;
  horario: string;
  caloriasTotal: number;
  alimentos: AlimentoPlano[];
}

export interface PlanoGerado {
  paciente: string;
  objetivo: string;
  caloriasTotal: number;
  macros: { carbPct: number; protPct: number; gordPct: number };
  refeicoes: RefeicaoPlano[];
  observacoes: string;
}

export interface PlanoAlimentar {
  id: string;
  pacienteId: string;
  metaId: string;
  status: string;
  respostaIA: PlanoGerado;
  caloriasTotal: number;
  criadoEm: string;
}

// ── Consulta (estado da sessão) ────────────────────────────────
export interface ConsultaState {
  paciente: Paciente | null;
  indicadores: Indicadores | null;
  meta: MetaNutricional | null;
  alimentos: AlimentoItem[];
  plano: PlanoGerado | null;
  planoId: string | null;
}
