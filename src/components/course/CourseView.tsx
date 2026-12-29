import React, { useState, useEffect } from 'react';
import { COURSE_MODULES } from '../../data/courseData';
import { CourseLesson, CourseModule, ViewMode } from '../../types';
import { CourseCalculators } from './CourseCalculators';
import { CourseGlossary } from './CourseGlossary';
import { CourseFinalExam } from './CourseFinalExam';
import { CourseCertificate } from './CourseCertificate';
import { LessonModal } from './LessonModal';
import { BrandLogo } from '../BrandLogo';

interface CourseViewProps {
  onNavigate: (view: ViewMode) => void;
}

export const CourseView: React.FC<CourseViewProps> = ({ onNavigate }) => {
  // Navigation tabs within course
  const [activeTab, setActiveTab] = useState<'modules' | 'calculators' | 'glossary' | 'exam' | 'certificate'>('modules');

  // Persistence of completed lessons
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('seoul_glow_course_completed_lessons');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Final Exam score
  const [examScore, setExamScore] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem('seoul_glow_course_exam_score');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Active lesson modal state
  const [selectedLesson, setSelectedLesson] = useState<CourseLesson | null>(null);
  const [selectedModule, setSelectedModule] = useState<CourseModule | null>(null);
  const [isLessonModalOpen, setIsLessonModalOpen] = useState<boolean>(false);

  // Accordion open/close state for modules
  const [expandedModules, setExpandedModules] = useState<Record<number, boolean>>({ 0: true, 1: true });

  // Calculate total lessons
  const totalLessons = COURSE_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedCount = completedLessons.length;
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const isCertificateUnlocked = progressPercent >= 70 || (examScore !== null && examScore >= 80);

  useEffect(() => {
    try {
      localStorage.setItem('seoul_glow_course_completed_lessons', JSON.stringify(completedLessons));
    } catch (e) {
      console.error(e);
    }
  }, [completedLessons]);

  const handleCompleteLesson = (lessonId: string) => {
    if (!completedLessons.includes(lessonId)) {
      setCompletedLessons((prev) => [...prev, lessonId]);
    }
  };

  const handleExamPassed = (score: number) => {
    setExamScore(score);
    try {
      localStorage.setItem('seoul_glow_course_exam_score', JSON.stringify(score));
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenLesson = (lesson: CourseLesson, mod: CourseModule) => {
    setSelectedLesson(lesson);
    setSelectedModule(mod);
    setIsLessonModalOpen(true);
  };

  const handleNextLesson = () => {
    if (!selectedLesson || !selectedModule) return;
    
    // Find current index in current module
    const currentLessonIdx = selectedModule.lessons.findIndex((l) => l.id === selectedLesson.id);
    if (currentLessonIdx < selectedModule.lessons.length - 1) {
      setSelectedLesson(selectedModule.lessons[currentLessonIdx + 1]);
    } else {
      // Move to next module first lesson
      const currentModuleIdx = COURSE_MODULES.findIndex((m) => m.id === selectedModule.id);
      if (currentModuleIdx < COURSE_MODULES.length - 1) {
        const nextMod = COURSE_MODULES[currentModuleIdx + 1];
        setSelectedModule(nextMod);
        setSelectedLesson(nextMod.lessons[0]);
      } else {
        setIsLessonModalOpen(false);
        setActiveTab('exam');
      }
    }
  };

  const toggleModuleAccordion = (modId: number) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-16">
      {/* Top Hero Banner */}
      <div className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        {/* Subtle Glow Backdrop */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#d4af37]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono tracking-widest uppercase bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30 px-3 py-1 rounded-full font-bold">
                CURSO DE FORMAÇÃO OFICIAL K-BEAUTY
              </span>
              <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full hidden sm:inline">
                Português de Portugal
              </span>
            </div>

            <button
              onClick={() => onNavigate('overview')}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Voltar ao Painel Principal</span>
            </button>
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-['Playfair_Display'] text-[30px] sm:text-[42px] font-bold text-white tracking-tight leading-none">
              SEOUL GLOW: <span className="text-[#d4af37]">Do Zero à Primeira Venda</span>
            </h1>
            <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed font-['Geist']">
              O curso completo e descomplicado para aprender a operar o ecossistema de beleza coreana. Descubra como funciona o comércio de K-Beauty, como validar fornecedores europeus, calcular margens reais e lançar o seu primeiro micro-lote com segurança.
            </p>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-white/5">
              <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-0.5">Dificuldade</span>
              <strong className="text-xs font-semibold text-white">Principiante (Zero Base)</strong>
            </div>
            <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-white/5">
              <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-0.5">Módulos Práticos</span>
              <strong className="text-xs font-semibold text-white">12 Módulos Estruturados</strong>
            </div>
            <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-white/5">
              <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-0.5">Tempo Estimado</span>
              <strong className="text-xs font-semibold text-white">~3 a 4 Horas</strong>
            </div>
            <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-white/5">
              <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-0.5">Certificação</span>
              <strong className="text-xs font-semibold text-[#d4af37]">Certificado Oficial</strong>
            </div>
          </div>

          {/* Progress Tracker Bar */}
          <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-zinc-300 font-medium flex items-center gap-2">
                <span className="material-symbols-outlined text-[#d4af37] text-[16px]">trending_up</span>
                <span>O Seu Progresso Global:</span>
              </span>
              <span className="font-mono text-[#d4af37] font-bold">
                {completedCount} de {totalLessons} Lições ({progressPercent}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#d4af37] to-[#F3E5AB] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Course Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setActiveTab('modules')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'modules'
              ? 'bg-[#d4af37] text-black shadow-md'
              : 'bg-zinc-900/60 text-zinc-400 border border-white/5 hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">menu_book</span>
          <span>1. Plano de Aulas ({COURSE_MODULES.length} Módulos)</span>
        </button>

        <button
          onClick={() => setActiveTab('calculators')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'calculators'
              ? 'bg-[#d4af37] text-black shadow-md'
              : 'bg-zinc-900/60 text-zinc-400 border border-white/5 hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">calculate</span>
          <span>2. Calculadoras de Margem & ROAS</span>
        </button>

        <button
          onClick={() => setActiveTab('glossary')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'glossary'
              ? 'bg-[#d4af37] text-black shadow-md'
              : 'bg-zinc-900/60 text-zinc-400 border border-white/5 hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">auto_stories</span>
          <span>3. Dicionário / Glossário</span>
        </button>

        <button
          onClick={() => setActiveTab('exam')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'exam'
              ? 'bg-[#d4af37] text-black shadow-md'
              : 'bg-zinc-900/60 text-zinc-400 border border-white/5 hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">military_tech</span>
          <span>4. Desafio Final (Exame Prático)</span>
        </button>

        <button
          onClick={() => setActiveTab('certificate')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'certificate'
              ? 'bg-[#d4af37] text-black shadow-md'
              : 'bg-zinc-900/60 text-zinc-400 border border-white/5 hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">workspace_premium</span>
          <span>5. Certificado Oficial</span>
          {isCertificateUnlocked && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          )}
        </button>
      </div>

      {/* Tab 1: Modules Curriculum */}
      {activeTab === 'modules' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-['Playfair_Display'] text-[22px] font-bold text-white">
              Estrutura Curricular (12 Módulos)
            </h3>
            <span className="text-xs text-zinc-400 font-mono">
              Clique em qualquer módulo para expandir ou abrir as lições
            </span>
          </div>

          <div className="space-y-4">
            {COURSE_MODULES.map((moduleItem) => {
              const isExpanded = expandedModules[moduleItem.id];
              const moduleLessonCount = moduleItem.lessons.length;
              const moduleCompletedCount = moduleItem.lessons.filter((l) =>
                completedLessons.includes(l.id)
              ).length;
              const isModuleComplete = moduleLessonCount > 0 && moduleCompletedCount === moduleLessonCount;

              return (
                <div
                  key={moduleItem.id}
                  className="bg-zinc-900/70 border border-white/10 rounded-2xl overflow-hidden shadow-md transition-all hover:border-[#d4af37]/30"
                >
                  {/* Module Header Bar */}
                  <div
                    onClick={() => toggleModuleAccordion(moduleItem.id)}
                    className="p-5 md:p-6 flex items-center justify-between cursor-pointer bg-zinc-950/40 select-none hover:bg-zinc-900/60 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-zinc-800/80 text-[#d4af37] border border-white/10 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[24px]">
                          {moduleItem.icon}
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono uppercase text-[#d4af37] font-semibold tracking-wider">
                            Módulo {moduleItem.id}
                          </span>
                          {isModuleComplete && (
                            <span className="text-[9px] font-mono uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                              Concluído
                            </span>
                          )}
                        </div>
                        <h4 className="font-['Playfair_Display'] text-[17px] md:text-[19px] font-bold text-white">
                          {moduleItem.title}
                        </h4>
                        <p className="text-xs text-zinc-400 font-['Geist'] line-clamp-1">
                          {moduleItem.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <span className="text-[11px] font-mono text-zinc-400 block">
                          {moduleCompletedCount} / {moduleLessonCount} Lições
                        </span>
                      </div>
                      <span className="material-symbols-outlined text-zinc-400 text-[22px] transition-transform duration-300">
                        {isExpanded ? 'expand_less' : 'expand_more'}
                      </span>
                    </div>
                  </div>

                  {/* Expanded Lessons List */}
                  {isExpanded && (
                    <div className="p-4 md:p-6 border-t border-white/5 bg-zinc-950/20 space-y-3">
                      <p className="text-xs text-zinc-400 mb-4 italic leading-relaxed">
                        {moduleItem.description}
                      </p>

                      <div className="grid grid-cols-1 gap-3">
                        {moduleItem.lessons.map((lesson) => {
                          const isCompleted = completedLessons.includes(lesson.id);

                          return (
                            <div
                              key={lesson.id}
                              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                                isCompleted
                                  ? 'bg-zinc-900/90 border-emerald-500/30'
                                  : 'bg-zinc-900/40 border-white/5 hover:border-white/15'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-mono font-bold ${
                                    isCompleted
                                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                      : 'bg-zinc-800 text-zinc-400'
                                  }`}
                                >
                                  {isCompleted ? (
                                    <span className="material-symbols-outlined text-[16px]">check</span>
                                  ) : (
                                    lesson.lessonNumber
                                  )}
                                </div>

                                <div>
                                  <h5 className="font-['Playfair_Display'] text-[15px] font-bold text-white">
                                    {lesson.title}
                                  </h5>
                                  <p className="text-xs text-zinc-400 line-clamp-1">
                                    {lesson.objective}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 self-end sm:self-center">
                                <span className="text-[11px] font-mono text-zinc-500 flex items-center gap-1">
                                  <span className="material-symbols-outlined text-[14px]">schedule</span>
                                  <span>{lesson.estimatedMinutes} min</span>
                                </span>

                                <button
                                  onClick={() => handleOpenLesson(lesson, moduleItem)}
                                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                                    isCompleted
                                      ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                                      : 'bg-[#d4af37] text-black hover:bg-[#c5a028] shadow-xs'
                                  }`}
                                >
                                  <span>{isCompleted ? 'Rever Lição' : 'Começar Lição'}</span>
                                  <span className="material-symbols-outlined text-[14px]">
                                    arrow_forward
                                  </span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Financial & Unit Economics Calculators */}
      {activeTab === 'calculators' && <CourseCalculators />}

      {/* Tab 3: Glossary */}
      {activeTab === 'glossary' && <CourseGlossary />}

      {/* Tab 4: Final Practical Exam */}
      {activeTab === 'exam' && (
        <CourseFinalExam
          onExamPassed={handleExamPassed}
          savedScore={examScore}
        />
      )}

      {/* Tab 5: Official Certificate */}
      {activeTab === 'certificate' && (
        <CourseCertificate
          isUnlocked={isCertificateUnlocked}
          score={examScore || progressPercent}
        />
      )}

      {/* Interactive Lesson Reader Modal */}
      <LessonModal
        isOpen={isLessonModalOpen}
        lesson={selectedLesson}
        moduleData={selectedModule}
        onClose={() => setIsLessonModalOpen(false)}
        onCompleteLesson={handleCompleteLesson}
        onNextLesson={handleNextLesson}
        isCompleted={selectedLesson ? completedLessons.includes(selectedLesson.id) : false}
        onNavigateToScreen={(screen) => onNavigate(screen as ViewMode)}
      />
    </div>
  );
};
