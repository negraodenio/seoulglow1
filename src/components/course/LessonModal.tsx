import React, { useState } from 'react';
import { CourseLesson, CourseModule } from '../../types';

interface LessonModalProps {
  lesson: CourseLesson | null;
  moduleData: CourseModule | null;
  isOpen: boolean;
  onClose: () => void;
  onCompleteLesson: (lessonId: string) => void;
  onNextLesson?: () => void;
  isCompleted: boolean;
  onNavigateToScreen?: (screen: string) => void;
}

export const LessonModal: React.FC<LessonModalProps> = ({
  lesson,
  moduleData,
  isOpen,
  onClose,
  onCompleteLesson,
  onNextLesson,
  isCompleted,
  onNavigateToScreen,
}) => {
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<string, string>>({});
  const [showQuizFeedback, setShowQuizFeedback] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'content' | 'quiz'>('content');

  if (!isOpen || !lesson || !moduleData) return null;

  const quiz = lesson.quiz || [];

  const handleSelectQuizOption = (questionId: string, optionId: string) => {
    setSelectedQuizAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleFinishQuiz = () => {
    setShowQuizFeedback(true);
    // If all questions are answered or no quiz, mark lesson as completed
    const allAnswered = quiz.length === 0 || quiz.every((q) => selectedQuizAnswers[q.id]);
    if (allAnswered) {
      onCompleteLesson(lesson.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-zinc-900 border border-white/10 rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl animate-scaleIn relative overflow-hidden">
        {/* Top Header */}
        <div className="p-5 md:p-6 border-b border-white/10 flex items-center justify-between bg-zinc-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30 flex items-center justify-center font-mono font-bold text-xs">
              M{moduleData.id}.{lesson.lessonNumber}
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-[#d4af37] tracking-wider font-semibold">
                {moduleData.title}
              </span>
              <h3 className="font-['Playfair_Display'] text-[18px] md:text-[20px] font-bold text-white leading-tight">
                {lesson.title}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-white/10 bg-zinc-950/40 px-6">
          <button
            onClick={() => setActiveTab('content')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'content'
                ? 'border-[#d4af37] text-white'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">menu_book</span>
            <span>Lição & Exemplos</span>
          </button>
          <button
            onClick={() => setActiveTab('quiz')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'quiz'
                ? 'border-[#d4af37] text-white'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">quiz</span>
            <span>{quiz.length > 0 ? `Mini-Quiz (${quiz.length} Questões)` : 'Validação Prática'}</span>
            {isCompleted && (
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            )}
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1 space-y-6 text-zinc-300 font-['Geist'] text-xs md:text-sm">
          {activeTab === 'content' ? (
            <div className="space-y-6">
              {/* Objective Box */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-white/10 flex items-start gap-3">
                <span className="material-symbols-outlined text-[#d4af37] text-[20px] shrink-0 mt-0.5">
                  flag
                </span>
                <div>
                  <strong className="text-white block font-mono text-[11px] uppercase tracking-wider mb-1">
                    Objetivo desta lição:
                  </strong>
                  <p className="text-zinc-300">{lesson.objective}</p>
                </div>
              </div>

              {/* Explanations */}
              <div className="space-y-3">
                {lesson.explanation.map((para, pIdx) => (
                  <p key={pIdx} className="leading-relaxed text-zinc-200">
                    {para}
                  </p>
                ))}
              </div>

              {/* Real World Example Card */}
              <div className="p-5 rounded-2xl bg-zinc-950/70 border border-white/10 relative overflow-hidden">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block mb-1 font-semibold">
                  Exemplo Simples da Vida Real:
                </span>
                <h5 className="font-['Playfair_Display'] text-[16px] font-bold text-white mb-2">
                  {lesson.realWorldExample.title}
                </h5>
                <p className="text-zinc-300 leading-relaxed">
                  {lesson.realWorldExample.description}
                </p>
              </div>

              {/* Seoul Glow Example Card */}
              <div className="p-5 rounded-2xl bg-[#d4af37]/5 border border-[#d4af37]/20 relative">
                <span className="text-[10px] font-mono text-[#d4af37] uppercase tracking-widest block mb-1 font-bold">
                  Como funciona no Seoul Glow:
                </span>
                <h5 className="font-['Playfair_Display'] text-[16px] font-bold text-white mb-2">
                  {lesson.seoulGlowExample.title}
                </h5>
                <p className="text-zinc-300 leading-relaxed mb-3">
                  {lesson.seoulGlowExample.description}
                </p>
                {lesson.seoulGlowExample.screenTarget && onNavigateToScreen && (
                  <button
                    onClick={() => {
                      onClose();
                      onNavigateToScreen(lesson.seoulGlowExample.screenTarget!);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#d4af37] text-black font-semibold text-xs hover:bg-[#c5a028] transition-all cursor-pointer shadow-xs"
                  >
                    <span>Experimentar na Plataforma</span>
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </button>
                )}
              </div>

              {/* Common Mistake Box */}
              <div className="p-4 rounded-xl bg-red-950/20 border border-red-800/30 flex items-start gap-3">
                <span className="material-symbols-outlined text-red-400 text-[20px] shrink-0 mt-0.5">
                  error_outline
                </span>
                <div>
                  <strong className="text-red-400 block font-mono text-[11px] uppercase tracking-wider mb-1">
                    Erro Comum a Evitar:
                  </strong>
                  <p className="text-zinc-300 mb-1">{lesson.commonMistake.mistake}</p>
                  <p className="text-emerald-400/90 text-xs">
                    <strong>Solução Seoul Glow:</strong> {lesson.commonMistake.solution}
                  </p>
                </div>
              </div>

              {/* Key Takeaway */}
              <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/30 flex items-start gap-3">
                <span className="material-symbols-outlined text-emerald-400 text-[20px] shrink-0 mt-0.5">
                  lightbulb
                </span>
                <div>
                  <strong className="text-emerald-400 block font-mono text-[11px] uppercase tracking-wider mb-1">
                    Regra de Ouro:
                  </strong>
                  <p className="text-zinc-200">{lesson.keyTakeaway}</p>
                </div>
              </div>
            </div>
          ) : (
            /* Mini-Quiz Tab */
            <div className="space-y-6">
              {quiz.length === 0 ? (
                <div className="p-8 rounded-2xl bg-zinc-950/80 border border-white/10 text-center space-y-4">
                  <span className="material-symbols-outlined text-[#d4af37] text-[36px]">
                    task_alt
                  </span>
                  <h4 className="font-['Playfair_Display'] text-[18px] font-bold text-white">
                    Lição Teórico-Prática Concluída
                  </h4>
                  <p className="text-zinc-300 text-xs max-w-md mx-auto leading-relaxed">
                    Esta lição foi estruturada com foco na aplicação prática no sistema Seoul Glow. Clique no botão abaixo para registar o seu progresso.
                  </p>
                  <button
                    onClick={() => {
                      onCompleteLesson(lesson.id);
                      setShowQuizFeedback(true);
                    }}
                    className="px-6 py-2.5 bg-[#d4af37] hover:bg-[#c5a028] text-black font-semibold rounded-xl text-xs transition-all cursor-pointer shadow-md"
                  >
                    Marcar como Concluída
                  </button>
                </div>
              ) : (
                quiz.map((q, qIdx) => {
                  const selected = selectedQuizAnswers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                          {qIdx + 1}
                        </span>
                        <h5 className="font-['Playfair_Display'] text-[16px] font-bold text-white">
                          {q.question}
                        </h5>
                      </div>

                      <div className="space-y-2 pt-2">
                        {q.options.map((opt) => {
                          const isChosen = selected === opt.id;
                          let optionStyle = 'bg-zinc-900 border-white/5 text-zinc-300 hover:border-white/20';

                          if (showQuizFeedback) {
                            if (opt.isCorrect) {
                              optionStyle = 'bg-emerald-950/50 border-emerald-500 text-emerald-300 font-semibold';
                            } else if (isChosen && !opt.isCorrect) {
                              optionStyle = 'bg-red-950/50 border-red-500 text-red-300';
                            }
                          } else if (isChosen) {
                            optionStyle = 'bg-[#d4af37]/15 border-[#d4af37] text-white font-semibold';
                          }

                          return (
                            <button
                              key={opt.id}
                              onClick={() => !showQuizFeedback && handleSelectQuizOption(q.id, opt.id)}
                              className={`w-full text-left p-3 rounded-xl border text-xs transition-all cursor-pointer flex items-center justify-between ${optionStyle}`}
                            >
                              <span>{opt.text}</span>
                              {showQuizFeedback && opt.isCorrect && (
                                <span className="material-symbols-outlined text-emerald-400 text-[18px]">
                                  check_circle
                                </span>
                              )}
                              {showQuizFeedback && isChosen && !opt.isCorrect && (
                                <span className="material-symbols-outlined text-red-400 text-[18px]">
                                  cancel
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {showQuizFeedback && selected && (
                        <div className="p-3 rounded-xl bg-zinc-900 border border-white/5 text-xs text-zinc-300 mt-2">
                          {q.options.find((opt) => opt.id === selected)?.explanation}
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {quiz.length > 0 && !showQuizFeedback && (
                <div className="text-center pt-2">
                  <button
                    onClick={handleFinishQuiz}
                    disabled={Object.keys(selectedQuizAnswers).length < quiz.length}
                    className={`px-6 py-2.5 rounded-full font-semibold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                      Object.keys(selectedQuizAnswers).length === quiz.length
                        ? 'bg-[#d4af37] text-black hover:bg-[#c5a028]'
                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    Verificar Respostas
                  </button>
                </div>
              )}

              {showQuizFeedback && (
                <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-800/40 text-center space-y-2">
                  <span className="material-symbols-outlined text-emerald-400 text-[28px]">
                    check_circle
                  </span>
                  <h5 className="font-bold text-white text-sm">Lição Concluída com Sucesso!</h5>
                  <p className="text-xs text-zinc-300">
                    O seu progresso foi guardado automaticamente.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 md:p-5 border-t border-white/10 bg-zinc-950 flex items-center justify-between">
          <button
            onClick={() => {
              if (activeTab === 'content') {
                setActiveTab('quiz');
              } else {
                setActiveTab('content');
              }
            }}
            className="px-4 py-2 rounded-xl border border-white/10 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            {activeTab === 'content' ? 'Fazer Mini-Quiz' : 'Voltar ao Conteúdo'}
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                onCompleteLesson(lesson.id);
                onClose();
              }}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-medium cursor-pointer"
            >
              Concluir & Fechar
            </button>

            {onNextLesson && (
              <button
                onClick={() => {
                  onCompleteLesson(lesson.id);
                  onNextLesson();
                }}
                className="px-5 py-2 bg-[#d4af37] hover:bg-[#c5a028] text-black font-semibold rounded-xl text-xs transition-all shadow-md cursor-pointer flex items-center gap-1"
              >
                <span>Próxima Lição</span>
                <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
