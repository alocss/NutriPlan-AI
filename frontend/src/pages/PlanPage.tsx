import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConsulta } from '../context/ConsultaContext';
import { dietaApi, exportarApi } from '../services/api';
import { RefeicaoPlano } from '../types';
import toast from 'react-hot-toast';

function MealTable({ refeicao }: { refeicao: RefeicaoPlano }) {
  return (
    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-neutral-50 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-700">
        <div>
          <span className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">{refeicao.nome}</span>
          <span className="ml-2 text-xs text-neutral-400">{refeicao.horario}</span>
        </div>
        <span className="text-sm font-bold text-green-700 dark:text-green-400">{refeicao.caloriasTotal} kcal</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-100 dark:border-neutral-800">
              <th className="text-left px-4 py-2 text-xs font-semibold text-neutral-500">Alimento</th>
              <th className="text-right px-3 py-2 text-xs font-semibold text-neutral-500">Qtd.</th>
              <th className="text-right px-3 py-2 text-xs font-semibold text-neutral-500">Kcal</th>
              <th className="text-right px-3 py-2 text-xs font-semibold text-neutral-500">Carb</th>
              <th className="text-right px-3 py-2 text-xs font-semibold text-neutral-500">Prot</th>
              <th className="text-right px-4 py-2 text-xs font-semibold text-neutral-500">Gord</th>
            </tr>
          </thead>
          <tbody>
            {refeicao.alimentos.map((a, i) => (
              <tr key={i} className="border-b border-neutral-50 dark:border-neutral-800/50 last:border-0 hover:bg-neutral-50/50 dark:hover:bg-neutral-800/20">
                <td className="px-4 py-2.5 text-neutral-800 dark:text-neutral-200">{a.nome}</td>
                <td className="px-3 py-2.5 text-right text-neutral-500 whitespace-nowrap">{a.quantidade}</td>
                <td className="px-3 py-2.5 text-right font-medium text-neutral-700 dark:text-neutral-300">{a.calorias}</td>
                <td className="px-3 py-2.5 text-right text-neutral-500">{a.carboidratos}g</td>
                <td className="px-3 py-2.5 text-right text-neutral-500">{a.proteinas}g</td>
                <td className="px-4 py-2.5 text-right text-neutral-500">{a.gorduras}g</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type Estado = 'idle' | 'loading' | 'success' | 'error';

export function PlanPage() {
  const { paciente, meta, alimentos, plano, planoId, setPlano, resetConsulta } = useConsulta();
  const navigate = useNavigate();
  const [estado, setEstado] = useState<Estado>(plano ? 'success' : 'idle');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (plano || estado !== 'idle') return;
    if (!paciente || !meta) {
      navigate('/paciente');
      return;
    }
    gerarPlano();
    // eslint-disable-next-line
  }, []);

  async function gerarPlano() {
    if (!paciente) return;
    setEstado('loading');
    try {
      const res = await dietaApi.gerar({ pacienteId: paciente.id!, metaId: meta!.id, alimentos });
      setPlano(res.data.plano, res.data.planoId);
      setEstado('success');
      toast.success('Plano gerado com sucesso!');
    } catch {
      setEstado('error');
      toast.error('Erro ao gerar plano. Tente novamente.');
    }
  }

  async function exportarPDF() {
    if (!planoId) return;
    setExporting(true);
    try {
      await exportarApi.pdf(planoId);
      toast.success('PDF gerado com sucesso!');
    } catch {
      toast.error('Erro ao exportar PDF.');
    } finally {
      setExporting(false);
    }
  }

  function novaConsulta() {
    resetConsulta();
    navigate('/paciente');
  }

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

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Plano Alimentar</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Paciente: <span className="font-medium text-neutral-700 dark:text-neutral-300">{paciente.nome}</span>
          </p>
        </div>
        {estado === 'success' && (
          <div className="flex gap-2">
            <button
              onClick={novaConsulta}
              className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              Nova consulta
            </button>
            <button
              onClick={exportarPDF}
              disabled={exporting || !planoId}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-medium rounded-xl transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7,10 12,15 17,10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              {exporting ? 'Exportando...' : 'Exportar PDF'}
            </button>
          </div>
        )}
      </div>

      {/* Loading state */}
      {estado === 'loading' && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-16 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
            <svg className="animate-spin w-8 h-8 text-green-600" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
          </div>
          <p className="text-neutral-700 dark:text-neutral-300 font-medium">Gerando plano com Claude AI...</p>
          <p className="text-sm text-neutral-500 mt-1">Isso pode levar alguns segundos</p>
        </div>
      )}

      {/* Error state */}
      {estado === 'error' && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-12 text-center">
          <p className="text-neutral-700 dark:text-neutral-300 font-medium mb-4">Não foi possível gerar o plano.</p>
          <button
            onClick={gerarPlano}
            className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-6 py-2.5 rounded-xl transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* Plan */}
      {estado === 'success' && plano && (
        <>
          {/* Macros summary */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Calorias', value: `${plano.caloriasTotal}`, unit: 'kcal' },
              { label: 'Carboidratos', value: `${Math.round(plano.caloriasTotal * plano.macros.carbPct / 100 / 4)}g`, unit: '' },
              { label: 'Proteínas', value: `${Math.round(plano.caloriasTotal * plano.macros.protPct / 100 / 4)}g`, unit: '' },
              { label: 'Gorduras', value: `${Math.round(plano.caloriasTotal * plano.macros.gordPct / 100 / 9)}g`, unit: '' },
            ].map(item => (
              <div key={item.label} className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 text-center">
                <p className="text-lg font-bold text-green-700 dark:text-green-400">{item.value}</p>
                <p className="text-xs text-neutral-500 mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>

          {/* Meals */}
          <div className="space-y-4">
            {plano.refeicoes.map((r, i) => (
              <MealTable key={i} refeicao={r} />
            ))}
          </div>

          {/* Observations */}
          {plano.observacoes && (
            <div className="mt-6 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-2xl p-5">
              <p className="text-sm font-semibold text-green-800 dark:text-green-300 mb-2">Observações do nutricionista</p>
              <p className="text-sm text-green-700 dark:text-green-400 leading-relaxed">{plano.observacoes}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
