import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Menu,
  X,
  TrendingUp,
  Sparkles,
  BookOpen,
  ChevronDown,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { NavPage } from '../types';
import { MosaicoLogo } from './MosaicoLogo';
import { sanitizeSearchQuery } from '../lib/sanitizer';

interface HeaderProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  favoritesCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenArticle: (articleId: string) => void;
  onOpenLatestEdition?: () => void;
}

interface NavLink {
  id: NavPage;
  label: string;
}

interface NavGroup {
  title?: string;
  links: NavLink[];
}

type NavEntry =
  | { kind: 'link'; id: NavPage; label: string; match?: NavPage[] }
  | { kind: 'menu'; key: string; label: string; groups: NavGroup[]; wide?: boolean };

/* ------------------------------------------------------------------ */
/* ESTRUTURA DO MENU — cada item abre a página com o mesmo nome.        */
/* ------------------------------------------------------------------ */

const CULTURE_GROUP: NavGroup = {
  links: [
    { id: 'kultura-360', label: 'Kultura 360' },
    { id: 'kamba-cultura', label: 'Kamba & Kultura' },
    { id: 'agenda-cultural', label: 'Agenda Cultural' },
    { id: 'turismo', label: 'Turismo' },
    { id: 'maravilhas', label: '7 Maravilhas' },
  ],
};

const MORE_GROUPS: NavGroup[] = [
  {
    title: 'Publicações',
    links: [
      { id: 'angolberica', label: 'Angolbérica' },
      { id: 'blog', label: 'Opinião & Blog' },
      { id: 'todas', label: 'Todas as Notícias' },
    ],
  },
  {
    title: 'Multimédia',
    links: [
      { id: 'edicoes', label: 'Revista (Edições)' },
      { id: 'galeria', label: 'Imagens' },
      { id: 'videos', label: 'Vídeos' },
    ],
  },
  {
    title: 'Embaixada',
    links: [
      { id: 'sobre', label: 'Sobre & Contactos' },
      { id: 'agenda-diplomatica', label: 'Agenda Diplomática' },
      { id: 'history', label: 'História' },
    ],
  },
];

const NAV_ENTRIES: NavEntry[] = [
  { kind: 'link', id: 'home', label: 'Início' },
  { kind: 'link', id: 'politica', label: 'Política', match: ['politica', 'analise-global'] },
  { kind: 'link', id: 'economia', label: 'Economia' },
  { kind: 'link', id: 'sociedade', label: 'Sociedade' },
  { kind: 'menu', key: 'cultura', label: 'Cultura', groups: [CULTURE_GROUP] },
  { kind: 'link', id: 'panorama-consular', label: 'Panorama Consular' },
  { kind: 'menu', key: 'mais', label: 'Mais', groups: MORE_GROUPS, wide: true },
];

/** Grupos do menu no telemóvel: as mesmas secções, sem repetições. */
const MOBILE_GROUPS: NavGroup[] = [
  {
    title: 'Notícias',
    links: [
      { id: 'home', label: 'Início' },
      { id: 'politica', label: 'Política' },
      { id: 'economia', label: 'Economia' },
      { id: 'sociedade', label: 'Sociedade' },
      { id: 'panorama-consular', label: 'Panorama Consular' },
    ],
  },
  { title: 'Cultura', links: CULTURE_GROUP.links },
  ...MORE_GROUPS,
];

/** Lista plana de secções (painel de pesquisa). */
const ALL_SECTIONS: NavLink[] = MOBILE_GROUPS.flatMap((g) => g.links).filter((l) => l.id !== 'home');

