import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConsulta } from '../context/ConsultaContext';
import { alimentoTacoApi } from '../services/api';
import { AlimentoItem, AlimentoTaco } from '../types';
import toast from 'react-hot-toast';

const RESTRICOES: AlimentoItem[] = [
  { nome: 'Glúten', categoria: 'Restrição', tipo: 'RESTRITO' },
  { nome: 'Lactose', categoria: 'Restrição', tipo: 'RESTRITO' },
  { nome: 'Frutos do mar', categoria: 'Proteínas', tipo: 'RESTRITO' },
  { nome: 'Amendoim', categoria: 'Gorduras', tipo: 'RESTRITO' },
  { nome: 'Soja', categoria: 'Proteínas', tipo: 'RESTRITO' },
  { nome: 'Ovos', categoria: 'Proteínas', tipo: 'RESTRITO' },
  { nome: 'Carne vermelha', categoria: 'Proteínas', tipo: 'RESTRITO' },
  { nome: 'Açúcar', categoria: 'Carboidratos', tipo: 'RESTRITO' },
];

export function FoodsPage() {
  const { paciente, alimentos, setAlimentos } = useConsulta();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [activeTab, setActiveTab] = useState<'preferidos' | 'restritos'>('preferidos');
  const [alimentosTaco, setAlimentosTaco] = useState<AlimentoTaco[]>([]);

  useEffect(() => {
    alimentoTacoApi.buscar()
      .then(res => setAlimentosTaco(res.data))
      .catch(() => toast.error('Erro ao carregar alimentos da Tabela TACO.'));
  }, []);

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

  const preferidos = alimentos.filter(a => a.tipo === 'PREFERIDO');
  const restritos = alimentos.filter(a => a.tipo === 'RESTRITO');

  function toggle(item: AlimentoItem) {
    const exists = alimentos.find(a => a.nome === item.nome && a.tipo === item.tipo);
    if (exists) {
      setAlimentos(alimentos.filter(a => !(a.nome === item.nome && a.tipo === item.tipo)));
    } else {
      setAlimentos([...alimentos, item]);
    }
  }

  function addCustom(tipo: 'PREFERIDO' | 'RESTRITO') {
    const nome = customInput.trim();
    if (!nome) return;
    if (alimentos.find(a => a.nome === nome)) {
      toast.error('Alimento já adicionado');
      return;
    }
    setAlimentos([...alimentos, { nome, categoria: 'Personalizado', tipo }]);
    setCustomInput('');
  }

  function continuar() {
    if (!paciente) return;
    if (alimentos.length === 0) {
      toast.error('Adicione pelo menos um alimento preferido ou restrição.');
      return;
    }
    navigate('/plano');
  }

  const sugestoesPreferidos: AlimentoItem[] = alimentosTaco.map(t => ({
    nome: t.nome,
    categoria: t.categoria,
    tipo: 'PREFERIDO',
    tacoId: t.id,
  }));
  const sugestoes = activeTab === 'preferidos' ? sugestoesPreferidos : RESTRICOES;
  const filtrados = sugestoes.filter(s =>
    s.nome.toLowerCase().includes(search.toLowerCase()) ||
    s.categoria.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Seleção de Alimentos</h1>
        <p className="text-sm text-neutral-500 mt-1">Paciente: <span className="font-medium text-neutral-700 dark:text-neutral-300">{paciente.nome}</span></p>
      </div>

      {/* Resumo */}
      <div className="flex gap-3 mb-4">
        <div className="flex-1 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 rounded-xl p-3 text-center">
          <p className="text-lg font-bold text-green-700 dark:text-green-400">{preferidos.length}</p>
          <p className="text-xs text-green-600 dark:text-green-500">Preferidos</p>
        </div>
        <div className="flex-1 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl p-3 text-center">
          <p className="text-lg font-bold text-red-600 dark:text-red-400">{restritos.length}</p>
          <p className="text-xs text-red-500">Restrições</p>
        </div>
      </div>

      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden mb-4">
        {/* Tabs */}
        <div className="flex border-b border-neutral-200 dark:border-neutral-800">
          {(['preferidos', 'restritos'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setSearch(''); }}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'text-green-600 border-b-2 border-green-600'
                  : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'
              }`}
            >
              {tab === 'preferidos' ? 'Alimentos Preferidos' : 'Restrições'}
            </button>
          ))}
        </div>

        <div className="p-4">
          {/* Search */}
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar alimento..."
            className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-green-500"
          />

          {/* Grid */}
          <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
            {filtrados.map(item => {
              const selected = alimentos.some(a => a.nome === item.nome && a.tipo === item.tipo);
              return (
                <button
                  key={item.nome}
                  onClick={() => toggle(item)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors border ${
                    selected
                      ? activeTab === 'preferidos'
                        ? 'bg-green-50 dark:bg-green-950/30 border-green-300 dark:border-green-700 text-green-800 dark:text-green-300'
                        : 'bg-red-50 dark:bg-red-950/30 border-red-300 dark:border-red-700 text-red-700 dark:text-red-400'
                      : 'bg-neutral-50 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-neutral-300'
                  }`}
                >
                  <span className="text-base">{selected ? '✓' : '+'}</span>
                  <span className="truncate">{item.nome}</span>
                </button>
              );
            })}
          </div>

          {/* Custom add */}
          <div className="flex gap-2 mt-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
            <input
              value={customInput}
              onChange={e => setCustomInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addCustom(activeTab === 'preferidos' ? 'PREFERIDO' : 'RESTRITO')}
              placeholder="Adicionar personalizado..."
              className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button
              onClick={() => addCustom(activeTab === 'preferidos' ? 'PREFERIDO' : 'RESTRITO')}
              className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Selected list */}
      {alimentos.length > 0 && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 mb-4">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">Selecionados</p>
          <div className="flex flex-wrap gap-2">
            {alimentos.map(a => (
              <span
                key={`${a.nome}-${a.tipo}`}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  a.tipo === 'PREFERIDO'
                    ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300 hover:bg-green-200'
                    : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 hover:bg-red-200'
                }`}
                onClick={() => toggle(a)}
              >
                {a.nome} ×
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={continuar}
          className="bg-green-600 hover:bg-green-700 text-white font-medium text-sm px-6 py-2.5 rounded-xl transition-colors"
        >
          Continuar para o Plano →
        </button>
      </div>
    </div>
  );
}
