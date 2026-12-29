import React, { useState } from 'react';
import { BrandLogo } from '../BrandLogo';

interface CourseCertificateProps {
  isUnlocked: boolean;
  score: number;
}

export const CourseCertificate: React.FC<CourseCertificateProps> = ({
  isUnlocked,
  score,
}) => {
  const [studentName, setStudentName] = useState<string>('Operador Certificado');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const currentDate = new Date().toLocaleDateString('pt-PT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const certificateId = `SG-CERT-${Math.floor(100000 + Math.random() * 900000)}`;

  const handlePrint = () => {
    window.print();
  };

  if (!isUnlocked) {
    return (
      <div className="bg-zinc-900/60 border border-white/10 rounded-2xl p-12 text-center max-w-xl mx-auto space-y-4 animate-fadeIn">
        <div className="w-16 h-16 rounded-full bg-zinc-800 text-zinc-500 flex items-center justify-center mx-auto border border-white/5">
          <span className="material-symbols-outlined text-[32px]">lock</span>
        </div>
        <h3 className="font-['Playfair_Display'] text-[24px] font-bold text-white">
          Certificado de Conclusão Bloqueado
        </h3>
        <p className="text-xs text-zinc-400 leading-relaxed font-['Geist']">
          Para desbloquear o seu certificado oficial, conclua todos os 12 módulos do curso e alcance pelo menos <strong>80% de pontuação</strong> no Desafio Prático Final.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fadeIn">
      {/* Action bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-zinc-900/80 border border-white/10 rounded-2xl p-4 md:p-6 backdrop-blur-xl">
        <div>
          <h4 className="font-['Playfair_Display'] text-[18px] font-bold text-white">
            O Seu Certificado Oficial Está Pronto!
          </h4>
          <p className="text-xs text-zinc-400 font-['Geist']">
            Personalize com o seu nome completo e imprima ou guarde em formato PDF.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isEditing ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="bg-zinc-950 border border-[#d4af37] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                placeholder="Insira o seu nome..."
              />
              <button
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 bg-[#d4af37] text-black font-semibold text-xs rounded-lg cursor-pointer"
              >
                Guardar
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="px-3.5 py-1.5 border border-white/10 hover:bg-zinc-800 text-zinc-300 text-xs rounded-lg transition-colors cursor-pointer"
            >
              Editar Nome
            </button>
          )}

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#d4af37] text-black font-semibold text-xs rounded-xl hover:bg-[#c5a028] transition-all shadow-md cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">print</span>
            <span>Imprimir / Descarregar PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Certificate Frame */}
      <div
        id="official-certificate-frame"
        className="bg-[#0c0c0e] text-white border-8 border-double border-[#d4af37]/60 rounded-3xl p-8 md:p-14 relative overflow-hidden shadow-2xl"
        style={{
          backgroundImage: 'radial-gradient(circle at center, rgba(212,175,55,0.06) 0%, transparent 70%)',
        }}
      >
        {/* Corner Accents */}
        <div className="absolute top-3 left-3 w-8 h-8 border-t-2 border-l-2 border-[#d4af37]" />
        <div className="absolute top-3 right-3 w-8 h-8 border-t-2 border-r-2 border-[#d4af37]" />
        <div className="absolute bottom-3 left-3 w-8 h-8 border-b-2 border-l-2 border-[#d4af37]" />
        <div className="absolute bottom-3 right-3 w-8 h-8 border-b-2 border-r-2 border-[#d4af37]" />

        <div className="text-center space-y-6 max-w-2xl mx-auto relative z-10">
          {/* Brand Header */}
          <div className="flex justify-center">
            <BrandLogo variant="primary" size="lg" showSubtitle={true} />
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-mono tracking-[0.3em] uppercase text-[#d4af37] font-bold">
              CERTIFICADO DE FORMAÇÃO EM COMÉRCIO K-BEAUTY
            </span>
            <h2 className="font-['Playfair_Display'] text-[28px] md:text-[34px] font-bold text-white tracking-wide">
              Do Zero à Primeira Venda
            </h2>
          </div>

          <p className="text-xs text-zinc-400 font-['Geist'] leading-relaxed">
            Certifica-se formalmente que o(a) formando(a)
          </p>

          {/* Student Name */}
          <div className="py-2 border-b-2 border-[#d4af37]/40 max-w-md mx-auto">
            <span className="font-['Playfair_Display'] text-[26px] md:text-[32px] font-bold text-[#F3E5AB]">
              {studentName}
            </span>
          </div>

          <p className="text-xs text-zinc-300 font-['Geist'] leading-relaxed max-w-xl mx-auto">
            concluiu com aproveitamento o currículo completo de 12 módulos de qualificação operacional no ecossistema <strong>SEOUL GLOW</strong>, demonstrando competência prática em sourcing de distribuidores B2B, análise de conformidade europeia (CPNP), cálculo de margens unitárias e execução de micro-lotes de stock.
          </p>

          {/* Verification Badges and Signatures Footer */}
          <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end border-t border-white/10 text-xs">
            <div className="text-center sm:text-left">
              <span className="text-[10px] font-mono text-zinc-500 block uppercase">Data de Emissão:</span>
              <strong className="text-zinc-300 font-mono">{currentDate}</strong>
            </div>

            {/* Gold Seal Center */}
            <div className="flex flex-col items-center justify-center">
              <div className="w-14 h-14 rounded-full border-2 border-dashed border-[#d4af37] flex items-center justify-center bg-black/80 shadow-[0_0_15px_rgba(212,175,55,0.2)]">
                <span className="material-symbols-outlined text-[#d4af37] text-[24px]">verified</span>
              </div>
              <span className="text-[9px] font-mono text-[#d4af37] mt-1 tracking-widest uppercase font-bold">
                SELO DE APROVAÇÃO
              </span>
            </div>

            <div className="text-center sm:text-right">
              <span className="text-[10px] font-mono text-zinc-500 block uppercase">Código de Verificação:</span>
              <strong className="text-zinc-300 font-mono">{certificateId}</strong>
            </div>
          </div>

          <p className="text-[9.5px] text-zinc-500 italic pt-2">
            Este certificado atesta a conclusão pedagógica do curso de iniciação na plataforma Seoul Glow e não constitui licença profissional regulada.
          </p>
        </div>
      </div>
    </div>
  );
};
