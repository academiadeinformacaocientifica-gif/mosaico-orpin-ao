import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Menu,
  X,
  TrendingUp,
  Sparkles,
  BookOpen,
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

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  searchQuery,
  onSearchChange,
  onOpenLatestEdition,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchBarOpen, setSearchBarOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  const quickSearchTags = [
    'ONU Turismo',
    'Balbina da Silva',
    'IMEX Barcelona',
    'Vity Nsalambi',
    'Guia Consular',
    'Economia',
  ];

  // Primary single-row navigation matching exact pages
  const primaryNavItems: { id: NavPage; label: string; matchPages?: NavPage[] }[] = [
    { id: 'home', label: 'INÍCIO', matchPages: ['home'] },
    { id: 'kultura-360', label: 'CULTURA', matchPages: ['kultura-360', 'kamba-cultura', 'agenda-cultural'] },
    { id: 'panorama-consular', label: 'SOCIEDADE', matchPages: ['panorama-consular', 'politica', 'analise-global', 'economia', 'angolberica', 'agenda-diplomatica'] },
    { id: 'turismo', label: 'ARTES & LAZER', matchPages: ['turismo', 'maravilhas', 'edicoes', 'galeria', 'videos'] },
    { id: 'blog', label: 'OPINIÃO', matchPages: ['blog', 'history'] },
    { id: 'sobre', label: 'CONTACTOS', matchPages: ['sobre'] },
  ];

  // Full section links accessible via Search Drawer & Mobile Menu
  const portalSections: { id: NavPage; label: string }[] = [
    { id: 'politica', label: 'Política' },
    { id: 'angolberica', label: 'Angolbérica' },
    { id: 'economia', label: 'Economia' },
    { id: 'panorama-consular', label: 'Panorama Consular' },
    { id: 'kultura-360', label: 'Kultura 360' },
    { id: 'turismo', label: 'Turismo' },
    { id: 'maravilhas', label: '7 Maravilhas' },
    { id: 'agenda-cultural', label: 'Agenda Cultural' },
    { id: 'agenda-diplomatica', label: 'Agenda Diplomática' },
    { id: 'history', label: 'História' },
    { id: 'blog', label: 'Opinião & Blog' },
    { id: 'edicoes', label: 'Edições' },
    { id: 'galeria', label: 'Imagens' },
    { id: 'videos', label: 'Vídeos' },
    { id: 'sobre', label: 'Sobre & Contactos' },
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && searchBarOpen) {
        setSearchBarOpen(false);
        searchInputRef.current?.blur();
        mobileSearchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchBarOpen]);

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTagClick = (tag: string) => {
    onSearchChange(sanitizeSearchQuery(tag));
    setSearchBarOpen(false);
  };

  const handleOpenEditionAction = () => {
    setMobileMenuOpen(false);
    setSearchBarOpen(false);
    if (onOpenLatestEdition) {
      onOpenLatestEdition();
    } else {
      handleNavClick('edicoes');
    }
  };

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
          <div className="flex items-center justify-between h-[76px] gap-4 lg:gap-8">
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

            {/* ZONE 2: SINGLE-LINE EDITORIAL NAVIGATION */}
            <nav className="hidden lg:flex items-center justify-center gap-6 xl:gap-8" aria-label="Navegação Principal">
              {primaryNavItems.map((item) => {
                const isActive = item.matchPages
                  ? item.matchPages.includes(currentPage)
                  : currentPage === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`relative py-2 text-[13px] font-bold tracking-[0.04em] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isActive
                        ? 'text-[#e02419]'
                        : 'text-[#1f2937] hover:text-[#e02419]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span
                        className="absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full bg-gradient-to-r from-[#e02419] to-[#f4511e]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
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

              {/* MOBILE HAMBURGER */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-[#374151] hover:text-[#e02419] lg:hidden cursor-pointer"
                aria-label="Abrir Menu"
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
                    {portalSections.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => handleNavClick(sec.id)}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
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

          {/* MOBILE DRAWER */}
          {mobileMenuOpen && (
            <div className="lg:hidden py-4 border-t border-gray-100 flex flex-col gap-3">
              <div className="relative mb-1">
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
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#e02419] to-[#f95716] text-white text-xs font-bold uppercase tracking-wider py-2.5 rounded-full shadow-sm cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>LER EDIÇÃO DIGITAL</span>
              </button>

              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mt-1">
                Menu Principal
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {primaryNavItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`text-left text-xs font-bold px-3 py-2 rounded-lg cursor-pointer ${
                      currentPage === item.id
                        ? 'bg-[#e02419] text-white'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mt-2">
                Todas as Secções
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {portalSections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleNavClick(sec.id)}
                    className={`text-left text-xs font-medium px-3 py-2 rounded-lg cursor-pointer ${
                      currentPage === sec.id
                        ? 'bg-[#e02419] text-white'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {sec.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
};
