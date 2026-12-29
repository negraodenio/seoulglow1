import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';
import {
  COMPANY_LEGAL_INFO,
  COSMETIC_LEGAL_DISCLAIMER_EN,
  COSMETIC_LEGAL_DISCLAIMER_PT,
  LegalInfoModal,
  LegalModalKey,
} from './LegalFooterModals';
import { pushPublicSeoPath } from '../utils/seoClientManager';

export interface FooterProps {
  onOpenModal?: (modal: Exclude<LegalModalKey, null>) => void;
  onOpenAdminPanel?: () => void;
}

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const Footer: React.FC<FooterProps> = ({ onOpenModal, onOpenAdminPanel }) => {
  const { language } = useLanguage();
  const isPt = language === 'pt';
  const [internalModal, setInternalModal] = useState<LegalModalKey>(null);

  // Statutory Portuguese company fields sourced directly from Vite environment variables
  const companyLegalName =
    env.VITE_COMPANY_NAME?.trim() ||
    env.VITE_COMPANY_LEGAL_NAME?.trim() ||
    COMPANY_LEGAL_INFO.legalName;
  const companyNif = env.VITE_COMPANY_NIF?.trim() || COMPANY_LEGAL_INFO.nif;
  const companyAddress = env.VITE_COMPANY_ADDRESS?.trim() || COMPANY_LEGAL_INFO.address;
  const companyRegistry =
    env.VITE_COMPANY_REGISTRY?.trim() || COMPANY_LEGAL_INFO.commercialRegistry;
  const companyShareCapital =
    env.VITE_COMPANY_SHARE_CAPITAL?.trim() || COMPANY_LEGAL_INFO.shareCapital;
  const companySupportEmail =
    env.VITE_COMPANY_SUPPORT_EMAIL?.trim() || COMPANY_LEGAL_INFO.supportEmail;
  const companyPrivacyEmail =
    env.VITE_COMPANY_PRIVACY_EMAIL?.trim() || COMPANY_LEGAL_INFO.privacyEmail;
  const complaintsBookUrl =
    env.VITE_COMPANY_COMPLAINTS_BOOK_URL?.trim() || COMPANY_LEGAL_INFO.complaintsBookUrl;

  const handleOpenLegal = (modal: Exclude<LegalModalKey, null>) => {
    if (onOpenModal) {
      onOpenModal(modal);
    } else {
      setInternalModal(modal);
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <>
      <footer
        aria-label={
          isPt
            ? 'Rodapé institucional e legal da loja'
            : 'Store institutional and legal footer'
        }
        className="border-t border-[#EAE3D5]/10 bg-[#0A0908] text-[#B8B0A4] font-['Plus_Jakarta_Sans']"
      >
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 pt-14 pb-12">
          {/* =================================================================
              TIER 1: BRAND CURATION, MANDATORY LEGAL LINKS & CONSUMER REDRESS
          ================================================================= */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-12">
            {/* Column 1: Boutique Identity & Shipping Summary */}
            <div className="md:col-span-4 space-y-4">
              <BrandLogo
                variant="horizontal"
                size="sm"
                subtitleText={isPt ? 'Boutique K-Beauty · Portugal & UE' : 'K-Beauty Boutique · Portugal & EU'}
              />
              <p className="text-[13.5px] leading-[1.7] text-[#A8A196] max-w-sm">
                {isPt
                  ? 'Curadoria de cosmética coreana autêntica para Portugal e União Europeia. Fórmulas selecionadas para conforto da barreira cutânea, hidratação equilibrada e proteção solar diária.'
                  : 'Authentic Korean skincare curated for Portugal and the European Union. Formulations selected for skin barrier comfort, balanced hydration, and daily sun protection.'}
              </p>
              <div className="pt-1 space-y-1 font-['JetBrains_Mono'] text-[11.5px] text-[#8E867B] tabular-nums">
                <p>
                  {isPt
                    ? 'Preços em € EUR com IVA incluído à taxa legal em vigor'
                    : 'Prices in € EUR inclusive of statutory Portuguese VAT'}
                </p>
                <p>
                  {isPt
                    ? 'Expedição PT & UE: 2–5 dias úteis · Portes grátis ≥ €75,00'
                    : 'PT & EU Shipping: 2–5 business days · Free shipping ≥ €75.00'}
                </p>
              </div>
            </div>

            {/* Column 2: Mandatory Portuguese Legal & Policy Links */}
            <div className="md:col-span-4 space-y-4">
              <h2 className="font-['Playfair_Display'] text-[17px] font-medium text-[#F5F1EA] tracking-[0.01em]">
                {isPt ? 'Informação Legal Obrigatória' : 'Mandatory Legal Policies'}
              </h2>
              <nav aria-label={isPt ? 'Ligações legais obrigatórias' : 'Mandatory legal links'}>
                <ul className="space-y-2.5 text-[13.5px]">
                  <li>
                    <button
                      type="button"
                      onClick={() => handleOpenLegal('privacy')}
                      className="group inline-flex items-center py-0.5 text-[#EAE3D5] hover:text-[#C9A96E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A96E] rounded-xs transition-colors cursor-pointer text-left"
                    >
                      <span className="underline underline-offset-4 decoration-[#EAE3D5]/25 group-hover:decoration-[#C9A96E]">
                        Política de Privacidade
                      </span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleOpenLegal('terms')}
                      className="group inline-flex items-center py-0.5 text-[#EAE3D5] hover:text-[#C9A96E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A96E] rounded-xs transition-colors cursor-pointer text-left"
                    >
                      <span className="underline underline-offset-4 decoration-[#EAE3D5]/25 group-hover:decoration-[#C9A96E]">
                        Termos e Condições
                      </span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleOpenLegal('returns')}
                      className="group inline-flex items-center py-0.5 text-[#EAE3D5] hover:text-[#C9A96E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A96E] rounded-xs transition-colors cursor-pointer text-left"
                    >
                      <span className="underline underline-offset-4 decoration-[#EAE3D5]/25 group-hover:decoration-[#C9A96E]">
                        Política de Devoluções
                      </span>
                    </button>
                  </li>
                  <li>
                    <a
                      href={complaintsBookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 py-0.5 text-[#EAE3D5] hover:text-[#C9A96E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A96E] rounded-xs transition-colors"
                    >
                      <span className="underline underline-offset-4 decoration-[#EAE3D5]/25 group-hover:decoration-[#C9A96E]">
                        Livro de Reclamações Eletrónico
                      </span>
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined text-[14px] text-[#8E867B] group-hover:text-[#C9A96E] transition-colors"
                      >
                        open_in_new
                      </span>
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleOpenLegal('about')}
                      className="group inline-flex items-center py-0.5 text-[#B8B0A4] hover:text-[#C9A96E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A96E] rounded-xs transition-colors cursor-pointer text-left"
                    >
                      <span className="underline underline-offset-4 decoration-[#EAE3D5]/20 group-hover:decoration-[#C9A96E]">
                        {isPt
                          ? 'Conformidade Cosmética UE (Reg. CE 1223/2009)'
                          : 'EU Cosmetics Compliance (EC 1223/2009)'}
                      </span>
                    </button>
                  </li>
                  <li className="pt-1">
                    <a
                      href="/guias/dupla-limpeza"
                      onClick={(e) => {
                        if (
                          !e.metaKey &&
                          !e.ctrlKey &&
                          !e.shiftKey &&
                          !e.altKey &&
                          e.button === 0
                        ) {
                          e.preventDefault();
                          pushPublicSeoPath('/guias/dupla-limpeza');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      }}
                      className="inline-flex items-center py-0.5 text-[#9E968B] hover:text-[#C9A96E] underline underline-offset-4 decoration-[#EAE3D5]/15 hover:decoration-[#C9A96E] transition-colors"
                    >
                      {isPt
                        ? 'Guias Práticos K-Beauty & Literacia INCI'
                        : 'Practical K-Beauty & INCI Guides'}
                    </a>
                  </li>
                </ul>
              </nav>
            </div>

            {/* Column 3: Official Portuguese Electronic Complaints Book & RAL */}
            <div className="md:col-span-4 space-y-4">
              <h2 className="font-['Playfair_Display'] text-[17px] font-medium text-[#F5F1EA] tracking-[0.01em]">
                {isPt ? 'Defesa do Consumidor em Portugal' : 'Portuguese Consumer Redress'}
              </h2>

              <a
                href={complaintsBookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Livro de Reclamações Eletrónico — Plataforma Oficial (abre numa nova janela)"
                className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-sm bg-[#13110F] hover:bg-[#191613] border border-[#EAE3D5]/15 hover:border-[#C9A96E]/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A96E] transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-[20px] text-[#C9A96E] shrink-0"
                  >
                    menu_book
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[13.5px] font-semibold text-[#F5F1EA] group-hover:text-[#C9A96E] transition-colors">
                      Livro de Reclamações Eletrónico
                    </span>
                    <span className="block font-['JetBrains_Mono'] text-[11px] text-[#8E867B] truncate">
                      Plataforma Oficial · DL n.º 74/2017 · livroreclamacoes.pt
                    </span>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[16px] text-[#8E867B] group-hover:text-[#C9A96E] shrink-0 transition-colors"
                >
                  open_in_new
                </span>
              </a>

              <div className="text-[12px] leading-relaxed text-[#9E968B] space-y-1">
                <p>
                  {isPt
                    ? 'Resolução Alternativa de Litígios de Consumo (Lei n.º 144/2015):'
                    : 'Alternative Consumer Dispute Resolution (Law No. 144/2015):'}
                </p>
                <p>
                  <a
                    href={COMPANY_LEGAL_INFO.ralUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#D6CFC4] hover:text-[#C9A96E] underline underline-offset-4 transition-colors"
                  >
                    {COMPANY_LEGAL_INFO.ralEntity}
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* =================================================================
              TIER 2: MANDATORY PORTUGUESE COMPANY REGISTRATION LEDGER
              (DL n.º 7/2004 Art. 10.º · DL n.º 24/2014 · Art. 171.º CSC)
          ================================================================= */}
          <div className="py-7 border-y border-[#EAE3D5]/10">
            <div className="mb-4">
              <h3 className="text-[12.5px] font-semibold text-[#D6CFC4] tracking-[0.01em]">
                {isPt
                  ? 'Identificação Societária Obrigatória (Decreto-Lei n.º 7/2004, DL n.º 24/2014 e Art.º 171.º do CSC)'
                  : 'Statutory Company Identification (Portuguese E-Commerce & Commercial Law)'}
              </h3>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-[13px]">
              {/* Legal Name */}
              <div className="space-y-1">
                <dt className="text-[11.5px] font-medium text-[#8E867B]">
                  {isPt ? 'Entidade / Denominação Social' : 'Registered Company Name'}
                </dt>
                <dd className="text-[#F5F1EA] font-medium leading-snug">{companyLegalName}</dd>
                <dd className="text-[11.5px] text-[#8E867B]">{companyRegistry}</dd>
              </div>

              {/* NIF / NIPC & Share Capital */}
              <div className="space-y-1">
                <dt className="text-[11.5px] font-medium text-[#8E867B]">
                  {isPt ? 'NIF / NIPC & Capital Social' : 'Tax ID (NIF) & Share Capital'}
                </dt>
                <dd className="font-['JetBrains_Mono'] tabular-nums text-[#F5F1EA] font-medium">
                  NIF {companyNif}
                </dd>
                <dd className="font-['JetBrains_Mono'] tabular-nums text-[11.5px] text-[#8E867B]">
                  {isPt ? 'Capital Social: ' : 'Share Capital: '}
                  {companyShareCapital}
                </dd>
              </div>

              {/* Registered Address */}
              <div className="space-y-1">
                <dt className="text-[11.5px] font-medium text-[#8E867B]">
                  {isPt ? 'Morada / Sede Registada' : 'Registered Office Address'}
                </dt>
                <dd className="text-[#EAE3D5] leading-snug">{companyAddress}</dd>
              </div>

              {/* Direct Statutory Electronic Contact */}
              <div className="space-y-1">
                <dt className="text-[11.5px] font-medium text-[#8E867B]">
                  {isPt ? 'Contacto Direto & Proteção de Dados' : 'Direct Contact & Data Protection'}
                </dt>
                <dd className="font-['JetBrains_Mono'] text-[11.5px]">
                  <a
                    href={`mailto:${companySupportEmail}`}
                    className="text-[#EAE3D5] hover:text-[#C9A96E] underline underline-offset-4 transition-colors"
                  >
                    {companySupportEmail}
                  </a>
                </dd>
                <dd className="font-['JetBrains_Mono'] text-[11.5px]">
                  <a
                    href={`mailto:${companyPrivacyEmail}`}
                    className="text-[#9E968B] hover:text-[#C9A96E] underline underline-offset-4 transition-colors"
                  >
                    {companyPrivacyEmail}
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* =================================================================
              TIER 3: PERMANENT COSMETIC ORIENTATION & PRIVACY FOOTNOTE
          ================================================================= */}
          <div className="pt-6 space-y-3 text-[11.5px] text-[#8E867B] leading-relaxed">
            <p>{isPt ? COSMETIC_LEGAL_DISCLAIMER_PT : COSMETIC_LEGAL_DISCLAIMER_EN}</p>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[#7D766B]">
              <p>
                {isPt
                  ? 'Armazenamento técnico: apenas preferências essenciais no navegador. Sem armazenamento de fotografias faciais e sem identificação biométrica.'
                  : 'Technical storage: strictly local preferences; zero facial photo storage and no biometric identification.'}
              </p>
              <div className="flex flex-wrap items-center gap-2 font-['JetBrains_Mono'] text-[11px] tabular-nums shrink-0">
                <span>
                  © {currentYear} {companyLegalName}
                </span>
                {onOpenAdminPanel && (
                  <>
                    <span aria-hidden="true" className="text-[#5E584F]">
                      ·
                    </span>
                    <button
                      type="button"
                      id="btn-footer-admin-gate"
                      onClick={onOpenAdminPanel}
                      className="inline-flex items-center gap-1 text-[#7D766B] hover:text-[#C9A96E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A96E] rounded-xs transition-colors cursor-pointer"
                      title={
                        isPt
                          ? 'Acesso exclusivo de administração (Backoffice /b2b)'
                          : 'Restricted store management access (/b2b)'
                      }
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[12px]">
                        lock
                      </span>
                      <span>{isPt ? 'Gestão Reservada' : 'Management'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </footer>

      {!onOpenModal && (
        <LegalInfoModal activeModal={internalModal} onClose={() => setInternalModal(null)} />
      )}
    </>
  );
};