const isEntryActive = (entry: NavEntry, page: NavPage) =>
  entry.kind === 'link'
    ? (entry.match ?? [entry.id]).includes(page)
    : entry.groups.some((g) => g.links.some((l) => l.id === page));

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  searchQuery,
  onSearchChange,
  onOpenLatestEdition,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchBarOpen, setSearchBarOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const quickSearchTags = [
    'ONU Turismo',
    'Balbina da Silva',
    'IMEX Barcelona',
    'Vity Nsalambi',
    'Guia Consular',
    'Economia',
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpenMenu(null);
      if (searchBarOpen) {
        setSearchBarOpen(false);
        searchInputRef.current?.blur();
        mobileSearchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchBarOpen]);

  // Fecha o submenu ao clicar fora do menu.
  useEffect(() => {
    if (!openMenu) return;
    const handlePointer = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener('mousedown', handlePointer);
    return () => document.removeEventListener('mousedown', handlePointer);
  }, [openMenu]);

  useEffect(() => {
    if (searchBarOpen) {
      const t = setTimeout(() => searchInputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [searchBarOpen]);

  const handleNavClick = (page: NavPage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    setSearchBarOpen(false);
    setOpenMenu(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTagClick = (tag: string) => {
    onSearchChange(sanitizeSearchQuery(tag));
    setSearchBarOpen(false);
  };

  const handleOpenEditionAction = () => {
    setMobileMenuOpen(false);
    setSearchBarOpen(false);
    setOpenMenu(null);
    if (onOpenLatestEdition) {
      onOpenLatestEdition();
    } else {
      handleNavClick('edicoes');
    }
  };

  const topItemClass = (active: boolean) =>
    `relative py-2 text-[13px] font-bold tracking-[0.04em] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors flex items-center gap-1 ${
      active ? 'text-[#e02419]' : 'text-[#1f2937] hover:text-[#e02419]'
    }`;

  const ActiveBar = () => (
    <span
      className="absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full bg-gradient-to-r from-[#e02419] to-[#f4511e]"
      aria-hidden="true"
    />
  );

  return (
    <>
      {/* BACKDROP DIMMING OVERLAY WHEN SEARCH BAR IS OPEN */}
      <AnimatePresence>
        {searchBarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={() => setSearchBarOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px] z-40 cursor-pointer"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <header className="bg-white border-b border-gray-200/80 sticky top-0 z-50 transition-colors duration-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[76px] gap-4 xl:gap-6">
            {/* ZONE 1: BRAND WORDMARK */}
            <button
              type="button"
              id="logo-btn"
              onClick={() => handleNavClick('home')}
              className="flex items-center shrink-0 cursor-pointer transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e02419] rounded-md"
              aria-label="Revista Mosaico Angola - Ir para o início"
            >
              <MosaicoLogo size="md" seamless />
            </button>

            {/* ZONE 2: NAVEGAÇÃO PRINCIPAL COM SUBMENUS (ecrãs ≥ 1280 px) */}
            <nav
              ref={navRef}
              className="hidden xl:flex items-center justify-center gap-5 2xl:gap-7"
              aria-label="Navegação Principal"
            >
              {NAV_ENTRIES.map((entry) => {
                const active = isEntryActive(entry, currentPage);

                if (entry.kind === 'link') {
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => handleNavClick(entry.id)}
                      className={topItemClass(active)}
                      aria-current={active ? 'page' : undefined}
                    >
                      {entry.label}
                      {active && <ActiveBar />}
                    </button>
                  );
                }

                const isOpen = openMenu === entry.key;
                return (
                  <div
                    key={entry.key}
                    className="relative"
                    onMouseEnter={() => setOpenMenu(entry.key)}
                    onMouseLeave={() => setOpenMenu((cur) => (cur === entry.key ? null : cur))}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenMenu(isOpen ? null : entry.key)}
                      className={topItemClass(active || isOpen)}
                      aria-haspopup="true"
                      aria-expanded={isOpen}
                    >
                      {entry.label}
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      {active && <ActiveBar />}
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.15, ease: 'easeOut' }}
                          className={`absolute top-full pt-3 z-50 ${entry.wide ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}
                        >
                          <div
                            className={`bg-white rounded-2xl border border-gray-100 shadow-[0_18px_45px_-12px_rgba(15,23,42,0.22)] p-3 ${
                              entry.wide ? 'w-[600px] grid grid-cols-3 gap-2' : 'w-60'
                            }`}
                          >
                            {entry.groups.map((group, gi) => (
                              <div key={group.title ?? gi}>
                                {group.title && (
                                  <p className="px-3 pt-1 pb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#94a3b8]">
                                    {group.title}
                                  </p>
                                )}
                                <ul className="space-y-0.5">
                                  {group.links.map((link) => {
                                    const linkActive = link.id === currentPage;
                                    return (
                                      <li key={link.id}>
                                        <button
                                          type="button"
                                          onClick={() => handleNavClick(link.id)}
                                          className={`w-full text-left px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                                            linkActive
                                              ? 'bg-red-50 text-[#e02419]'
                                              : 'text-[#1f2937] hover:bg-[#f8fafc] hover:text-[#e02419]'
                                          }`}
                                          aria-current={linkActive ? 'page' : undefined}
                                        >
                                          {link.label}
                                        </button>
                                      </li>
                                    );
                                  })}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            {/* ZONE 3: SEARCH TRIGGER & PRIMARY CTA */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setSearchBarOpen((prev) => !prev)}
                className={`p-2 rounded-full transition-colors cursor-pointer ${
                  searchBarOpen || searchQuery
                    ? 'text-[#e02419] bg-red-50'
                    : 'text-[#374151] hover:text-[#e02419] hover:bg-gray-100'
                }`}
                aria-label="Pesquisar no portal"
                title="Pesquisar"
              >
                {searchBarOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={handleOpenEditionAction}
                className="hidden sm:inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#e02419] to-[#f95716] hover:brightness-105 text-white text-[12px] font-bold uppercase tracking-[0.05em] px-5 py-2.5 rounded-full shadow-md shadow-red-500/20 transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>LER EDIÇÃO DIGITAL</span>
              </button>

              {/* MOBILE / TABLET HAMBURGER */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-[#374151] hover:text-[#e02419] xl:hidden cursor-pointer"
                aria-label={mobileMenuOpen ? 'Fechar Menu' : 'Abrir Menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* EXPANDING SEARCH PANEL (DESKTOP & TABLET) */}
          <AnimatePresence>
            {searchBarOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="pb-5 pt-2 border-t border-gray-100 bg-white relative z-50"
              >
                <div className="max-w-3xl mx-auto">
                  <div className="relative flex items-center rounded-full border border-[#e02419] bg-[#f9fafb] ring-4 ring-[#e02419]/10 shadow-sm">
                    <Search className="w-4 h-4 text-[#e02419] ml-4 shrink-0" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      id="search-input"
                      maxLength={100}
                      value={searchQuery}
                      onChange={(e) => onSearchChange(sanitizeSearchQuery(e.target.value))}
                      placeholder="Pesquisar notícias, temas, cultura ou serviços consulares..."
                      className="w-full px-3 py-2.5 text-sm text-[#111827] bg-transparent outline-none font-medium"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          onSearchChange('');
                          searchInputRef.current?.focus();
                        }}
                        className="text-gray-400 hover:text-[#e02419] p-2 cursor-pointer"
                        title="Limpar pesquisa"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <span className="hidden sm:inline-block mr-3 text-[10px] font-bold text-gray-400 bg-white px-2 py-0.5 rounded border border-gray-200">
                      ESC
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1 mr-1">
                        <TrendingUp className="w-3.5 h-3.5 text-[#e02419]" />
                        Temas:
                      </span>
                      {quickSearchTags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleTagClick(tag)}
                          className="text-xs bg-gray-100 hover:bg-[#e02419] hover:text-white text-gray-700 px-2.5 py-1 rounded-full font-medium transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-2.5 h-2.5 opacity-60" />
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* SECÇÕES DO PORTAL */}
                  <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mr-1">
                      Secções:
                    </span>
                    {ALL_SECTIONS.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => handleNavClick(sec.id)}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                          currentPage === sec.id
                            ? 'bg-[#e02419] text-white'
                            : 'text-gray-600 hover:text-[#e02419] hover:bg-red-50'
                        }`}
                      >
                        {sec.label}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* MENU DO TELEMÓVEL / TABLET — secções agrupadas, sem repetições */}
          {mobileMenuOpen && (
            <div className="xl:hidden py-4 border-t border-gray-100 flex flex-col gap-4 max-h-[calc(100vh-76px)] overflow-y-auto">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={mobileSearchInputRef}
                  type="text"
                  maxLength={100}
                  value={searchQuery}
                  onChange={(e) => onSearchChange(sanitizeSearchQuery(e.target.value))}
                  placeholder="Pesquisar notícias..."
                  className="w-full pl-9 pr-4 py-2 rounded-full border border-gray-300 text-sm outline-none bg-[#f9fafb] focus:border-[#e02419] focus:bg-white"
                />
              </div>

              <button
                type="button"
                onClick={handleOpenEditionAction}
                className="sm:hidden w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#e02419] to-[#f95716] text-white text-xs font-bold uppercase tracking-wider py-2.5 rounded-full shadow-sm cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>LER EDIÇÃO DIGITAL</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                {MOBILE_GROUPS.map((group) => (
                  <div key={group.title}>
                    <p className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-[0.08em] mb-1.5 px-1">
                      {group.title}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {group.links.map((link) => {
                        const linkActive = link.id === currentPage;
                        return (
                          <button
                            key={link.id}
                            type="button"
                            onClick={() => handleNavClick(link.id)}
                            className={`text-left text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                              linkActive
                                ? 'bg-gradient-to-r from-[#e02419] to-[#f95716] text-white'
                                : 'bg-[#f8fafc] text-[#1f2937] hover:bg-red-50 hover:text-[#e02419]'
                            }`}
                            aria-current={linkActive ? 'page' : undefined}
                          >
                            {link.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
};
