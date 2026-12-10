import React from 'react';
import { Clock, Landmark, Calendar, Award, Globe, Flag, Sparkles } from 'lucide-react';
import { diplomaticMilestones } from '../../data/history';
import { PageHero, PageContainer, HeroStat, cardClass } from '../ui/PageLayout';

export const HistoryPage: React.FC = () => {
  return (
    <div className="animate-in fade-in duration-300">
      <PageHero
        title="História das Relações Bilaterais"
        subtitle="Cronologia diplomática e marcos históricos entre Angola, Espanha e o Principado de Andorra."
        eyebrow="Cronologia Diplomática"
        icon={Landmark}
      >
        <HeroStat icon={Clock}>1977 — 2026</HeroStat>
        <HeroStat icon={Calendar}>{diplomaticMilestones.length} marcos históricos</HeroStat>
      </PageHero>

      <PageContainer>
      {/* TIMELINE INTRODUCTION */}
      <div className={`${cardClass} p-6 sm:p-8`}>
        <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Flag className="w-5 h-5 text-[#e02419]" />
          <span>Uma Parceria Estratégica Forjada no Diálogo e Fraternidade</span>
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Desde o reconhecimento recíproco e estabelecimento dos laços formais em 1977, Angola e Espanha construíram pontes duradouras fundadas no respeito mútuo, na cooperação económica, no intercâmbio científico e na fraternidade entre os seus cidadãos. Conheça os principais marcos desta trajetória histórica.
        </p>
      </div>

      {/* TIMELINE LIST */}
      <div className="relative pl-6 sm:pl-10 border-l-2 border-[#e02419]/30 space-y-8 my-6 ml-3 sm:ml-6">
        {diplomaticMilestones.map((milestone, idx) => (
          <div key={idx} className="relative group">
            {/* TIMELINE DOT */}
            <div className="absolute -left-[31px] sm:-left-[47px] top-1.5 w-6 h-6 rounded-full bg-[#e02419] border-4 border-white shadow-md flex items-center justify-center text-white text-[10px] font-bold">
              •
            </div>

            <div className={`${cardClass} p-5 sm:p-7 hover:-translate-y-0.5 transition-all`}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="bg-gradient-to-r from-[#e02419] to-[#f95716] text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase">
                  {milestone.dateStr}
                </span>
                <span className="text-xs font-bold text-gray-400">
                  Ano {milestone.year}
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-2 group-hover:text-[#e02419] transition-colors">
                {milestone.title}
              </h3>

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-3">
                {milestone.description}
              </p>

              <div className="bg-[#f8f9fa] p-3 rounded-xl border-l-4 border-amber-400 text-xs text-gray-700">
                <strong className="font-semibold text-gray-900 block mb-0.5">Significado Histórico:</strong>
                {milestone.significance}
              </div>
            </div>
          </div>
        ))}
      </div>
      </PageContainer>
    </div>
  );
};
