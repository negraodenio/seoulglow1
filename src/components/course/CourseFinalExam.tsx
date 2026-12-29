import React, { useState } from 'react';
import { FINAL_EXAM_QUESTIONS, FINAL_EXAM_SCENARIO } from '../../data/courseData';
import { QuizOption } from '../../types';

interface CourseFinalExamProps {
  onExamPassed: (score: number) => void;
  savedScore: number | null;
}

export const CourseFinalExam: React.FC<CourseFinalExamProps> = ({
  onExamPassed,
  savedScore,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState<boolean>(savedScore !== null);
  const [finalScore, setFinalScore] = useState<number>(savedScore || 0);

  const handleSelectOption = (questionId: string, optionId: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleFinishExam = () => {
    let correctCount = 0;
    FINAL_EXAM_QUESTIONS.forEach((q) => {
      const selected = selectedAnswers[q.id];
      const correct = q.options.find((opt) => opt.isCorrect);
      if (selected && correct && selected === correct.id) {
        correctCount += 1;
      }
    });

    const scorePercentage = Math.round((correctCount / FINAL_EXAM_QUESTIONS.length) * 100);
    setFinalScore(scorePercentage);
    setShowResults(true);

    if (scorePercentage >= 80) {
      onExamPassed(scorePercentage);
    }
  };

  const handleRetake = () => {
    setSelectedAnswers({});
    setShowResults(false);
    setCurrentStep(0);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40 flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">verified</span>
          </div>
          <div>
            <h3 className="font-['Playfair_Display'] text-[24px] md:text-[28px] font-bold text-white">
              Desafio Prático Final: Avaliação da Primeira Compra
            </h3>
            <p className="text-xs text-zinc-400 font-['Geist']">
              Analise uma oportunidade simulada real de mercado e demonstre a sua autonomia como operador Seoul Glow.
            </p>
          </div>
        </div>
      </div>

      {/* Scenario Dossier Card */}
      <div className="bg-zinc-900/80 border border-white/10 rounded-2xl p-6 md:p-7 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#d4af37] text-[18px]">folder_open</span>
            <h4 className="font-['Playfair_Display'] text-[18px] font-bold text-white">
              Dossiê do Produto Simulado (Caso de Estudo)
            </h4>
          </div>
          <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded-full border border-blue-500/30 font-bold">
            EXEMPLO DIDÁTICO REALISTA
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="p-3 bg-zinc-950 rounded-xl border border-white/5">
            <span className="text-zinc-500 block mb-1">Produto & Categoria:</span>
            <strong className="text-white text-sm">{FINAL_EXAM_SCENARIO.productName}</strong>
          </div>
          <div className="p-3 bg-zinc-950 rounded-xl border border-white/5">
            <span className="text-zinc-500 block mb-1">Fornecedor & Localização:</span>
            <strong className="text-white text-sm">{FINAL_EXAM_SCENARIO.supplier}</strong>
          </div>
          <div className="p-3 bg-zinc-950 rounded-xl border border-white/5">
            <span className="text-zinc-500 block mb-1">Conformidade Europeia:</span>
            <strong className="text-emerald-400 text-sm">{FINAL_EXAM_SCENARIO.cpnpStatus}</strong>
          </div>
          <div className="p-3 bg-zinc-950 rounded-xl border border-white/5">
            <span className="text-zinc-500 block mb-1">Preço Grossista / Unidade:</span>
            <strong className="text-[#d4af37] text-sm">{FINAL_EXAM_SCENARIO.wholesalePrice.toFixed(2)} € (MOQ: {FINAL_EXAM_SCENARIO.moq} un.)</strong>
          </div>
          <div className="p-3 bg-zinc-950 rounded-xl border border-white/5">
            <span className="text-zinc-500 block mb-1">Custos Unitários (Portes + Embalagem):</span>
            <strong className="text-white text-sm">{(FINAL_EXAM_SCENARIO.shippingPerUnit + FINAL_EXAM_SCENARIO.packagingPerUnit).toFixed(2)} €</strong>
          </div>
          <div className="p-3 bg-zinc-950 rounded-xl border border-white/5">
            <span className="text-zinc-500 block mb-1">PVP Sugerido / Anúncio Estimado:</span>
            <strong className="text-white text-sm">{FINAL_EXAM_SCENARIO.recommendedPVP.toFixed(2)} € (CAC: {FINAL_EXAM_SCENARIO.estimatedCAC.toFixed(2)} €)</strong>
          </div>
        </div>
      </div>

      {/* Interactive Exam Questions or Results View */}
      {!showResults ? (
        <div className="space-y-6">
          {FINAL_EXAM_QUESTIONS.map((q, idx) => {
            const selectedOpt = selectedAnswers[q.id];
            return (
              <div
                key={q.id}
                className="bg-zinc-900/60 border border-white/10 rounded-2xl p-6 md:p-7 shadow-lg space-y-4"
              >
                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    {q.scenario && (
                      <p className="text-xs text-zinc-400 font-mono mb-1">{q.scenario}</p>
                    )}
                    <h5 className="font-['Playfair_Display'] text-[17px] font-bold text-white leading-snug">
                      {q.question}
                    </h5>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 pl-10">
                  {q.options.map((opt: QuizOption) => {
                    const isSelected = selectedOpt === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleSelectOption(q.id, opt.id)}
                        className={`w-full text-left p-3.5 rounded-xl text-xs font-['Geist'] transition-all cursor-pointer flex items-center justify-between border ${
                          isSelected
                            ? 'bg-[#d4af37]/15 border-[#d4af37] text-white shadow-xs font-semibold'
                            : 'bg-zinc-950/60 border-white/5 text-zinc-300 hover:bg-zinc-800/80 hover:border-white/20'
                        }`}
                      >
                        <span>{opt.text}</span>
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                            isSelected ? 'border-[#d4af37] bg-[#d4af37]' : 'border-zinc-600'
                          }`}
                        >
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-black" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="text-center pt-4">
            <button
              onClick={handleFinishExam}
              disabled={Object.keys(selectedAnswers).length < FINAL_EXAM_QUESTIONS.length}
              className={`px-8 py-3.5 rounded-full font-semibold text-xs tracking-wider uppercase transition-all shadow-xl cursor-pointer ${
                Object.keys(selectedAnswers).length === FINAL_EXAM_QUESTIONS.length
                  ? 'bg-[#d4af37] text-black hover:bg-[#c5a028] shadow-[0_0_20px_rgba(212,175,55,0.25)]'
                  : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              }`}
            >
              Submeter Avaliação e Ver Resultados
            </button>
            {Object.keys(selectedAnswers).length < FINAL_EXAM_QUESTIONS.length && (
              <p className="text-[11px] text-zinc-500 mt-2 font-mono">
                Responda a todas as {FINAL_EXAM_QUESTIONS.length} perguntas para concluir o exame.
              </p>
            )}
          </div>
        </div>
      ) : (
        /* Results View */
        <div className="bg-zinc-900/90 border border-white/10 rounded-2xl p-8 text-center space-y-6 animate-scaleIn">
          <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center border shadow-2xl bg-zinc-950 border-[#d4af37]/40">
            <span
              className={`material-symbols-outlined text-[32px] ${
                finalScore >= 80 ? 'text-[#d4af37]' : 'text-amber-400'
              }`}
            >
              {finalScore >= 80 ? 'military_tech' : 'refresh'}
            </span>
          </div>

          <div>
            <h4 className="font-['Playfair_Display'] text-[28px] font-bold text-white mb-2">
              {finalScore >= 80 ? 'Parabéns! Foi Aprovado com Sucesso!' : 'Quase lá! Reveja o conteúdo e repita'}
            </h4>
            <p className="text-sm text-zinc-400 max-w-md mx-auto">
              {finalScore >= 80
                ? `Obteve uma pontuação de ${finalScore}%. Demonstrou domínio do vocabulário, fórmulas de margem e regras de segurança do Seoul Glow.`
                : `Obteve ${finalScore}% (mínimo exigido: 80%). Reveja os módulos de margem e fornecedores e tente novamente.`}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-zinc-950 border border-white/10 max-w-sm mx-auto font-mono text-xs text-zinc-300">
            <span>Pontuação Final: </span>
            <strong className={`text-lg font-bold ${finalScore >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {finalScore}%
            </strong>
          </div>

          <div className="flex justify-center gap-4 pt-2">
            <button
              onClick={handleRetake}
              className="px-6 py-2.5 rounded-full border border-white/10 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Repetir Avaliação
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
