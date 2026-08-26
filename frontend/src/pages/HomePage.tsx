import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useConsulta } from '../context/ConsultaContext';

const stats = [
  { value: 'Claude AI', label: 'Motor de IA' },
  { value: 'TACO', label: 'Base alimentar' },
  { value: '6 refeições', label: 'Por plano' },
  { value: 'PDF', label: 'Exportação' },
];

const steps = [
  { num: '01', title: 'Dados do Paciente', desc: 'Informe dados antropométricos, nível de atividade e objetivo do paciente.' },
  { num: '02', title: 'Metas Nutricionais', desc: 'Defina calorias, macronutrientes e distribuição por refeição.' },
  { num: '03', title: 'Seleção de Alimentos', desc: 'Escolha alimentos preferidos e restrições alimentares do paciente.' },
  { num: '04', title: 'Plano Gerado', desc: 'A IA gera um plano personalizado. Exporte em PDF com um clique.' },
];

export function HomePage() {
  const navigate = useNavigate();
  const { resetConsulta } = useConsulta();

  function iniciarConsulta() {
    resetConsulta();
    navigate('/paciente');
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Hero */}
      <div className="rounded-2xl bg-gradient-to-br from-green-900 to-green-700 p-8 lg:p-12 text-white mb-6">
        <span className="inline-block text-xs font-bold tracking-widest uppercase text-green-300 bg-green-800/50 px-3 py-1 rounded-full mb-4">
          Powered by Claude AI
        </span>
        <h1 className="font-display text-3xl lg:text-4xl font-medium leading-tight mb-3">
          Planos nutricionais<br />gerados por IA
        </h1>
        <p className="text-green-100 text-sm lg:text-base mb-8 max-w-lg leading-relaxed">
          Crie planos alimentares personalizados em segundos. Informe os dados do paciente, defina metas e deixe a inteligência artificial fazer o trabalho.
        </p>
        <button
          onClick={iniciarConsulta}
          className="inline-flex items-center gap-2 bg-white text-green-900 font-semibold text-sm px-6 py-3 rounded-xl hover:bg-green-50 transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12l7 7 7-7"/>
          </svg>
          Iniciar consulta
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 text-center">
            <div className="font-display text-lg font-semibold text-green-700 dark:text-green-400">{s.value}</div>
            <div className="text-xs text-neutral-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Steps */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 lg:p-8 mb-6">
        <h2 className="text-sm font-bold tracking-widest uppercase text-neutral-400 mb-6">Como funciona</h2>
        <div className="space-y-5">
          {steps.map((step, i) => (
            <div key={step.num} className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 flex items-center justify-center text-xs font-bold">
                {step.num}
              </div>
              <div className="flex-1 pb-5 border-b border-neutral-100 dark:border-neutral-800 last:border-0 last:pb-0">
                <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">{step.title}</p>
                <p className="text-sm text-neutral-500 mt-0.5 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="flex items-center justify-between bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 rounded-2xl px-6 py-5">
        <div>
          <p className="text-sm font-semibold text-green-900 dark:text-green-300">Pronto para começar?</p>
          <p className="text-xs text-green-700 dark:text-green-500 mt-0.5">Seu próximo plano está a 4 passos de distância.</p>
        </div>
        <button
          onClick={iniciarConsulta}
          className="flex-shrink-0 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors"
        >
          Começar
        </button>
      </div>
    </div>
  );
}
