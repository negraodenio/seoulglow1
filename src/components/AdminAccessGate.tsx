import React, { useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider, isAuthorizedAdminEmail } from '../services/firebase';
import { BrandLogo } from './BrandLogo';

interface AdminAccessGateProps {
  currentUser: User | null;
  onExitToPublicStore: () => void;
}

export const AdminAccessGate: React.FC<AdminAccessGateProps> = ({
  currentUser,
  onExitToPublicStore,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unauthorizedDomainHost, setUnauthorizedDomainHost] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg(null);
    setUnauthorizedDomainHost(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      if (!user.emailVerified || !isAuthorizedAdminEmail(user.email)) {
        setErrorMsg(
          `A conta "${user.email || 'desconhecida'}" não está autorizada a aceder ao Backoffice B2B.`
        );
      }
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setUnauthorizedDomainHost(host);
        setErrorMsg(
          `Este domínio (${host}) ainda precisa de ser autorizado no Firebase Authentication antes do primeiro login.`
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('Janela de autenticação fechada antes de concluir o início de sessão.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg('O navegador bloqueou a janela de login. Permita pop-ups para este endereço e tente novamente.');
      } else {
        setErrorMsg('Não foi possível validar o acesso de administração. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchAccount = async () => {
    setErrorMsg(null);
    try {
      await signOut(auth);
    } catch {
      // ignore signOut error
    }
  };

  const signedInButUnauthorized =
    Boolean(currentUser) &&
    (!currentUser?.emailVerified || !isAuthorizedAdminEmail(currentUser?.email));

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-200 font-['Geist'] flex flex-col items-center justify-center p-4 selection:bg-[#d4af37] selection:text-black">
      <div className="w-full max-w-md bg-zinc-950 border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo variant="primary" size="md" subtitleText="BACKOFFICE PRIVADO" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-[#d4af37]/30 text-[11px] font-mono text-[#d4af37]">
            <span className="material-symbols-outlined text-[14px]">lock</span>
            <span>ÁREA RESTRITA DE GESTÃO (B2B)</span>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            O seu domínio principal apresenta exclusivamente a <strong>Landing Page / Loja B2C</strong> aos
            clientes. O painel interno de inteligência, fornecedores e margens está protegido para acesso
            exclusivo da administração.
          </p>
        </div>

        {signedInButUnauthorized && (
          <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200 space-y-2">
            <p className="font-semibold">
              Sessão iniciada com <span className="font-mono">{currentUser?.email}</span>, mas esta conta não tem
              permissões de administração.
            </p>
            <button
              type="button"
              onClick={handleSwitchAccount}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold border border-white/10 cursor-pointer transition-colors"
            >
              Terminar sessão e escolher outra conta
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/35 text-xs text-amber-200 space-y-2">
            <p>{errorMsg}</p>
            {unauthorizedDomainHost && (
              <p className="text-[11px] text-zinc-300 font-mono bg-black/50 p-2 rounded-lg border border-white/10">
                Firebase Console → Authentication → Settings → Authorized domains → Adicionar:{' '}
                <strong className="text-[#d4af37]">{unauthorizedDomainHost}</strong>
              </p>
            )}
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] disabled:opacity-60 text-black font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
          >
            <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
            <span>{loading ? 'A verificar credenciais...' : 'Entrar com Conta Google Autorizada'}</span>
          </button>

          <button
            type="button"
            onClick={onExitToPublicStore}
            className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 hover:text-white font-medium text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">storefront</span>
            <span>Voltar à Loja Pública (Landing Page B2C)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
