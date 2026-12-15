import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock,
  MapPin,
} from 'lucide-react';
import { Article, MagazineEdition, DiplomaticEvent, NavPage, GalleryItem, CulturalEvent } from '../../types';
import { NaturalWonder } from '../../data/wondersData';
import { getLocalCulturalEvents } from '../../lib/culturalAgendaService';
import { sortArticlesByDateDesc } from '../../lib/articleService';
import { ArticleCard } from '../ArticleCard';
import { WondersBanner } from '../WondersBanner';
import heroLuandaSkyline from '../../assets/images/hero_luanda_skyline_1795544899681.jpg';
import heroKalandulaFalls from '../../assets/images/hero_kalandula_falls_1795544899514.jpg';
import heroAngolanDance from '../../assets/images/hero_angolan_dance_1795544899159.jpg';
import heroLuandaArtGallery from '../../assets/images/hero_luanda_art_gallery_1795544900587.jpg';

interface HomePageProps {
  carouselArticles: Article[];
  secondaryArticles: Article[];
  latestArticles: Article[];
  magazineEditions: MagazineEdition[];
  upcomingEvents: DiplomaticEvent[];
  galleryItems?: GalleryItem[];
  culturalEvents?: CulturalEvent[];
  wonders?: NaturalWonder[];
  onOpenArticle: (article: Article) => void;
  onOpenEdition: (edition: MagazineEdition) => void;
  onToggleBookmark: (articleId: string) => void;
  onToggleLike: (articleId: string) => void;
  bookmarkedIds: Set<string>;
  likedIds: Set<string>;
  onNavigate: (page: NavPage) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  carouselArticles,
  secondaryArticles,
  latestArticles,
  magazineEditions,
  galleryItems = [],
  culturalEvents,
  wonders,
  onOpenArticle,
  onOpenEdition,
  onToggleBookmark,
  onToggleLike,
  bookmarkedIds,
  likedIds,
  onNavigate,
}) => {
  const featuredImages = galleryItems.slice(0, 4);

  const baseCulturalEvents = culturalEvents && culturalEvents.length > 0
    ? culturalEvents
    : getLocalCulturalEvents();
  const featuredCulturalEvents = baseCulturalEvents
    .filter((e) => e.isPublished !== false)
    .slice(0, 4);

  // Pick 2 most recent highlight articles for the overlapping hero cards
  const highlightPool = sortArticlesByDateDesc(
    [
      ...carouselArticles,
      ...secondaryArticles,
      ...latestArticles,
    ].filter((art, idx, self) => self.findIndex((x) => x.id === art.id) === idx)
  );

  const spotlightCards = highlightPool.slice(0, 2);

  const handleOpenLatestEdition = () => {
    if (magazineEditions && magazineEditions.length > 0) {
      onOpenEdition(magazineEditions[0]);
    } else {
      onNavigate('edicoes');
    }
  };

  return (
    <div className="animate-in fade-in duration-300">
      {/* FULL-BLEED EDITORIAL HERO WITH DIAGONAL 4-PHOTO MOSAIC */}
      <section className="relative bg-gradient-to-br from-[#eef1f6] via-[#f4f6fa] to-[#ffffff] overflow-hidden border-b border-gray-100">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 lg:pt-16 lg:pb-28 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* LEFT COLUMN: DISPLAY HEADLINE, INTRO DECK & DUAL CTAs */}
            <div className="lg:col-span-6 relative z-20 pr-0 lg:pr-6">
              <h1 className="font-display-condensed font-extrabold uppercase text-[#0f172a] text-[44px] sm:text-[56px] xl:text-[68px] leading-[0.95] tracking-[-0.015em] text-balance">
                O RETRATO VIVO
                <br />
                DA NOSSA CULTURA
              </h1>

              <p className="mt-5 text-[15px] sm:text-[17px] text-[#475569] leading-[1.6] max-w-[440px] font-normal">
                Aceda à mais recente edição da Revista Mosaico Angola e explore as grandes histórias, artes e a atualidade do nosso país.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5 sm:gap-4">
                <button
                  type="button"
                  onClick={handleOpenLatestEdition}
                  className="bg-gradient-to-r from-[#e02419] to-[#f95716] hover:brightness-105 text-white text-[13px] font-bold uppercase tracking-[0.04em] px-7 py-3.5 rounded-full shadow-lg shadow-red-500/20 transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  VER ÚLTIMA EDIÇÃO
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('sobre')}
                  className="bg-white/90 hover:bg-white text-[#1e293b] border border-gray-300 hover:border-gray-400 text-[13px] font-bold uppercase tracking-[0.04em] px-7 py-3.5 rounded-full shadow-xs transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  SAIBA MAIS
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN (MOBILE/TABLET): CLEAN 2x2 MOSAIC GRID */}
            <div className="lg:hidden grid grid-cols-2 gap-2.5 bg-white p-2.5 rounded-2xl shadow-md">
              <div className="aspect-[4/3] overflow-hidden rounded-xl">
                <img
                  src={heroLuandaSkyline}
                  alt="Baía e skyline moderno de Luanda"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="aspect-[4/3] overflow-hidden rounded-xl">
                <img
                  src={heroKalandulaFalls}
                  alt="Quedas de Kalandula em Malanje"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="aspect-[4/3] overflow-hidden rounded-xl">
                <img
                  src={heroAngolanDance}
                  alt="Dança e celebração cultural angolana"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="aspect-[4/3] overflow-hidden rounded-xl">
                <img
                  src={heroLuandaArtGallery}
                  alt="Exposição de artes visuais em Luanda"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* DESKTOP RIGHT BLEED: DIAGONAL TILTED 4-PHOTO MOSAIC COLLAGE */}
        <div
          className="hidden lg:block absolute top-[-12%] right-[-4%] bottom-[-14%] w-[55%] pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
          {/* Soft feather edge blending into the left hero backdrop */}
          <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#f2f4f8] via-[#f2f4f8]/60 to-transparent z-10" />

          <div
            className="w-full h-full grid grid-cols-2 grid-rows-2 gap-3.5 bg-white p-3.5 shadow-2xl"
            style={{
              transform: 'rotate(7deg) skewX(-6deg) scale(1.06)',
              transformOrigin: 'center center',
            }}
          >
            {/* Top-Left: Luanda Skyline */}
            <div className="relative overflow-hidden bg-slate-200">
              <img
                src={heroLuandaSkyline}
                alt="Baía e skyline moderno de Luanda"
                className="w-full h-full object-cover scale-105"
                style={{ transform: 'rotate(-5deg) scale(1.12)' }}
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Top-Right: Quedas de Kalandula */}
            <div className="relative overflow-hidden bg-slate-200 translate-y-4">
              <img
                src={heroKalandulaFalls}
                alt="Quedas de Kalandula, Malanje"
                className="w-full h-full object-cover"
                style={{ transform: 'rotate(-5deg) scale(1.12)' }}
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Bottom-Left: Traditional Angolan Dance */}
            <div className="relative overflow-hidden bg-slate-200 -translate-y-1">
              <img
                src={heroAngolanDance}
                alt="Dança tradicional angolana"
                className="w-full h-full object-cover"
                style={{ transform: 'rotate(-5deg) scale(1.12)' }}
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Bottom-Right: Contemporary Visual Arts */}
            <div className="relative overflow-hidden bg-slate-200 translate-y-3">
              <img
                src={heroLuandaArtGallery}
                alt="Artes visuais contemporâneas em Luanda"
                className="w-full h-full object-cover"
                style={{ transform: 'rotate(-5deg) scale(1.12)' }}
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2 FLOATING HORIZONTAL FEATURE CARDS OVERLAPPING HERO BASE */}
      {spotlightCards.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-14 relative z-30">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {spotlightCards.map((art) => (
              <div
                key={art.id}
                onClick={() => onOpenArticle(art)}
                className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_14px_35px_-10px_rgba(15,23,42,0.12)] hover:shadow-[0_18px_40px_-10px_rgba(15,23,42,0.18)] border border-gray-100 transition-all duration-300 cursor-pointer group flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-5 hover:-translate-y-0.5"
              >
                <div className="w-full sm:w-44 md:w-40 lg:w-48 h-40 sm:h-28 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                  <img
                    src={art.imageUrl}
                    alt={art.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="flex flex-col items-start justify-center flex-1 min-w-0">
                  <span className="inline-block bg-gradient-to-r from-[#e02419] to-[#f95716] text-white text-[10px] font-bold uppercase tracking-[0.06em] px-3 py-1 rounded-full mb-2.5">
                    {art.category}
                  </span>
                  <h2 className="text-base sm:text-[17px] font-bold text-[#0f172a] leading-snug line-clamp-2 group-hover:text-[#e02419] transition-colors">
                    {art.title}
                  </h2>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* REMAINING EDITORIAL SECTIONS BELOW THE FOLD */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* SECTION: ÚLTIMAS PUBLICAÇÕES */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="section-title text-xl sm:text-2xl font-bold text-[#0f172a]">
                Últimas Publicações
              </h2>
              <p className="section-subtitle text-xs sm:text-sm text-[#64748b] mt-0.5">
                Espaço de reflexão sobre temas políticos, culturais e económicos
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('todas')}
              className="text-xs font-bold text-[#e02419] hover:text-[#b91c1c] flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            >
              <span>Ver Todas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {latestArticles.slice(0, 4).map((art) => (
              <ArticleCard
                key={art.id}
                article={art}
                onOpenArticle={onOpenArticle}
                onToggleBookmark={onToggleBookmark}
                onToggleLike={onToggleLike}
                isBookmarked={bookmarkedIds.has(art.id)}
                isLiked={likedIds.has(art.id)}
                showDate={true}
              />
            ))}
          </div>
        </section>

        {/* SHOWCASE BANNER: AS 7 MARAVILHAS NATURAIS */}
        <WondersBanner wonders={wonders} onNavigate={onNavigate} />

        {/* SECTION: REVISTA MOSAICO ANGOLA - EDIÇÕES DIGITAIS */}
        <section className="bg-[#f8fafc] p-6 sm:p-8 rounded-2xl border border-gray-200/80">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
                Edições da Revista Mosaico Angola
              </h2>
              <p className="text-xs text-[#64748b] mt-0.5">
                Consulte e descarregue as publicações trimestrais da Chancelaria
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('edicoes')}
              className="text-xs font-bold text-[#e02419] hover:text-[#b91c1c] flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            >
              <span>Ver Arquivo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {magazineEditions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {magazineEditions.map((ed) => (
                <div
                  key={ed.id}
                  onClick={() => onOpenEdition(ed)}
                  className="bg-white rounded-xl p-4 border border-gray-200 transition-all hover:shadow-md cursor-pointer group flex gap-4 items-center"
                >
                  <div className="w-20 h-28 rounded-lg overflow-hidden bg-gray-200 shrink-0 shadow-sm relative">
                    <img
                      src={ed.coverImage}
                      alt={ed.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[9px] px-1 rounded-sm font-bold">
                      {ed.year}
                    </span>
                  </div>
                  <div className="flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-[#e02419] uppercase block mb-1">
                        {ed.period}
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-[#e02419] transition-colors line-clamp-2">
                        {ed.title}
                      </h3>
                      <p className="text-[11px] text-gray-500 line-clamp-1 mt-1">
                        {ed.theme}
                      </p>
                    </div>
                    <span className="text-[10px] text-gray-500 font-medium mt-2 flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-[#e02419]" />
                      <span>Ler Edição Online</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-8 text-center border border-gray-200 text-gray-500 text-xs">
              Nenhuma edição disponível no momento.
            </div>
          )}
        </section>

        {/* SECTION: IMAGENS E MOMENTOS DIPLOMÁTICOS */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="section-title text-xl sm:text-2xl font-bold text-[#0f172a]">
                Imagens
              </h2>
              <p className="section-subtitle text-xs sm:text-sm text-[#64748b]">
                Registo visual das cimeiras, visitas oficiais e eventos culturais em Espanha e Andorra
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('galeria')}
              className="text-xs font-bold text-[#e02419] hover:text-[#b91c1c] flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            >
              <span>Ver Imagens Completas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {featuredImages.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {featuredImages.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onNavigate('galeria')}
                  className="bg-white rounded-xl border border-gray-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col"
                >
                  <div className="h-36 overflow-hidden relative bg-gray-100">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                    {item.date && (
                      <span className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-xs text-white text-[9px] font-medium px-1.5 py-0.5 rounded">
                        {item.date}
                      </span>
                    )}
                  </div>
                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <h3 className="text-xs font-bold text-gray-900 line-clamp-2 mb-1 group-hover:text-[#e02419] transition-colors">
                      {item.title}
                    </h3>
                    <span className="text-[11px] font-medium text-[#e02419] inline-flex items-center gap-1 mt-1">
                      <span>Ver Imagem</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#f8fafc] rounded-xl p-8 text-center border border-gray-200 text-gray-500 text-xs">
              Nenhuma imagem disponível no momento.
            </div>
          )}
        </section>

        {/* SECTION: AGENDA CULTURAL */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="section-title text-xl sm:text-2xl font-bold text-[#0f172a]">
                Agenda Cultural
              </h2>
              <p className="section-subtitle text-xs sm:text-sm text-[#64748b]">
                Mostras de cinema, exposições artísticas, espetáculos e celebrações que projetam a identidade cultural de Angola
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('agenda-cultural')}
              className="text-xs font-bold text-[#e02419] hover:text-[#b91c1c] flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            >
              <span>Ver Agenda Completa</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {featuredCulturalEvents.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {featuredCulturalEvents.map((event) => (
                <div
                  key={event.id}
                  onClick={() => onNavigate('agenda-cultural')}
                  className="bg-white rounded-xl border border-gray-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col"
                >
                  <div className="h-36 overflow-hidden relative bg-gray-100">
                    <img
                      src={event.imageUrl}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute bottom-2 left-2 right-2 text-white">
                      <span className="bg-black/70 backdrop-blur-xs text-stone-200 text-[10px] font-medium px-2 py-0.5 rounded inline-flex items-center gap-1">
                        <CalendarDays className="w-3 h-3 text-red-400" />
                        <span>{event.date}</span>
                      </span>
                    </div>
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-gray-900 line-clamp-2 mb-1 group-hover:text-[#e02419] transition-colors leading-snug">
                        {event.title}
                      </h3>
                      <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed mb-2">
                        {event.description}
                      </p>
                      <div className="space-y-1 text-[11px] text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-[#e02419] shrink-0" />
                          <span>{event.time}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3 h-3 text-[#e02419] shrink-0" />
                          <span className="line-clamp-1">{event.city}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 mt-2 border-t border-gray-100 flex items-center justify-between">
                      {event.registrationRequired ? (
                        <span className="text-[9px] bg-amber-50 text-amber-700 font-semibold px-1.5 py-0.5 rounded border border-amber-200">
                          Inscrição Prévia
                        </span>
                      ) : (
                        <span className="text-[9px] bg-emerald-50 text-emerald-700 font-semibold px-1.5 py-0.5 rounded border border-emerald-200">
                          Entrada Livre
                        </span>
                      )}
                      <span className="text-[11px] font-medium text-[#e02419] inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                        <span>Ver Todos</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#f8fafc] rounded-xl p-8 text-center border border-gray-200 text-gray-500 text-xs">
              Nenhum evento cultural agendado no momento.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
