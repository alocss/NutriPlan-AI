import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useConsulta } from '../context/ConsultaContext';
import { pacienteApi } from '../services/api';
import { Indicadores } from '../types';
import toast from 'react-hot-toast';

const schema = z.object({
  nome: z.string().min(2, 'Nome obrigatório'),
  idade: z.coerce.number().min(1).max(120),
  sexo: z.enum(['M', 'F']),
  altura: z.coerce.number().min(50).max(250),
  peso: z.coerce.number().min(10).max(500),
  nivelAtividade: z.enum(['SEDENTARIO', 'LEVE', 'MODERADO', 'ATIVO', 'MUITO_ATIVO']),
  objetivo: z.enum(['EMAGRECIMENTO', 'HIPERTROFIA', 'MANUTENCAO', 'SAUDE_GERAL', 'PERFORMANCE']),
  condicoesMedicas: z.string().optional(),
  consentimentoLgpd: z.boolean().refine((v) => v === true, {
    message: 'É necessário confirmar a autorização do paciente para continuar.',
  }),
});

type FormData = z.infer<typeof schema>;

const nivelOptions = [
  { value: 'SEDENTARIO', label: 'Sedentário' },
  { value: 'LEVE', label: 'Levemente ativo (1–3x/sem)' },
  { value: 'MODERADO', label: 'Moderadamente ativo (3–5x/sem)' },
  { value: 'ATIVO', label: 'Muito ativo (6–7x/sem)' },
  { value: 'MUITO_ATIVO', label: 'Extremamente ativo (2x/dia)' },
];

const objetivoOptions = [
  { value: 'EMAGRECIMENTO', label: 'Emagrecimento' },
  { value: 'HIPERTROFIA', label: 'Hipertrofia muscular' },
  { value: 'MANUTENCAO', label: 'Manutenção de peso' },
  { value: 'SAUDE_GERAL', label: 'Saúde geral' },
  { value: 'PERFORMANCE', label: 'Performance esportiva' },
];

