import Anthropic from '@anthropic-ai/sdk';
import { logger } from '../utils/logger';

// Estrutura de um alimento no plano
export interface AlimentoPlano {
  nome: string;
  quantidade: string;   // ex: "180g"
  calorias: number;
  carboidratos: string; // ex: "40g"
  proteinas: string;    // ex: "30g"
  gorduras: string;     // ex: "8g"
}

// Estrutura de uma refeição
export interface RefeicaoPlano {
  nome: string;         // "Café da Manhã"
  horario: string;      // "07:00"
  caloriasTotal: number;
  alimentos: AlimentoPlano[];
}

// Plano completo retornado pelo Claude
export interface PlanoGerado {
  paciente: string;
  objetivo: string;
  caloriasTotal: number;
  macros: { carbPct: number; protPct: number; gordPct: number };
  refeicoes: RefeicaoPlano[];
  observacoes: string;
}

export class ClaudeService {
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async gerarPlanoDieta(params: {
    paciente: {
      nome: string;
      idade: number;
      sexo: string;
      altura: number;
      peso: number;
      nivelAtividade: string;
      objetivo: string;
      condicoesMedicas?: string | null;
    };
    meta: {
      caloriasTotal: number;
      carbPct: number;
      protPct: number;
      gordPct: number;
    };
    /**
     * Distribuição por refeição resolvida pelo frontend.
     * Cada item já traz kcal + macros calculados.
     * macroMode === 'auto'   → macros inferidos dos % globais (sem entrada manual)
     * macroMode === 'manual' → macros definidos explicitamente pelo nutricionista
     */
    distribuicaoRefeicoes?: Array<{
      name: string;
      time: string;
      kcal: number;
      carb: number;
      prot: number;
      fat: number;
      macroMode: 'auto' | 'manual';
    }>;
    alimentosPreferidos: Array<{
      nome: string;
      kcal?: number;
      carboidratos?: number;
      proteinas?: number;
      gorduras?: number;
      fibra?: number;
    }>;
    alimentosRestritos: string[];
    preferencias?: string;
    restricoes?: string;
  }): Promise<{ plano: PlanoGerado; promptEnviado: string }> {

    const objetivoMap: Record<string, string> = {
      EMAGRECIMENTO: 'Emagrecimento',
      HIPERTROFIA: 'Hipertrofia muscular',
      MANUTENCAO: 'Manutenção de peso',
      SAUDE_GERAL: 'Saúde geral',
      PERFORMANCE: 'Performance esportiva',
    };

    const atividadeMap: Record<string, string> = {
      SEDENTARIO: 'Sedentário',
      LEVE: 'Levemente ativo (1–3x/sem)',
      MODERADO: 'Moderadamente ativo (3–5x/sem)',
      ATIVO: 'Muito ativo (6–7x/sem)',
      MUITO_ATIVO: 'Extremamente ativo (2x/dia)',
    };

    // ── Monta bloco de refeições para o prompt ─────────────────
    let distribStr = '';
    if (params.distribuicaoRefeicoes && params.distribuicaoRefeicoes.length > 0) {
      const linhas = params.distribuicaoRefeicoes.map(r => {
        const modoLabel = r.macroMode === 'manual'
          ? '(macros definidos pelo nutricionista — respeite rigorosamente)'
          : '(macros calculados automaticamente pelos % globais — use como referência)';
        return `  - ${r.name} ${r.time}: ${r.kcal} kcal | Carb: ${r.carb}g | Prot: ${r.prot}g | Gord: ${r.fat}g ${modoLabel}`;
      });
      distribStr = `\n\n## Distribuição por Refeição\n${linhas.join('\n')}`;
    }

    const refeicoesList = params.distribuicaoRefeicoes && params.distribuicaoRefeicoes.length > 0
      ? params.distribuicaoRefeicoes.map(r => `${r.name} (${r.time})`).join(', ')
      : 'Café da Manhã (07:00), Lanche Manhã (10:00), Almoço (12:30), Lanche Tarde (15:30), Jantar (19:00), Ceia (21:30)';

    const nRefeicoes = params.distribuicaoRefeicoes?.length ?? 6;

    const prompt = `Você é um sistema especialista em nutrição esportiva e clínica.
Gere um plano alimentar diário completo e detalhado com base nos dados abaixo.

## Dados do Paciente
- Nome: ${params.paciente.nome}
- Idade: ${params.paciente.idade} anos
- Sexo: ${params.paciente.sexo === 'M' ? 'Masculino' : 'Feminino'}
- Altura: ${params.paciente.altura} cm
- Peso: ${params.paciente.peso} kg
- Nível de atividade: ${atividadeMap[params.paciente.nivelAtividade] || params.paciente.nivelAtividade}
- Objetivo: ${objetivoMap[params.paciente.objetivo] || params.paciente.objetivo}
${params.paciente.condicoesMedicas ? `- Condições médicas: ${params.paciente.condicoesMedicas}` : ''}

## Metas Nutricionais Globais
- Calorias totais: ${params.meta.caloriasTotal} kcal/dia
- Carboidratos: ${params.meta.carbPct}% (${Math.round(params.meta.caloriasTotal * params.meta.carbPct / 100 / 4)}g)
- Proteínas: ${params.meta.protPct}% (${Math.round(params.meta.caloriasTotal * params.meta.protPct / 100 / 4)}g)
- Gorduras: ${params.meta.gordPct}% (${Math.round(params.meta.caloriasTotal * params.meta.gordPct / 100 / 9)}g)${distribStr}

## Alimentos Preferidos
${params.alimentosPreferidos.length > 0
  ? params.alimentosPreferidos.map(a => {
      const temNutrientes = a.kcal !== undefined;
      return temNutrientes
        ? `- ${a.nome} (valores reais por 100g — Tabela TACO: ${a.kcal} kcal | Carb: ${a.carboidratos}g | Prot: ${a.proteinas}g | Gord: ${a.gorduras}g${a.fibra !== undefined ? ` | Fibra: ${a.fibra}g` : ''})`
        : `- ${a.nome}`;
    }).join('\n')
  : 'Sem preferências específicas'}

## Alimentos Restritos / Proibidos
${params.alimentosRestritos.length > 0 ? params.alimentosRestritos.join(', ') : 'Sem restrições específicas'}

${params.preferencias ? `## Preferências adicionais\n${params.preferencias}` : ''}
${params.restricoes ? `## Restrições adicionais\n${params.restricoes}` : ''}

## Instruções
1. Crie exatamente ${nRefeicoes} refeições nesta ordem: ${refeicoesList}.
2. Para cada refeição, respeite as calorias e macros indicados na "Distribuição por Refeição".
   - Macros marcados como "definidos pelo nutricionista" devem ser seguidos rigorosamente.
   - Macros marcados como "calculados automaticamente" servem de referência — distribua os alimentos de forma coerente com esses valores.
   - Se não houver distribuição informada, distribua as calorias proporcionalmente entre as refeições de forma equilibrada.
3. Cada alimento deve ter quantidade exata em gramas ou medidas caseiras.
4. Calcule as calorias e macros de cada alimento individualmente. Para os alimentos que trazem "valores reais por 100g — Tabela TACO", use ESSES valores (ajustados proporcionalmente à quantidade escolhida) em vez de estimar — eles são a fonte de verdade nutricional.
5. O total de calorias do plano deve ser próximo de ${params.meta.caloriasTotal} kcal (tolerância ±5%).
6. Respeite RIGOROSAMENTE os alimentos restritos — nunca os inclua.
7. Priorize os alimentos preferidos sempre que possível.
8. Responda APENAS com JSON válido, sem texto adicional, seguindo EXATAMENTE este schema:

{
  "paciente": "string",
  "objetivo": "string",
  "caloriasTotal": number,
  "macros": { "carbPct": number, "protPct": number, "gordPct": number },
  "refeicoes": [
    {
      "nome": "string",
      "horario": "string",
      "caloriasTotal": number,
      "alimentos": [
        {
          "nome": "string",
          "quantidade": "string",
          "calorias": number,
          "carboidratos": "string",
          "proteinas": "string",
          "gorduras": "string"
        }
      ]
    }
  ],
  "observacoes": "string"
}`;

    logger.info(`[Claude] Gerando plano para paciente: ${params.paciente.nome}`);

    const response = await this.client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const conteudo = response.content[0];
    if (conteudo.type !== 'text') {
      throw new Error('Resposta do Claude não contém texto');
    }

    // Extrai JSON da resposta (remove possíveis blocos de código)
    const jsonStr = conteudo.text
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    let plano: PlanoGerado;
    try {
      plano = JSON.parse(jsonStr);
    } catch {
      logger.error(`[Claude] JSON inválido recebido: ${jsonStr.substring(0, 200)}`);
      throw new Error('Resposta da IA não é um JSON válido');
    }

    // Validação básica
    if (!plano.refeicoes || !Array.isArray(plano.refeicoes)) {
      throw new Error('Plano gerado não contém refeições');
    }

    logger.info(`[Claude] Plano gerado: ${plano.caloriasTotal} kcal, ${plano.refeicoes.length} refeições`);

    return { plano, promptEnviado: prompt };
  }
}
