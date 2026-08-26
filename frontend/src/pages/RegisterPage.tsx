import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api';
import toast from 'react-hot-toast';

const schema = z.object({
  nome: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
  email: z.string().email('E-mail inválido'),
  crn: z.string().min(3, 'CRN inválido'),
  senha: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
  confirmarSenha: z.string(),
}).refine((d) => d.senha === d.confirmarSenha, {
  message: 'As senhas não coincidem',
  path: ['confirmarSenha'],
});
type FormData = z.infer<typeof schema>;

export function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    setLoading(true);
    try {
      await authApi.registrar({ nome: data.nome, email: data.email, crn: data.crn, senha: data.senha });
      await login(data.email, data.senha);
      navigate('/');
    } catch {
      toast.error('Erro ao criar conta. Verifique os dados.');
    } finally {
      setLoading(false);
    }
  }

  const fields: Array<{ key: keyof FormData; label: string; type?: string; placeholder: string }> = [
    { key: 'nome', label: 'Nome completo', placeholder: 'Dra. Maria Silva' },
    { key: 'email', label: 'E-mail', type: 'email', placeholder: 'nutricionista@email.com' },
    { key: 'crn', label: 'CRN', placeholder: 'CRN-3 12345' },
    { key: 'senha', label: 'Senha', type: 'password', placeholder: '••••••••' },
    { key: 'confirmarSenha', label: 'Confirmar senha', type: 'password', placeholder: '••••••••' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-medium text-green-900 dark:text-green-400">
            NutriPlan <span className="text-green-500 italic">AI</span>
          </h1>
          <p className="text-sm text-neutral-500 mt-1">Crie sua conta de nutricionista</p>
        </div>

        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200 dark:border-neutral-800 p-8">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-6">
            Criar conta
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {fields.map(({ key, label, type = 'text', placeholder }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  {label}
                </label>
                <input
                  {...register(key)}
                  type={type}
                  placeholder={placeholder}
                  className="w-full px-3 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-sm placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                />
                {errors[key] && (
                  <p className="mt-1 text-xs text-red-500">{errors[key]?.message}</p>
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg transition-colors mt-2"
            >
              {loading ? 'Criando conta...' : 'Criar conta'}
            </button>
          </form>

          <p className="text-center text-sm text-neutral-500 mt-6">
            Já tem conta?{' '}
            <Link to="/login" className="text-green-600 hover:text-green-700 font-medium">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
