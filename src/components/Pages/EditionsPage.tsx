import React from 'react';
import { BookMarked, Download, BookOpen, CheckCircle2 } from 'lucide-react';
import { MagazineEdition } from '../../types';
import { initialMagazineEditions } from '../../data/magazineEditions';
import { PageHero, PageContainer, EmptyState, HeroStat, cardClass, heroPrimaryButton } from '../ui/PageLayout';

interface EditionsPageProps {
  editions?: MagazineEdition[];
  onOpenEdition: (edition: MagazineEdition) => void;
  onShowToast: (msg: string) => void;
}

export const EditionsPage: React.FC<EditionsPageProps> = ({
  editions,
  onOpenEdition,
  onShowToast,
}) => {
  const displayEditions = (editions !== undefined ? editions : initialMagazineEditions)
    .filter((e) => e.isPublished !== false)
    .sort((a, b) => (b.editionNumber || 0) - (a.editionNumber || 0));
  const latestEdition = displayEditions[0];

  return (
    <div className="animate-in fade-in duration-300">
      <PageHero
        title="Arquivo de Edições da Revista"
        subtitle="Consulte, leia online e descarregue os volumes trimestrais da Revista Mosaico Angola, a revista oficial da Embaixada."
        eyebrow="Revista Mosaico Angola"
        icon={BookMarked}
        image={latestEdition?.coverImage}
        imageAlt={latestEdition ? `Capa da ${latestEdition.title}` : undefined}
        portrait
      >
        {latestEdition && (
          <button type="button" onClick={() => onOpenEdition(latestEdition)} className={heroPrimaryButton}>
            Ler Última Edição
          </button>
        )}
        <HeroStat icon={BookOpen}>
          {displayEditions.length} {displayEditions.length === 1 ? 'volume disponível' : 'volumes disponíveis'}
        </HeroStat>
      </PageHero>

      <PageContainer>
      {/* EDITIONS LIST */}
      {displayEditions.length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title="Nenhuma edição disponível no momento"
          message="Novos volumes da Revista Mosaico Angola serão disponibilizados em breve."
        />
      ) : (
        <div className="space-y-6">
          {displayEditions.map((ed) => (
            <div
              key={ed.id}
              className={`${cardClass} p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-start`}
            >
              {/* COVER */}
              <div
                onClick={() => onOpenEdition(ed)}
                className="w-full md:w-56 h-72 rounded-xl overflow-hidden bg-gray-900 shadow-md shrink-0 cursor-pointer group relative"
              >
                <img
                  src={ed.coverImage}
                  alt={ed.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="bg-[#e02419] text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-lg">
                    <BookOpen className="w-4 h-4" />
                    <span>Ler Online</span>
                  </span>
                </div>
              </div>

              {/* DETAILS */}
              <div className="flex-1 flex flex-col justify-between h-full">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="bg-[#e02419] text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded-sm">
                      {ed.period} {ed.year}
                    </span>
                    <span className="text-xs font-bold text-gray-500">
                      {ed.pagesCount} Páginas em Alta Resolução
                    </span>
                  </div>

                  <h2
                    onClick={() => onOpenEdition(ed)}
                    className="text-lg sm:text-xl font-bold text-gray-900 mb-2 cursor-pointer hover:text-[#e02419] transition-colors"
                  >
                    {ed.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-gray-600 italic mb-4 border-l-2 border-amber-400 pl-3 whitespace-pre-line">
                    "{ed.editorialNote}"
                  </p>

                  {ed.highlights && ed.highlights.length > 0 && (
                    <div className="bg-[#f8f9fa] p-4 rounded-xl border border-gray-200/80 mb-6">
                      <h4 className="text-xs font-bold text-gray-900 uppercase mb-2">
                        Destaques Editoriais desta Edição:
                      </h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-600">
                        {ed.highlights.map((item, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#e02419] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => onOpenEdition(ed)}
                    className="bg-gradient-to-r from-[#e02419] to-[#f95716] hover:brightness-105 text-white text-xs font-bold px-5 py-2.5 rounded-full flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-red-500/20"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Folhear Revista Digital</span>
                  </button>

                  <button
                    onClick={() => {
                      if (ed.pdfUrl) {
                        window.open(ed.pdfUrl, '_blank');
                      } else {
                        onShowToast(`A preparar transferência da ${ed.title}...`);
                      }
                    }}
                    className="bg-white hover:bg-gray-50 border border-gray-300 hover:border-gray-400 text-[#1e293b] text-xs font-bold px-5 py-2.5 rounded-full flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#e02419]" />
                    <span>Descarregar Ficheiro PDF</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      </PageContainer>
    </div>
  );
};
