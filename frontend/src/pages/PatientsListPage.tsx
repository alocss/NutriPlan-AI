import React, { useEffect, useState } from 'react';
import { pacienteApi } from '../services/api';
import toast from 'react-hot-toast';

interface PacienteResumo {
  id: string;
  nome: string;
  idade: number;
  sexo: string;
  objetivo: string;
  criadoEm: string;
}

export function PatientsListPage() {
  const [pacientes, setPacientes] = useState<PacienteResumo[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportandoId, setExportandoId] = useState<string | null>(null);
  const [excluindoId, setExcluindoId] = useState<string | null>(null);

  function carregar() {
    setLoading(true);
    pacienteApi.listar()
      .then(res => setPacientes(res.data))
      .catch(() => toast.error('Erro ao carregar pacientes.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => { carregar(); }, []);

  async function exportar(id: string, nome: string) {
    setExportandoId(id);
    try {
      const res = await pacienteApi.exportar(id);
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dados-${nome.replace(/\s+/g, '-').toLowerCase()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Dados exportados com sucesso.');
    } catch {
      toast.error('Erro ao exportar dados do paciente.');
    } finally {
      setExportandoId(null);
    }
  }

  async function excluir(id: string, nome: string) {
    const confirmado = window.confirm(
      `Excluir permanentemente todos os dados de "${nome}"? Essa ação inclui metas, planos e alimentos selecionados, e não pode ser desfeita.`
    );
    if (!confirmado) return;

    setExcluindoId(id);
    try {
      await pacienteApi.excluirDefinitivo(id);
      toast.success('Paciente e dados vinculados excluídos permanentemente.');
      setPacientes(prev => prev.filter(p => p.id !== id));
    } catch {
      toast.error('Erro ao excluir paciente.');
    } finally {
      setExcluindoId(null);
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Meus Pacientes</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Exporte ou exclua definitivamente os dados de um paciente, conforme os direitos
          garantidos pela LGPD.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-neutral-500">Carregando...</p>
      ) : pacientes.length === 0 ? (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-10 text-center">
          <p className="text-sm text-neutral-500">Nenhum paciente cadastrado ainda.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-100 dark:border-neutral-800 text-left">
                <th className="px-4 py-3 text-xs font-semibold text-neutral-500">Nome</th>
                <th className="px-3 py-3 text-xs font-semibold text-neutral-500">Idade</th>
                <th className="px-3 py-3 text-xs font-semibold text-neutral-500">Objetivo</th>
                <th className="px-4 py-3 text-xs font-semibold text-neutral-500 text-right">Dados (LGPD)</th>
              </tr>
            </thead>
            <tbody>
              {pacientes.map(p => (
                <tr key={p.id} className="border-b border-neutral-50 dark:border-neutral-800/50 last:border-0">
                  <td className="px-4 py-3 text-neutral-800 dark:text-neutral-200">{p.nome}</td>
                  <td className="px-3 py-3 text-neutral-500">{p.idade}</td>
                  <td className="px-3 py-3 text-neutral-500">{p.objetivo}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => exportar(p.id, p.nome)}
                        disabled={exportandoId === p.id}
                        className="text-xs font-medium px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-60 transition-colors"
                      >
                        {exportandoId === p.id ? 'Exportando...' : 'Exportar'}
                      </button>
                      <button
                        onClick={() => excluir(p.id, p.nome)}
                        disabled={excluindoId === p.id}
                        className="text-xs font-medium px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-60 transition-colors"
                      >
                        {excluindoId === p.id ? 'Excluindo...' : 'Excluir tudo'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
