import React, { useState } from 'react';
import { GLOSSARY_TERMS } from '../../data/courseData';
import { GlossaryTerm } from '../../types';

export const CourseGlossary: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  const categories = ['Todos', 'Negócio', 'Cosmética', 'Sourcing', 'Finanças', 'Tecnologia', 'Regulamentação'];

  const filteredTerms = GLOSSARY_TERMS.filter((term: GlossaryTerm) => {
    const matchesCategory = selectedCategory === 'Todos' || term.category === selectedCategory;
    const matchesSearch =
      search === '' ||
      term.term.toLowerCase().includes(search.toLowerCase()) ||
      (term.acronym && term.acronym.toLowerCase().includes(search.toLowerCase())) ||
      term.simpleDefinition.toLowerCase().includes(search.toLowerCase()) ||
      term.seoulGlowExample.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Search and Filters Header */}
      <div className="bg-zinc-900/80 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="font-['Playfair_Display'] text-[24px] font-bold text-white mb-1">
              Dicionário & Glossário de Termos Essenciais
            </h3>
            <p className="text-xs text-zinc-400 font-['Geist']">
              Explicações sem rodeios nem vocabulário complicado para nunca ficar com dúvidas operacionais.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-zinc-400 text-[18px]">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar termo (ex: B2B, MOQ, Landed Cost)..."
              className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#d4af37] focus:outline-none font-['Geist']"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#d4af37] text-black font-semibold shadow-xs'
                  : 'bg-zinc-800/80 text-zinc-400 border border-white/5 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Terms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredTerms.map((item, idx) => (
          <div
            key={idx}
            className="bg-zinc-900/60 border border-white/10 hover:border-[#d4af37]/40 rounded-2xl p-6 transition-all shadow-md flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <h4 className="font-['Playfair_Display'] text-[18px] font-bold text-white group-hover:text-[#d4af37] transition-colors">
                  {item.term}
                </h4>
                <span className="text-[10px] font-mono uppercase bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded border border-white/10 shrink-0">
                  {item.category}
                </span>
              </div>

              <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                {item.simpleDefinition}
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-white/5">
              <div className="p-3 rounded-xl bg-zinc-950/70 border border-white/5 text-[11px] text-zinc-400">
                <strong className="text-[#d4af37] block font-mono uppercase text-[9.5px] tracking-wider mb-1">
                  Exemplo no Seoul Glow:
                </strong>
                {item.seoulGlowExample}
              </div>

              {item.cautionNote && (
                <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-800/30 text-[10.5px] text-amber-300/90 flex items-start gap-2">
                  <span className="material-symbols-outlined text-[15px] shrink-0 mt-0.5">warning</span>
                  <span>{item.cautionNote}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredTerms.length === 0 && (
        <div className="text-center py-16 bg-zinc-900/30 rounded-2xl border border-white/5">
          <span className="material-symbols-outlined text-[40px] text-zinc-600 mb-2">search_off</span>
          <p className="text-sm text-zinc-400">Nenhum termo encontrado com a pesquisa "{search}".</p>
        </div>
      )}
    </div>
  );
};
