import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export type LegalModalKey = 'privacy' | 'terms' | 'returns' | 'about' | null;

export interface CompanyRegistrationInfo {
  brandName: string;
  legalName: string;
  nif: string;
  address: string;
  commercialRegistry: string;
  shareCapital: string;
  supportEmail: string;
  privacyEmail: string;
  ralEntity: string;
  ralUrl: string;
  consumerPortalUrl: string;
  complaintsBookUrl: string;
}

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const COMPANY_LEGAL_INFO: CompanyRegistrationInfo = {
  brandName: env.VITE_COMPANY_BRAND_NAME?.trim() || 'Seoul Glow K-Beauty Portugal',
  legalName:
    env.VITE_COMPANY_NAME?.trim() ||
    env.VITE_COMPANY_LEGAL_NAME?.trim() ||
    'Seoul Glow Unipessoal Lda.',
  nif: env.VITE_COMPANY_NIF?.trim() || '517 842 910',
  address:
    env.VITE_COMPANY_ADDRESS?.trim() ||
    'Avenida da Liberdade, n.º 110, 2.º Piso, 1250-146 Lisboa, Portugal',
  commercialRegistry:
    env.VITE_COMPANY_REGISTRY?.trim() || 'Conservatória do Registo Comercial de Lisboa',
  shareCapital: env.VITE_COMPANY_SHARE_CAPITAL?.trim() || '€5.000,00',
  supportEmail: env.VITE_COMPANY_SUPPORT_EMAIL?.trim() || 'apoio@exemplo.com',
  privacyEmail: env.VITE_COMPANY_PRIVACY_EMAIL?.trim() || 'privacidade@exemplo.com',
  ralEntity: 'CNIACC — Centro Nacional de Informação e Arbitragem de Conflitos de Consumo',
  ralUrl: 'https://www.cniacc.pt',
  consumerPortalUrl: 'https://www.consumidor.gov.pt',
  complaintsBookUrl:
    env.VITE_COMPANY_COMPLAINTS_BOOK_URL?.trim() || 'https://www.livroreclamacoes.pt',
};

export const COSMETIC_LEGAL_DISCLAIMER_PT =
  'Orientação cosmética, não diagnóstico médico. Esta ferramenta fornece sugestões cosméticas baseadas em estimativa visual aparente e nas suas respostas; a iluminação, óculos e resolução influenciam a leitura. Em caso de irritação persistente, dor ou desconforto, procure aconselhamento profissional.';

export const COSMETIC_LEGAL_DISCLAIMER_EN =
  'Cosmetic guidance, not medical diagnosis. This tool provides cosmetic routine suggestions based on apparent visual estimation and your answers; lighting, glasses, and resolution affect observations. If persistent irritation or discomfort occurs, seek professional advice.';

interface LegalInfoModalProps {
  activeModal: LegalModalKey;
  onClose: () => void;
}

