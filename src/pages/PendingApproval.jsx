import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Clock, Mail, CheckCircle2, XCircle } from 'lucide-react';

export default function PendingApproval() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      setLoading(false);
    };

    loadUser();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
        <div className="mb-6">
          <img
            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697a78bf7c5bf12f7c176bb8/2f14534be_BIND.png"
            alt="Bind"
            className="h-12 mx-auto mb-4"
          />
          <Clock className="w-16 h-16 text-amber-500 mx-auto mb-4" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-2">Acesso Pendente</h1>
        <p className="text-slate-600 mb-6">
          Sua conta está sendo analisada. Um administrador em breve aprovará ou rejeitará seu acesso.
        </p>

        <div className="bg-slate-50 rounded-lg p-4 mb-6 space-y-2 text-left">
          <div className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-slate-400" />
            <span className="text-sm text-slate-600">{user?.email}</span>
          </div>
        </div>

        <div className="space-y-3 text-sm text-slate-500">
          <div className="flex items-center gap-2 justify-center">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span>Você receberá notificação quando aprovado</span>
          </div>
          <div className="flex items-center gap-2 justify-center">
            <XCircle className="w-4 h-4 text-red-500" />
            <span>Ou notificação caso seja rejeitado</span>
          </div>
        </div>

        <button
          onClick={() => base44.auth.logout()}
          className="mt-8 w-full px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          Sair
        </button>
      </div>
    </div>
  );
}