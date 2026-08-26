import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useConsulta } from '../context/ConsultaContext';
import { metaApi } from '../services/api';
import toast from 'react-hot-toast';

const refeicoes = [
  { key: 'cafeDaManha', label: 'Café da manhã', hora: '07:00' },
  { key: 'lancheManha', label: 'Lanche da manhã', hora: '10:00' },
  { key: 'almoco', label: 'Almoço', hora: '12:30' },
  { key: 'lancheTarde', label: 'Lanche da tarde', hora: '15:30' },
  { key: 'jantar', label: 'Jantar', hora: '19:00' },
  { key: 'ceia', label: 'Ceia', hora: '21:30' },
];

const schema = z.object({
  caloriasTotal: z.coerce.number().min(500).max(8000),
  carbPct: z.coerce.number().min(0).max(100),
  protPct: z.coerce.number().min(0).max(100),
  gordPct: z.coerce.number().min(0).max(100),
  distribuicaoPorRefeicao: z.record(z.coerce.number()),
}).refine(d => Math.abs(d.carbPct + d.protPct + d.gordPct - 100) <= 1, {
  message: 'A soma dos macros deve ser 100%',
  path: ['carbPct'],
});

type FormData = z.infer<typeof schema>;

function MacroSlider({ name, label, value, onChange }: { name: string; label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
        <span className="text-xs font-bold text-green-700 dark:text-green-400">{value}%</span>
      </div>
      <input
        type="range" min={0} max={100} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full accent-green-600"
      />
    </div>
  );
}

export function GoalsPage() {
  const { paciente, indicadores, setMeta, meta } = useConsulta();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'macro' | 'refeicao'>('macro');

  const defaultDist = Object.fromEntries(
    refeicoes.map((r, i) => [r.key, [20, 10, 30, 10, 20, 10][i]])
  );

  const { register, handleSubmit, watch, setValue, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: meta ? {
      caloriasTotal: meta.caloriasTotal,
      carbPct: meta.carbPct,
      protPct: meta.protPct,
      gordPct: meta.gordPct,
      distribuicaoPorRefeicao: meta.distribuicaoPorRefeicao,
    } : {
      caloriasTotal: indicadores ? Math.round(indicadores.get) : 2000,
      carbPct: 50,
      protPct: 25,
      gordPct: 25,
      distribuicaoPorRefeicao: defaultDist,
    },
  });

  const calorias = watch('caloriasTotal');
  const carb = watch('carbPct');
  const prot = watch('protPct');
  const gord = watch('gordPct');
  const dist = watch('distribuicaoPorRefeicao') || defaultDist;

  const macroSum = (Number(carb) || 0) + (Number(prot) || 0) + (Number(gord) || 0);
  const totalRefeicaoKcal = refeicoes.reduce((acc, r) => acc + (Number(dist[r.key]) || 0) / 100 * calorias, 0);

  if (!paciente) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <p className="text-neutral-500 mb-4">Preencha os dados do paciente primeiro.</p>
        <button onClick={() => navigate('/paciente')} className="text-green-600 font-medium text-sm hover:underline">
          Ir para Paciente →
        </button>
      </div>
    );
  }

  async function onSubmit(data: FormData) {
    if (!paciente) return;
    setLoading(true);
    try {
      const res = await metaApi.criar({ ...data, pacienteId: paciente.id! });
      setMeta(res.data);
      toast.success('Metas salvas! Continue para selecionar os alimentos.');
      setTimeout(() => navigate('/alimentos'), 1200);
    } catch {
      toast.error('Erro ao salvar metas nutricionais.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Metas Nutricionais</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Paciente: <span className="font-medium text-neutral-700 dark:text-neutral-300">{paciente.nome}</span>
          {indicadores && (
            <span className="ml-2 text-neutral-400">· GET: {Math.round(indicadores.get)} kcal</span>
          )}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Calorias */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Total calórico diário (kcal)
          </label>
          <input
            {...register('caloriasTotal')}
            type="number"
            className="w-full px-3 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          {errors.caloriasTotal && <p className="mt-1 text-xs text-red-500">{errors.caloriasTotal.message}</p>}
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
          <div className="flex border-b border-neutral-200 dark:border-neutral-800">
            {(['macro', 'refeicao'] as const).map(tab => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab
                    ? 'text-green-600 border-b-2 border-green-600'
                    : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'
                }`}
              >
                {tab === 'macro' ? 'Macronutrientes' : 'Por Refeição'}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'macro' ? (
              <div className="space-y-5">
                {/* Macro summary */}
                <div className={`text-xs font-medium px-3 py-2 rounded-lg ${
                  Math.abs(macroSum - 100) <= 1
                    ? 'bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400'
                    : 'bg-red-50 dark:bg-red-950/30 text-red-600'
                }`}>
                  Soma: {macroSum}% {Math.abs(macroSum - 100) <= 1 ? '✓' : '— deve somar 100%'}
                </div>

                <Controller
                  name="carbPct" control={control}
                  render={({ field }) => (
                    <MacroSlider name="carb" label={`Carboidratos · ${Math.round(calorias * (Number(field.value) || 0) / 400)}g`} value={Number(field.value) || 0} onChange={field.onChange} />
                  )}
                />
                <Controller
                  name="protPct" control={control}
                  render={({ field }) => (
                    <MacroSlider name="prot" label={`Proteínas · ${Math.round(calorias * (Number(field.value) || 0) / 400)}g`} value={Number(field.value) || 0} onChange={field.onChange} />
                  )}
                />
                <Controller
                  name="gordPct" control={control}
                  render={({ field }) => (
                    <MacroSlider name="gord" label={`Gorduras · ${Math.round(calorias * (Number(field.value) || 0) / 900)}g`} value={Number(field.value) || 0} onChange={field.onChange} />
                  )}
                />
                {errors.carbPct && <p className="text-xs text-red-500">{errors.carbPct.message}</p>}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Total running */}
                <div className={`text-xs font-medium px-3 py-2 rounded-lg flex justify-between ${
                  Math.abs(totalRefeicaoKcal - calorias) <= 20
                    ? 'bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400'
                    : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400'
                }`}>
                  <span>Total distribuído</span>
                  <span className="font-bold">{Math.round(totalRefeicaoKcal)} / {calorias} kcal</span>
                </div>

                {refeicoes.map(r => {
                  const pct = Number(dist[r.key]) || 0;
                  const kcal = Math.round(pct / 100 * calorias);
                  return (
                    <div key={r.key}>
                      <div className="flex justify-between mb-1">
                        <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                          {r.label} <span className="text-neutral-400">{r.hora}</span>
                        </span>
                        <span className="text-xs font-bold text-green-700 dark:text-green-400">
                          {pct}% · {kcal} kcal
                        </span>
                      </div>
                      <Controller
                        name={`distribuicaoPorRefeicao.${r.key}`}
                        control={control}
                        render={({ field }) => (
                          <input
                            type="range" min={0} max={50} value={Number(field.value) || 0}
                            onChange={e => field.onChange(Number(e.target.value))}
                            className="w-full accent-green-600"
                          />
                        )}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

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