export function PatientPage() {
  const { setPaciente, paciente } = useConsulta();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [indicadores, setIndicadores] = useState<Indicadores | null>(null);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: paciente ? {
      nome: paciente.nome,
      idade: paciente.idade,
      sexo: paciente.sexo,
      altura: paciente.altura,
      peso: paciente.peso,
      nivelAtividade: paciente.nivelAtividade,
      objetivo: paciente.objetivo,
      condicoesMedicas: paciente.condicoesMedicas || '',
      consentimentoLgpd: paciente.consentimentoLgpd,
    } : {},
  });

  const altura = watch('altura');
  const peso = watch('peso');

  async function onSubmit(data: FormData) {
    setLoading(true);
    try {
      const res = await pacienteApi.criar(data);
      const ind: Indicadores = res.data.indicadores;
      setPaciente(res.data.paciente, ind);
      setIndicadores(ind);
      toast.success('Dados salvos! Prossiga para as metas nutricionais.');
      setTimeout(() => navigate('/metas'), 1200);
    } catch {
      toast.error('Erro ao salvar dados do paciente.');
    } finally {
      setLoading(false);
    }
  }

  const inputCls = "w-full px-3 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors";
  const labelCls = "block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1";
  const errorCls = "mt-1 text-xs text-red-500";

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Dados do Paciente</h1>
        <p className="text-sm text-neutral-500 mt-1">Preencha as informações antropométricas e clínicas.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Dados pessoais */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
          <h2 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-4">Dados pessoais</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelCls}>Nome completo</label>
              <input {...register('nome')} className={inputCls} placeholder="Nome do paciente" />
              {errors.nome && <p className={errorCls}>{errors.nome.message}</p>}
            </div>

            <div>
              <label className={labelCls}>Idade (anos)</label>
              <input {...register('idade')} type="number" className={inputCls} placeholder="25" />
              {errors.idade && <p className={errorCls}>{errors.idade.message}</p>}
            </div>

            <div>
              <label className={labelCls}>Sexo</label>
              <select {...register('sexo')} className={inputCls}>
                <option value="">Selecione</option>
                <option value="M">Masculino</option>
                <option value="F">Feminino</option>
              </select>
              {errors.sexo && <p className={errorCls}>{errors.sexo.message}</p>}
            </div>

            <div>
              <label className={labelCls}>Altura (cm)</label>
              <input {...register('altura')} type="number" className={inputCls} placeholder="170" />
              {errors.altura && <p className={errorCls}>{errors.altura.message}</p>}
            </div>

            <div>
              <label className={labelCls}>Peso (kg)</label>
              <input {...register('peso')} type="number" step="0.1" className={inputCls} placeholder="70" />
              {errors.peso && <p className={errorCls}>{errors.peso.message}</p>}
            </div>

            {/* IMC preview */}
            {altura && peso && (
              <div className="sm:col-span-2 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 rounded-xl p-3">
                <p className="text-xs text-green-700 dark:text-green-400">
                  IMC estimado: <span className="font-bold">{(Number(peso) / Math.pow(Number(altura) / 100, 2)).toFixed(1)}</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Atividade e objetivo */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
          <h2 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-4">Estilo de vida</h2>
          <div className="space-y-4">
            <div>
              <label className={labelCls}>Nível de atividade física</label>
              <select {...register('nivelAtividade')} className={inputCls}>
                <option value="">Selecione</option>
                {nivelOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              {errors.nivelAtividade && <p className={errorCls}>{errors.nivelAtividade.message}</p>}
            </div>

            <div>
              <label className={labelCls}>Objetivo</label>
              <div className="grid grid-cols-2 gap-2">
                {objetivoOptions.map(o => (
                  <label key={o.value} className="flex items-center gap-2 p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 cursor-pointer has-[:checked]:border-green-500 has-[:checked]:bg-green-50 dark:has-[:checked]:bg-green-950/30 transition-colors">
                    <input {...register('objetivo')} type="radio" value={o.value} className="accent-green-600" />
                    <span className="text-sm text-neutral-700 dark:text-neutral-300">{o.label}</span>
                  </label>
                ))}
              </div>
              {errors.objetivo && <p className={errorCls}>{errors.objetivo.message}</p>}
            </div>

            <div>
              <label className={labelCls}>Condições médicas / restrições (opcional)</label>
              <textarea
                {...register('condicoesMedicas')}
                rows={3}
                className={inputCls}
                placeholder="Ex: diabetes tipo 2, hipertensão, intolerância à lactose..."
              />
            </div>
          </div>
        </div>

        {/* Consentimento LGPD */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              {...register('consentimentoLgpd')}
              type="checkbox"
              className="mt-0.5 accent-green-600"
            />
            <span className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
              Confirmo que possuo autorização do paciente para tratar estes dados de saúde
              nesta plataforma, conforme a Lei Geral de Proteção de Dados (LGPD).
            </span>
          </label>
          {errors.consentimentoLgpd && <p className={errorCls}>{errors.consentimentoLgpd.message}</p>}
        </div>

        {/* Indicadores retornados */}
        {indicadores && (
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-4">Indicadores calculados</h2>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'IMC', value: indicadores.imc.toFixed(1), unit: 'kg/m²' },
                { label: 'TMB', value: Math.round(indicadores.tmb).toString(), unit: 'kcal/dia' },
                { label: 'GET', value: Math.round(indicadores.get).toString(), unit: 'kcal/dia' },
              ].map(ind => (
                <div key={ind.label} className="text-center p-3 bg-neutral-50 dark:bg-neutral-800 rounded-xl">
                  <p className="text-lg font-bold text-green-700 dark:text-green-400">{ind.value}</p>
                  <p className="text-xs text-neutral-500">{ind.label}</p>
                  <p className="text-[10px] text-neutral-400">{ind.unit}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-medium text-sm px-6 py-2.5 rounded-xl transition-colors"
          >
            {loading ? 'Salvando...' : 'Salvar e continuar →'}
          </button>
        </div>
      </form>
    </div>
  );
}
