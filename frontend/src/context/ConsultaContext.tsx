import React, { createContext, useContext, useState, useCallback } from 'react';
import { ConsultaState, Paciente, MetaNutricional, AlimentoItem, PlanoGerado, Indicadores } from '../types';

interface ConsultaContextValue extends ConsultaState {
  setPaciente: (p: Paciente, ind: Indicadores) => void;
  setMeta: (m: MetaNutricional) => void;
  setAlimentos: (a: AlimentoItem[]) => void;
  setPlano: (plano: PlanoGerado, planoId: string) => void;
  resetConsulta: () => void;
}

const initialState: ConsultaState = {
  paciente: null,
  indicadores: null,
  meta: null,
  alimentos: [],
  plano: null,
  planoId: null,
};

const ConsultaContext = createContext<ConsultaContextValue | null>(null);

export function ConsultaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ConsultaState>(initialState);

  const setPaciente = useCallback((paciente: Paciente, indicadores: Indicadores) => {
    setState((s) => ({ ...s, paciente, indicadores }));
  }, []);

  const setMeta = useCallback((meta: MetaNutricional) => {
    setState((s) => ({ ...s, meta }));
  }, []);

  const setAlimentos = useCallback((alimentos: AlimentoItem[]) => {
    setState((s) => ({ ...s, alimentos }));
  }, []);

  const setPlano = useCallback((plano: PlanoGerado, planoId: string) => {
    setState((s) => ({ ...s, plano, planoId }));
  }, []);

  const resetConsulta = useCallback(() => {
    setState(initialState);
  }, []);

  return (
    <ConsultaContext.Provider value={{ ...state, setPaciente, setMeta, setAlimentos, setPlano, resetConsulta }}>
      {children}
    </ConsultaContext.Provider>
  );
}

export function useConsulta() {
  const ctx = useContext(ConsultaContext);
  if (!ctx) throw new Error('useConsulta deve ser usado dentro de ConsultaProvider');
  return ctx;
}
