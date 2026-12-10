import React, { useState } from 'react';
import { 
  Landmark, 
  MapPin, 
  Clock, 
  Share2, 
  Building2, 
  Search, 
  Tag, 
  CalendarPlus,
  Briefcase,
  CheckCircle2,
  CalendarCheck
} from 'lucide-react';
import { DiplomaticEvent } from '../../types';
import { getLocalDiplomaticEvents } from '../../lib/diplomaticAgendaService';
import { PageHero, PageContainer, EmptyState, HeroStat, cardClass, chipClass, searchInputClass } from '../ui/PageLayout';

interface DiplomaticAgendaPageProps {
  events?: DiplomaticEvent[];
  onShowToast?: (message: string) => void;
}

export const DiplomaticAgendaPage: React.FC<DiplomaticAgendaPageProps> = ({ events: propEvents, onShowToast }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const baseEvents = propEvents ?? getLocalDiplomaticEvents();
  const publishedEvents = baseEvents.filter((e) => e.isPublished !== false);

  const categories = ['Todas', 'Diplomacia', 'Comércio', 'Consular', 'Académico'];

  const filteredEvents = publishedEvents.filter((event) => {
    const matchesCategory = selectedCategory === 'Todas' || event.category === selectedCategory;
    const matchesSearch = 
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.organizer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.city.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const handleShare = (event: DiplomaticEvent) => {
    if (navigator.share) {
      navigator.share({
        title: `${event.title} | Agenda Missão Diplomática`,
        text: `${event.title} - ${event.date} em ${event.location}, ${event.city}.`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(`${event.title} - ${event.date} às ${event.time} em ${event.location}. Missão Diplomática de Angola.`);
      onShowToast?.('Ligação do compromisso diplomático copiada!');
    }
  };

  const handleAddToCalendar = (event: DiplomaticEvent) => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Embaixada de Angola em Espanha//Agenda Diplomatica//PT',
      'BEGIN:VEVENT',
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description}\\n\\nOrganizador: ${event.organizer}`,
      `LOCATION:${event.location}, ${event.city}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${event.id}-agenda-diplomatica.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    onShowToast?.(`Compromisso oficial adicionado ao calendário: ${event.title}`);
  };

  return (
    <div className="animate-in fade-in duration-300">
      <PageHero
        title="Agenda Missão Diplomática"
        subtitle="Registo oficial das atividades protocolares, consultas políticas bilaterais com o Governo Espanhol, fóruns empresariais e cooperação estratégica com organismos multilaterais no Reino de Espanha e no Principado de Andorra."
        eyebrow="Missão Diplomática da República de Angola"
        icon={Landmark}
        image={publishedEvents[0]?.imageUrl}
        imageAlt={publishedEvents[0]?.title}
      >
        <HeroStat icon={CalendarCheck}>
          {publishedEvents.length} {publishedEvents.length === 1 ? 'compromisso institucional' : 'compromissos institucionais'}
        </HeroStat>
      </PageHero>

      <PageContainer>
      {/* FILTER & SEARCH TOOLBAR */}
      <div className={`${cardClass} p-4 sm:p-6 space-y-4`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* SEARCH INPUT */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar por compromisso, organismo, local ou tema..."
              className={searchInputClass}
            />
          </div>

          {/* TOTAL COUNTER BADGE */}
          <div className="flex items-center gap-2 text-xs text-[#64748b] font-medium">
            <CalendarCheck className="w-4 h-4 text-[#e02419]" />
            <span>{filteredEvents.length} compromissos institucionais listados</span>
          </div>
        </div>

        {/* CATEGORY TABS */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 scrollbar-none">
          <span className="text-xs text-[#94a3b8] font-medium mr-1 flex items-center gap-1 shrink-0">
            <Tag className="w-3.5 h-3.5" />
            <span>Âmbito:</span>
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`${chipClass(selectedCategory === cat)} shrink-0`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* EVENTS GRID */}
      {filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <div
              key={event.id}
              className={`${cardClass} overflow-hidden transition-all hover:-translate-y-0.5 flex flex-col group`}
            >
              {/* IMAGE HEADER */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                <img
                  src={event.imageUrl}
                  alt={event.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                {/* CATEGORY BADGE */}
                <span className="absolute top-3 left-3 bg-gradient-to-r from-[#e02419] to-[#f95716] text-white text-[10px] font-bold uppercase tracking-[0.06em] px-3 py-1 rounded-full shadow-md">
                  {event.category}
                </span>

                {/* STATUS BADGE */}
                <span className="absolute top-3 right-3 bg-white/90 text-gray-800 text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>{event.status || 'Agendado'}</span>
                </span>

                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <div className="flex items-center gap-1.5 text-xs text-white/90 font-semibold mb-1">
                    <Clock className="w-3.5 h-3.5 text-red-300" />
                    <span>{event.date}</span>
                  </div>
                </div>
              </div>

              {/* CARD BODY */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#0f172a] group-hover:text-[#e02419] transition-colors line-clamp-2 mb-2">
                    {event.title}
                  </h3>

                  <p className="text-xs text-[#475569] line-clamp-3 leading-relaxed mb-4">
                    {event.description}
                  </p>

                  <div className="space-y-1.5 text-xs text-[#64748b] pt-2 border-t border-gray-100 mb-4">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#e02419] shrink-0" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#e02419] shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{event.location}, {event.city}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-[#e02419] shrink-0" />
                      <span className="line-clamp-1 text-[#1e293b] font-medium">{event.organizer}</span>
                    </div>
                  </div>
                </div>

                {/* CARD FOOTER ACTIONS */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2 mt-auto">
                  <div className="flex items-center gap-1 text-[11px] text-[#64748b] font-medium">
                    <Briefcase className="w-3 h-3 text-[#e02419]" />
                    <span>Protocolo Oficial</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAddToCalendar(event)}
                      className="p-1.5 text-gray-500 hover:text-[#e02419] hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Adicionar à Agenda (.ics)"
                    >
                      <CalendarPlus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(event)}
                      className="p-1.5 text-gray-500 hover:text-[#e02419] hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Partilhar Compromisso"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Landmark}
          title="Nenhum compromisso encontrado"
          message="Não foram localizados compromissos institucionais para a categoria ou termo pesquisado."
          actionLabel="Limpar todos os filtros"
          onAction={() => {
            setSelectedCategory('Todas');
            setSearchQuery('');
          }}
        />
      )}
      </PageContainer>
    </div>
  );
};