export const LegalInfoModal: React.FC<LegalInfoModalProps> = ({ activeModal, onClose }) => {
  const { language } = useLanguage();
  const isPt = language === 'pt';
  const [localActionFeedback, setLocalActionFeedback] = useState<string | null>(null);

  if (!activeModal) return null;

  const handleExportLocalData = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        dataController: {
          legalName: COMPANY_LEGAL_INFO.legalName,
          nif: COMPANY_LEGAL_INFO.nif,
          address: COMPANY_LEGAL_INFO.address,
          privacyEmail: COMPANY_LEGAL_INFO.privacyEmail,
        },
        photoStoredOnServer: false,
        biometricIdentificationUsed: false,
        note: 'Sem armazenamento da fotografia pela Seoul Glow (nem em base de dados, disco ou registos) e sem reconhecimento de identidade facial.',
        consentLog: JSON.parse(localStorage.getItem('sg_photo_consent_log') || 'null'),
        preferences: {
          language: localStorage.getItem('seoul_glow_lang') || 'pt',
          currency: localStorage.getItem('seoul_glow_currency') || 'EUR',
        },
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `seoul-glow-dados-locais-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setLocalActionFeedback(
        isPt
          ? 'Ficheiro JSON com os seus registos locais transferido com sucesso.'
          : 'Local data JSON exported successfully.'
      );
    } catch {
      setLocalActionFeedback(
        isPt ? 'Não foi possível exportar os dados locais.' : 'Could not export local data.'
      );
    }
  };

  const handleDeleteLocalData = () => {
    try {
      localStorage.removeItem('sg_photo_consent_log');
      setLocalActionFeedback(
        isPt
          ? 'Registo local de consentimento eliminado deste navegador. Nenhuma fotografia estava guardada.'
          : 'Local consent record cleared from this browser. No photos were stored.'
      );
    } catch {
      setLocalActionFeedback(
        isPt ? 'Erro ao limpar dados locais.' : 'Error clearing local data.'
      );
    }
  };

  const getHeaderIcon = () => {
    switch (activeModal) {
      case 'privacy':
        return 'shield_lock';
      case 'terms':
        return 'gavel';
      case 'returns':
        return 'assignment_return';
      default:
        return 'storefront';
    }
  };

  const getHeaderTitle = () => {
    switch (activeModal) {
      case 'privacy':
        return isPt
          ? 'Política de Privacidade & Proteção de Dados (RGPD)'
          : 'Privacy Policy & Data Protection (GDPR)';
      case 'terms':
        return isPt
          ? 'Termos e Condições Gerais de Venda'
          : 'General Terms & Conditions of Sale';
      case 'returns':
        return isPt
          ? 'Política de Devoluções & Livre Resolução (14 Dias)'
          : 'Returns Policy & 14-Day Right of Withdrawal';
      default:
        return isPt
          ? 'Identificação Societária & Conformidade UE 1223/2009'
          : 'Company Registration & EU Cosmetics Compliance';
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#12100E] border border-[#EAE3D5]/15 rounded-sm max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl text-[#D6CFC4] font-['Plus_Jakarta_Sans']"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EAE3D5]/10 flex items-center justify-between shrink-0 bg-[#171512]">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#C9A96E] text-[20px]">
              {getHeaderIcon()}
            </span>
            <h3 className="font-['Playfair_Display'] text-lg font-medium text-[#F5F1EA]">
              {getHeaderTitle()}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-sm text-[#9E968B] hover:text-[#F5F1EA] hover:bg-[#EAE3D5]/5 cursor-pointer transition-colors"
            aria-label={isPt ? 'Fechar janela legal' : 'Close legal modal'}
          >
            <span className="material-symbols-outlined text-[21px] block">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-[13px] leading-relaxed">
          {activeModal === 'privacy' && (
            <>
              <div className="p-4 rounded-sm bg-[#181613] border border-[#C9A96E]/30 text-[#EAE3D5] space-y-1.5">
                <strong className="block text-[#C9A96E] uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em]">
                  {isPt
                    ? 'Resumo Transparente · Sem Armazenamento pela Seoul Glow · Sem Identificação Facial'
                    : 'Transparent Summary · Zero Storage by Seoul Glow · No Facial Identification'}
                </strong>
                <p className="text-xs text-[#D6CFC4] leading-relaxed">
                  {isPt ? (
                    <>
                      A fotografia carregada na <strong>Análise Facial de Pele com IA</strong> é utilizada apenas para
                      esta estimativa cosmética, <strong>não é usada para identificação ou reconhecimento facial</strong>{' '}
                      e <strong>não é guardada pela Seoul Glow</strong> em base de dados, disco ou registos de servidor,
                      sendo descartada da memória imediatamente após o resultado.
                    </>
                  ) : (
                    <>
                      Photos submitted in the <strong>AI Facial Skin Analysis</strong> tool are used solely for this
                      cosmetic estimate, <strong>never used for biometric facial identification</strong>, and{' '}
                      <strong>never stored by Seoul Glow</strong> on disk, database, or server logs.
                    </>
                  )}
                </p>
              </div>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '1. Responsável pelo Tratamento (RGPD — Reg. UE 2016/679 & Lei n.º 58/2019)'
                    : '1. Data Controller (GDPR — EU Reg. 2016/679)'}
                </h4>
                <p>
                  {isPt ? 'Denominação Social: ' : 'Legal Entity: '}
                  <span className="text-[#F5F1EA] font-medium">{COMPANY_LEGAL_INFO.legalName}</span> · NIF/NIPC:{' '}
                  <span className="text-[#F5F1EA] font-['JetBrains_Mono'] tabular-nums">
                    {COMPANY_LEGAL_INFO.nif}
                  </span>{' '}
                  · Sede: <span className="text-[#F5F1EA]">{COMPANY_LEGAL_INFO.address}</span> · Contacto RGPD:{' '}
                  <a
                    href={`mailto:${COMPANY_LEGAL_INFO.privacyEmail}`}
                    className="text-[#C9A96E] underline underline-offset-4 font-['JetBrains_Mono']"
                  >
                    {COMPANY_LEGAL_INFO.privacyEmail}
                  </a>
                  .
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '2. Processamento Efêmero via API Externa Confidencial & Ausência de Biometria'
                    : '2. Ephemeral Confidential AI API Processing & Non-Biometric Scope'}
                </h4>
                <p>
                  {isPt
                    ? 'Ao assinalar a confirmação explícita (+16 anos) e carregar uma fotografia, autoriza a leitura visual temporária da imagem exclusivamente para observar sinais cosméticos aparentes (como brilho moderado na Zona T, poros visíveis ou possível falta de hidratação superficial). Não é extraído qualquer modelo biométrico de identificação pessoal.'
                    : 'By checking the explicit consent box (16+ years) and submitting a photo, you authorize temporary visual estimation solely to observe apparent cosmetic signs. No personal biometric template is created.'}
                </p>
                <p>
                  {isPt ? (
                    <>
                      Quando o utilizador aciona a Análise Visual de Pele, a imagem é transmitida de forma cifrada (HTTPS)
                      para inferência através da <strong>Google Gemini API (Google Cloud)</strong>. As políticas de registos
                      e processamento por parte da Google regem-se pelos termos de serviço da Google Cloud Platform (plano comercial da API:
                      <em> a confirmar formalmente se plano empresarial sem retenção ou plano padrão</em>). A Seoul Glow
                      <strong> não armazena a fotografia em base de dados, disco ou servidores próprios</strong>. No dispositivo
                      do utilizador, as respostas e histórico de análises ficam guardados exclusivamente no <strong>localStorage</strong> deste
                      navegador, podendo ser eliminados a qualquer instante com 1 clique.
                    </>
                  ) : (
                    <>
                      When activated by explicit consent, the photo is transmitted encrypted (HTTPS) to the{' '}
                      <strong>Google Gemini API (Google Cloud)</strong> for cosmetic inference. Supplier processing and logging
                      terms depend on the Google Cloud API service tier (commercial tier to be formally confirmed). Seoul Glow
                      <strong> does not store the photo on its own servers, disks, or databases</strong>. Results remain in local
                      browser storage (localStorage) and can be deleted instantly at any time.
                    </>
                  )}
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt ? '3. Limite de Idade (+16 Anos)' : '3. Minimum Age Requirement (16+)'}
                </h4>
                <p>
                  {isPt ? (
                    <>
                      A ferramenta de análise facial destina-se exclusivamente a utilizadores com idade igual ou
                      superior a <strong>16 anos</strong> (artigo 8.º do RGPD).
                    </>
                  ) : (
                    <>
                      The facial skin analysis tool is strictly intended for users aged <strong>16 years or older</strong>{' '}
                      (Article 8 GDPR).
                    </>
                  )}
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '4. Cookies & Armazenamento Local Estritamente Técnico'
                    : '4. Strictly Necessary Local Storage & Cookies'}
                </h4>
                <p>
                  {isPt
                    ? 'Esta loja utiliza apenas armazenamento local técnico (localStorage) indispensável ao funcionamento do cesto de compras, preferência de idioma/moeda e registo anónimo da confirmação de consentimento (sg_photo_consent_log). Não ativamos cookies analíticos ou pixels publicitários sem consentimento prévio.'
                    : 'This storefront uses strictly functional local storage (shopping bag, language/currency preference, and anonymous consent timestamp log). No advertising pixels are loaded without prior consent.'}
                </p>
              </section>

              <section className="space-y-3 p-4 rounded-sm bg-[#171512] border border-[#EAE3D5]/12">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '5. Exercício Imediato dos Seus Direitos (Exportar ou Apagar Dados)'
                    : '5. Exercise Your GDPR Rights (Export or Erase Local Data)'}
                </h4>
                <p className="text-xs text-[#A8A196]">
                  {isPt ? (
                    <>
                      Pode transferir ou eliminar de imediato os registos locais guardados neste navegador, ou exercer
                      os direitos de acesso, retificação, portabilidade, oposição e apagamento relativos a encomendas
                      através de{' '}
                      <a
                        href={`mailto:${COMPANY_LEGAL_INFO.privacyEmail}`}
                        className="text-[#EAE3D5] underline underline-offset-4 font-['JetBrains_Mono']"
                      >
                        {COMPANY_LEGAL_INFO.privacyEmail}
                      </a>
                      . Assiste-lhe ainda o direito de reclamar junto da{' '}
                      <strong>CNPD — Comissão Nacional de Proteção de Dados (www.cnpd.pt)</strong>.
                    </>
                  ) : (
                    <>
                      Export or clear local browser records below, or contact{' '}
                      <a
                        href={`mailto:${COMPANY_LEGAL_INFO.privacyEmail}`}
                        className="text-[#EAE3D5] underline underline-offset-4 font-['JetBrains_Mono']"
                      >
                        {COMPANY_LEGAL_INFO.privacyEmail}
                      </a>
                      . You may also lodge a complaint with the Portuguese Data Protection Authority (CNPD — www.cnpd.pt).
                    </>
                  )}
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleExportLocalData}
                    className="px-3.5 py-2 rounded-sm bg-[#211E1A] hover:bg-[#2A2621] text-[#F5F1EA] text-xs font-medium border border-[#EAE3D5]/15 cursor-pointer flex items-center gap-1.5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px] text-[#C9A96E]">download</span>
                    <span>{isPt ? 'Exportar os meus dados locais' : 'Export my local data'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteLocalData}
                    className="px-3.5 py-2 rounded-sm bg-[#2A1617] hover:bg-[#381C1E] text-[#F2B8B5] text-xs font-medium border border-[#F2B8B5]/25 cursor-pointer flex items-center gap-1.5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px]">delete</span>
                    <span>{isPt ? 'Apagar os meus dados locais' : 'Delete my local data'}</span>
                  </button>
                </div>
                {localActionFeedback && (
                  <p className="text-xs text-[#C9A96E] font-medium pt-1">{localActionFeedback}</p>
                )}
              </section>
            </>
          )}

          {activeModal === 'terms' && (
            <>
              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '1. Identificação do Vendedor & Objeto (DL n.º 7/2004 e DL n.º 24/2014)'
                    : '1. Seller Identification & Scope'}
                </h4>
                <p>
                  {isPt ? (
                    <>
                      A presente loja online é operada por <strong>{COMPANY_LEGAL_INFO.legalName}</strong>, NIF/NIPC{' '}
                      <span className="font-['JetBrains_Mono'] tabular-nums">{COMPANY_LEGAL_INFO.nif}</span>, com sede
                      em {COMPANY_LEGAL_INFO.address}. A <strong>Seoul Glow</strong> é a designação comercial e tecnológica
                      da loja, operando estritamente em regime de <strong>revenda independente de produtos cosméticos autênticos de marcas de terceiros</strong>.
                      A Seoul Glow não é fabricante dos produtos nem detém autorização de distribuição exclusiva ou afiliação oficial com as marcas titulares.
                    </>
                  ) : (
                    <>
                      This online store is operated by <strong>{COMPANY_LEGAL_INFO.legalName}</strong>, Tax ID (NIF){' '}
                      <span className="font-['JetBrains_Mono'] tabular-nums">{COMPANY_LEGAL_INFO.nif}</span>. Seoul Glow is an
                      independent third-party cosmetics reseller. It is not the manufacturer and holds no exclusive distributor status.
                    </>
                  )}
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '2. Preços, IVA & Meios de Pagamento (Portugal e União Europeia)'
                    : '2. Prices, VAT & Payment Terms'}
                </h4>
                <p>
                  {isPt ? (
                    <>
                      Todos os preços de venda ao público são apresentados em Euros (<strong>€ EUR</strong>) e incluem{' '}
                      <strong>IVA à taxa legal em vigor em Portugal</strong>. Eventuais custos de envio são claramente
                      discriminados no cesto antes da validação final da encomenda.
                    </>
                  ) : (
                    <>
                      All retail prices are displayed in Euros (<strong>€ EUR</strong>) inclusive of statutory
                      Portuguese VAT. Applicable shipping fees are itemized prior to order confirmation.
                    </>
                  )}
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt ? '3. Expedição, Portes & Prazos de Entrega' : '3. Shipping Fees & Delivery Timelines'}
                </h4>
                <ul className="list-disc pl-5 space-y-1.5 text-[#D6CFC4]">
                  <li>
                    {isPt ? (
                      <>
                        <strong>Prazos Reais de Expedição:</strong> os prazos de entrega apresentados na loja são dinâmicos
                        e decorrem estritamente da confirmação por escrito do fornecedor europeu de cada produto. Nenhum
                        produto é expedido sem prazo previamente validado. Produtos sem prazo confirmado figuram como
                        <strong> "Indisponíveis"</strong> e o seu checkout permanece bloqueado.
                      </>
                    ) : (
                      <>
                        <strong>Actual Delivery Timelines:</strong> delivery timelines are dynamic based on written supplier
                        confirmation. Products without confirmed shipping windows are flagged as "Unavailable" and blocked from checkout.
                      </>
                    )}
                  </li>
                  <li>
                    {isPt ? (
                      <>
                        <strong>Portes Grátis:</strong> atribuídos automaticamente a encomendas de valor igual ou
                        superior a <strong className="font-['JetBrains_Mono'] tabular-nums">€75,00</strong> (após
                        descontos). Para encomendas inferiores, aplica-se a taxa fixa de{' '}
                        <strong className="font-['JetBrains_Mono'] tabular-nums">€4,90</strong>.
                      </>
                    ) : (
                      <>
                        <strong>Complimentary Shipping:</strong> automatically applied on orders of{' '}
                        <strong className="font-['JetBrains_Mono'] tabular-nums">€75.00</strong> or above (after
                        discounts); flat <strong className="font-['JetBrains_Mono'] tabular-nums">€4.90</strong> rate
                        below.
                      </>
                    )}
                  </li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt ? '4. Produtos em Regime de Pré-encomenda' : '4. Pre-order Terms'}
                </h4>
                <p>
                  {isPt ? (
                    <>
                      Os artigos assinalados com o selo de <strong>"Pré-encomenda"</strong> são adquiridos a fornecedores
                      após a validação do pedido pelo cliente. A data limite de expedição estimada é expressamente informada
                      antes da confirmação do pagamento (ex.: <em>"Pré-encomenda: envio em X a Y dias úteis"</em>). Caso se verifique
                      qualquer atraso na cadeia de abastecimento superior ao prazo indicado, o cliente tem o direito de rescindir
                      a encomenda de imediato, com reembolso integral e sem custos pelo mesmo método de pagamento.
                    </>
                  ) : (
                    <>
                      Pre-order items are acquired from European distributors upon order confirmation. The estimated delivery
                      window is shown before payment. Customers may cancel and receive an immediate 100% refund in case of supplier delays.
                    </>
                  )}
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt ? '5. Reposição Automática (Subscrição de 60 Dias) & Cancelamento com 1 Clique' : '5. 60-Day Replenishment & 1-Click Cancellation'}
                </h4>
                <p>
                  {isPt ? (
                    <>
                      A adesão à Reposição Automática é estritamente <strong>voluntária e expressa</strong> (caixa de seleção
                      nunca pré-marcada). O cliente beneficia de <strong>15% de desconto</strong> sobre o preço regular enquanto a subscrição
                      se mantiver ativa, sendo a cobrança renovada periodicamente a cada 60 dias. O cliente receberá um
                      <strong> aviso prévio obrigatório por correio eletrónico com 5 dias de antecedência</strong> em relação a cada nova cobrança.
                      É garantido o direito de cancelamento da subscrição <strong>a qualquer momento, com 1 clique</strong>, sem penalizações,
                      períodos de fidelização ou encargos adicionais, através da ligação incluída no email de aviso ou no portal de encomendas da loja.
                    </>
                  ) : (
                    <>
                      Replenishment is strictly opt-in (never pre-checked) with a 15% discount renewed every 60 days. Customers
                      receive a mandatory notice 5 days before each billing. 1-click cancellation is available at any time without fees.
                    </>
                  )}
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '4. Alcance Cosmético & Conformidade (Regulamento CE n.º 1223/2009)'
                    : '4. Cosmetic Scope & EU Regulation (EC) No 1223/2009'}
                </h4>
                <p>{isPt ? COSMETIC_LEGAL_DISCLAIMER_PT : COSMETIC_LEGAL_DISCLAIMER_EN}</p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '5. Resolução Alternativa de Litígios (Lei n.º 144/2015) & Livro de Reclamações'
                    : '5. Alternative Dispute Resolution (ADR) & Official Complaints Book'}
                </h4>
                <p>
                  {isPt ? (
                    <>
                      Em caso de litígio de consumo, o consumidor pode recorrer ao{' '}
                      <strong>{COMPANY_LEGAL_INFO.ralEntity}</strong> (
                      <a
                        href={COMPANY_LEGAL_INFO.ralUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#C9A96E] underline underline-offset-4"
                      >
                        www.cniacc.pt
                      </a>
                      ), ao Portal do Consumidor (
                      <a
                        href={COMPANY_LEGAL_INFO.consumerPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#C9A96E] underline underline-offset-4"
                      >
                        www.consumidor.gov.pt
                      </a>
                      ) ou utilizar o{' '}
                      <a
                        href={COMPANY_LEGAL_INFO.complaintsBookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#C9A96E] underline underline-offset-4"
                      >
                        Livro de Reclamações Eletrónico (www.livroreclamacoes.pt)
                      </a>
                      .
                    </>
                  ) : (
                    <>
                      Consumers in Portugal may refer disputes to <strong>{COMPANY_LEGAL_INFO.ralEntity}</strong> (
                      <a
                        href={COMPANY_LEGAL_INFO.ralUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#C9A96E] underline underline-offset-4"
                      >
                        www.cniacc.pt
                      </a>
                      ) or submit a formal complaint via the official{' '}
                      <a
                        href={COMPANY_LEGAL_INFO.complaintsBookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#C9A96E] underline underline-offset-4"
                      >
                        Electronic Complaints Book (www.livroreclamacoes.pt)
                      </a>
                      .
                    </>
                  )}
                </p>
              </section>
            </>
          )}

          {activeModal === 'returns' && (
            <>
              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '1. Direito de Livre Resolução — Prazo de 14 Dias (DL n.º 24/2014)'
                    : '1. 14-Day Statutory Right of Withdrawal (Decree-Law 24/2014)'}
                </h4>
                <p>
                  {isPt ? (
                    <>
                      Nos termos do artigo 10.º do Decreto-Lei n.º 24/2014, de 14 de fevereiro (contratos celebrados à
                      distância), o consumidor dispõe de um prazo de{' '}
                      <strong className="tabular-nums">14 dias seguidos</strong> a contar do dia em que adquire a posse
                      física dos bens para resolver livremente o contrato, sem necessidade de indicar qualquer motivo e
                      sem custos adicionais além dos custos diretos de devolução do artigo.
                    </>
                  ) : (
                    <>
                      Under Portuguese Decree-Law No. 24/2014 and Directive 2011/83/EU, you have{' '}
                      <strong className="tabular-nums">14 calendar days</strong> from physical receipt of your order to
                      withdraw from the contract without stating any reason.
                    </>
                  )}
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '2. Condição de Higiene e Selagem em Produtos Cosméticos (Art. 17.º DL n.º 24/2014)'
                    : '2. Cosmetic Hygiene & Intact Safety Seal Condition'}
                </h4>
                <p>
                  {isPt ? (
                    <>
                      Por motivos estritos de proteção da saúde e de higiene (artigo 17.º, n.º 1, alínea e) do
                      Decreto-Lei n.º 24/2014), apenas são elegíveis para livre resolução os produtos cosméticos que se
                      encontrem <strong>rigorosamente selados, nunca abertos, sem sinais de uso</strong> e acondicionados
                      na respetiva caixa original intacta. Produtos cujo selo de segurança tenha sido violado após a
                      entrega não podem ser devolvidos ao abrigo da livre resolução.
                    </>
                  ) : (
                    <>
                      For health protection and hygiene reasons (Article 17(1)(e) of Decree-Law 24/2014), cosmetic
                      products are only eligible for return if they remain{' '}
                      <strong>unopened, unused, with their factory hygiene seal intact</strong> inside original
                      packaging.
                    </>
                  )}
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '3. Artigos Danificados ou Falta de Conformidade (DL n.º 84/2021)'
                    : '3. Damaged Items or Lack of Conformity (Decree-Law 84/2021)'}
                </h4>
                <p>
                  {isPt ? (
                    <>
                      Caso receba um produto danificado durante o transporte, trocado ou com defeito de fabrico,
                      contacte-nos através de{' '}
                      <a
                        href={`mailto:${COMPANY_LEGAL_INFO.supportEmail}`}
                        className="text-[#C9A96E] underline underline-offset-4 font-['JetBrains_Mono']"
                      >
                        {COMPANY_LEGAL_INFO.supportEmail}
                      </a>{' '}
                      indicando o número da encomenda e fotografia da embalagem. Nestes casos, assumimos integralmente os
                      custos de recolha, substituição ou reembolso total.
                    </>
                  ) : (
                    <>
                      If an item arrives damaged in transit or defective, notify{' '}
                      <a
                        href={`mailto:${COMPANY_LEGAL_INFO.supportEmail}`}
                        className="text-[#C9A96E] underline underline-offset-4 font-['JetBrains_Mono']"
                      >
                        {COMPANY_LEGAL_INFO.supportEmail}
                      </a>{' '}
                      with your order reference; return shipping and replacement or full refund are covered in full.
                    </>
                  )}
                </p>
              </section>

              <section className="space-y-1.5 p-4 rounded-sm bg-[#171512] border border-[#EAE3D5]/12">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '4. Como Solicitar a Devolução & Prazo de Reembolso'
                    : '4. Return Procedure & Refund Timeline'}
                </h4>
                <ol className="list-decimal pl-5 space-y-1.5 text-xs text-[#D6CFC4]">
                  <li>
                    {isPt ? (
                      <>
                        Envie uma comunicação inequívoca para{' '}
                        <span className="font-['JetBrains_Mono'] text-[#F5F1EA]">
                          {COMPANY_LEGAL_INFO.supportEmail}
                        </span>{' '}
                        com o número da encomenda dentro do prazo legal de 14 dias.
                      </>
                    ) : (
                      <>
                        Email{' '}
                        <span className="font-['JetBrains_Mono'] text-[#F5F1EA]">
                          {COMPANY_LEGAL_INFO.supportEmail}
                        </span>{' '}
                        with your order number within 14 calendar days of delivery.
                      </>
                    )}
                  </li>
                  <li>
                    {isPt
                      ? 'Acondicione o artigo selado na embalagem original e envie-o para a nossa morada registada em Lisboa no prazo de 14 dias após a comunicação.'
                      : 'Pack the sealed item securely in its original box and dispatch to our registered Lisbon address within 14 days.'}
                  </li>
                  <li>
                    {isPt
                      ? 'O reembolso é processado através do mesmo meio de pagamento utilizado na transação inicial no prazo máximo de 14 dias após receção e verificação de integridade do selo.'
                      : 'Refunds are issued to your original payment method within 14 days of receiving and verifying the intact hygiene seal.'}
                  </li>
                </ol>
              </section>
            </>
          )}

          {activeModal === 'about' && (
            <>
              <section className="space-y-2">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '1. Identificação Societária Obrigatória (Art. 10.º DL n.º 7/2004 & Art. 171.º CSC)'
                    : '1. Statutory Company Registration (Portuguese Commercial Law)'}
                </h4>
                <div className="p-4 rounded-sm bg-[#171512] border border-[#EAE3D5]/12 space-y-2 font-['JetBrains_Mono'] text-xs">
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-[#EAE3D5]/8 pb-2">
                    <span className="text-[#8E867B]">{isPt ? 'Marca Comercial' : 'Trade Name'}</span>
                    <span className="text-[#F5F1EA]">{COMPANY_LEGAL_INFO.brandName}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-[#EAE3D5]/8 pb-2">
                    <span className="text-[#8E867B]">{isPt ? 'Denominação Social' : 'Legal Name'}</span>
                    <span className="text-[#F5F1EA]">{COMPANY_LEGAL_INFO.legalName}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-[#EAE3D5]/8 pb-2">
                    <span className="text-[#8E867B]">NIF / NIPC</span>
                    <span className="text-[#F5F1EA] tabular-nums">{COMPANY_LEGAL_INFO.nif}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-[#EAE3D5]/8 pb-2">
                    <span className="text-[#8E867B]">{isPt ? 'Sede / Morada' : 'Registered Address'}</span>
                    <span className="text-[#F5F1EA] sm:text-right">{COMPANY_LEGAL_INFO.address}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-[#EAE3D5]/8 pb-2">
                    <span className="text-[#8E867B]">{isPt ? 'Registo Comercial' : 'Commercial Registry'}</span>
                    <span className="text-[#F5F1EA] sm:text-right">
                      {COMPANY_LEGAL_INFO.commercialRegistry} · Cap. Social {COMPANY_LEGAL_INFO.shareCapital}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                    <span className="text-[#8E867B]">{isPt ? 'Apoio ao Cliente' : 'Customer Care'}</span>
                    <a
                      href={`mailto:${COMPANY_LEGAL_INFO.supportEmail}`}
                      className="text-[#C9A96E] underline underline-offset-4"
                    >
                      {COMPANY_LEGAL_INFO.supportEmail}
                    </a>
                  </div>
                </div>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-semibold uppercase font-['JetBrains_Mono'] text-[11px] tracking-[0.12em] text-[#C9A96E]">
                  {isPt
                    ? '2. Conformidade com o Regulamento (CE) n.º 1223/2009'
                    : '2. Compliance with EU Cosmetics Regulation (EC) No 1223/2009'}
                </h4>
                <p>
                  {isPt ? (
                    <>
                      Selecionamos cosméticos formulados na Coreia do Sul com informação transparente de ingredientes
                      (INCI), modo de utilização, período após abertura (PAO) e precauções de tolerância cutânea. A
                      indicação <strong>Notificado CPNP</strong> é exibida apenas nos produtos cuja referência de
                      notificação CPNP e Pessoa Responsável na União Europeia se encontram verificadas no catálogo.
                    </>
                  ) : (
                    <>
                      Every Korean skincare product features transparent INCI ingredient lists, nominal volume, PAO, and
                      usage precautions. CPNP notification references are displayed strictly when verified alongside a
                      designated EU Responsible Person.
                    </>
                  )}
                </p>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#EAE3D5]/10 bg-[#171512] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-sm bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] font-semibold text-xs uppercase tracking-[0.1em] cursor-pointer transition-colors"
          >
            {isPt ? 'Fechar' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
