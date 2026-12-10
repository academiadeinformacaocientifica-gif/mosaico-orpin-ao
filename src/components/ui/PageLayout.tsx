/**
 * Componentes de layout partilhados pelas páginas internas do portal.
 * Seguem a linguagem visual da página inicial: faixa clara em gradiente,
 * títulos em Barlow Condensed maiúsculo, pílulas com gradiente vermelho-laranja
 * e paleta ardósia (#0f172a / #475569 / #64748b).
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, LucideIcon } from 'lucide-react';

/** Contentor alinhado com o menu (1280 px) para o conteúdo das páginas. */
export const PageContainer: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div className={`max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10 ${className}`}>
    {children}
  </div>
);

/** Classes dos botões-pílula da página inicial. */
export const heroPrimaryButton =
  'inline-flex items-center gap-2 bg-gradient-to-r from-[#e02419] to-[#f95716] hover:brightness-105 text-white text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.04em] px-6 py-3 rounded-full shadow-lg shadow-red-500/20 transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap';
export const heroSecondaryButton =
  'inline-flex items-center gap-2 bg-white/90 hover:bg-white text-[#1e293b] border border-gray-300 hover:border-gray-400 text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.04em] px-6 py-3 rounded-full shadow-xs transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap';

/** Classes dos botões de filtro (pílulas), ativos em gradiente. */
export const chipClass = (active: boolean) =>
  `px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
    active
      ? 'bg-gradient-to-r from-[#e02419] to-[#f95716] text-white border-transparent shadow-md shadow-red-500/20'
      : 'bg-white text-[#475569] border-gray-200 hover:border-[#e02419]/40 hover:text-[#e02419]'
  }`;

/** Campo de pesquisa com o estilo do portal. */
export const searchInputClass =
  'w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#e02419]/20 focus:border-[#e02419] transition-all';

/** Cartão de conteúdo com a sombra suave dos cartões da página inicial. */
export const cardClass =
  'bg-white rounded-2xl border border-gray-100 shadow-[0_14px_35px_-14px_rgba(15,23,42,0.12)]';

/** Contador ou distintivo mostrado na abertura da página. */
export const HeroStat: React.FC<{ icon?: LucideIcon; children: React.ReactNode }> = ({ icon: Icon, children }) => (
  <span className="inline-flex items-center gap-2 bg-white/90 border border-gray-200 text-[#1e293b] text-xs font-semibold px-4 py-2.5 rounded-full shadow-xs">
    {Icon && <Icon className="w-4 h-4 text-[#e02419]" />}
    <span>{children}</span>
  </span>
);

interface PageHeroProps {
  title: string;
  subtitle?: React.ReactNode;
  eyebrow?: string;
  icon?: LucideIcon;
  /** Fotografia opcional, mostrada em moldura inclinada (só em ecrãs grandes). */
  image?: string;
  imageAlt?: string;
  /** Fotografia vertical (por exemplo, a capa de uma revista). */
  portrait?: boolean;
  /** Botões, contadores ou outros elementos por baixo do subtítulo. */
  children?: React.ReactNode;
}

/** Abertura de largura total, igual em todas as páginas internas. */
export const PageHero: React.FC<PageHeroProps> = ({ title, subtitle, eyebrow, icon: Icon, image, imageAlt, portrait = false, children }) => (
  <section className="relative bg-gradient-to-br from-[#eef1f6] via-[#f4f6fa] to-white border-b border-gray-100 overflow-hidden">
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className={image ? 'lg:col-span-7' : 'lg:col-span-10'}>
          <nav aria-label="Localização" className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64748b] mb-4">
            <Link to="/" className="hover:text-[#e02419] transition-colors">Início</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#0f172a] line-clamp-1">{title}</span>
          </nav>

          {eyebrow && (
            <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#e02419] to-[#f95716] text-white text-[10px] font-bold uppercase tracking-[0.06em] px-3 py-1 rounded-full mb-4">
              {Icon && <Icon className="w-3.5 h-3.5" />}
              <span>{eyebrow}</span>
            </span>
          )}

          <h1 className="font-display-condensed font-extrabold uppercase text-[#0f172a] text-[36px] sm:text-[46px] xl:text-[54px] leading-[0.95] tracking-[-0.015em] text-balance">
            {title}
          </h1>

          {subtitle && (
            <p className="mt-4 text-[15px] sm:text-[16px] text-[#475569] leading-[1.6] max-w-[640px]">
              {subtitle}
            </p>
          )}

          {children && <div className="mt-6 flex flex-wrap items-center gap-3">{children}</div>}
        </div>

        {image && (
          <div className="hidden lg:block lg:col-span-5" aria-hidden={imageAlt ? undefined : true}>
            <div className={`relative mx-auto ${portrait ? 'max-w-[250px]' : 'max-w-[440px]'}`}>
              <div className="absolute inset-0 translate-x-4 translate-y-4 rotate-[5deg] bg-white/70 shadow-lg" />
              <div className="relative bg-white p-3 shadow-2xl rotate-[2.5deg]">
                <img
                  src={image}
                  alt={imageAlt || ''}
                  className={`w-full ${portrait ? 'aspect-[3/4]' : 'aspect-[4/3]'} object-cover`}
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  </section>
);

interface SectionHeaderProps {
  title: string;
  subtitle?: React.ReactNode;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  /** Elemento livre à direita (por exemplo, um contador). */
  aside?: React.ReactNode;
}

/** Título de secção igual ao da página inicial. */
export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle, icon: Icon, actionLabel, onAction, aside }) => (
  <div className="flex items-end justify-between gap-4 mb-5">
    <div>
      <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a] flex items-center gap-2">
        {Icon && <Icon className="w-5 h-5 text-[#e02419]" />}
        <span>{title}</span>
      </h2>
      {subtitle && <p className="text-xs sm:text-sm text-[#64748b] mt-0.5">{subtitle}</p>}
    </div>
    {aside}
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="text-xs font-bold text-[#e02419] hover:text-[#b91c1c] flex items-center gap-1 cursor-pointer transition-colors shrink-0"
      >
        <span>{actionLabel}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    )}
  </div>
);

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

/** Mensagem de "sem resultados" comum a todas as páginas. */
export const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, message, actionLabel, onAction }) => (
  <div className="text-center py-16 px-6 bg-[#f8fafc] rounded-2xl border border-gray-200/80">
    <div className="w-14 h-14 rounded-full bg-white border border-gray-200 flex items-center justify-center mx-auto mb-4 shadow-xs">
      <Icon className="w-6 h-6 text-[#94a3b8]" />
    </div>
    <h3 className="text-base font-bold text-[#0f172a] mb-1">{title}</h3>
    {message && <p className="text-xs sm:text-sm text-[#64748b] max-w-md mx-auto">{message}</p>}
    {actionLabel && onAction && (
      <button type="button" onClick={onAction} className={`${heroPrimaryButton} mt-6`}>
        {actionLabel}
      </button>
    )}
  </div>
);
