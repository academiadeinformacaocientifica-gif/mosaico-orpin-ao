import React, { useState } from 'react';
import { Video as VideoIcon, Play, Search, Filter, Share2, Eye, Calendar, Sparkles, X, Check } from 'lucide-react';
import { VideoItem } from '../../types';
import { initialVideoItems } from '../../data/videosData';
import { PageHero, PageContainer, EmptyState, HeroStat, cardClass, chipClass, searchInputClass, heroPrimaryButton } from '../ui/PageLayout';

interface VideosPageProps {
  items?: VideoItem[];
  onShowToast: (msg: string) => void;
}

function getEmbedUrl(url?: string): { isEmbed: boolean; embedUrl: string } {
  if (!url) return { isEmbed: false, embedUrl: '' };

  const ytMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
  if (ytMatch && ytMatch[1]) {
    return { isEmbed: true, embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0` };
  }

  const vimeoMatch = url.match(/(?:vimeo\.com\/)(\d+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    return { isEmbed: true, embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1` };
  }

  return { isEmbed: false, embedUrl: url };
}

export const VideosPage: React.FC<VideosPageProps> = ({ items = initialVideoItems, onShowToast }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const categories = ['todos', 'Diplomacia', 'Institucional', 'Cultura', 'Cultura & Moda', 'Economia', 'Turismo & Cultura'];

  const filteredVideos = items.filter((item) => {
    const matchesCategory = selectedCategory === 'todos' || item.category === selectedCategory;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="animate-in fade-in duration-300">
      <PageHero
        title="Videoteca Oficial & Reportagens"
        subtitle="Assista aos registos audiovisuais das cimeiras bilaterais, fóruns económicos, entrevistas e eventos culturais da Embaixada."
        eyebrow="Vídeos"
        icon={VideoIcon}
        image={items[0]?.image}
        imageAlt={items[0]?.title}
      >
        {items[0] && (
          <button
            type="button"
            onClick={() => {
              setActiveVideo(items[0]);
              setIsPlaying(true);
            }}
            className={heroPrimaryButton}
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Ver Vídeo em Destaque</span>
          </button>
        )}
        <HeroStat icon={Sparkles}>
          {items.length} {items.length === 1 ? 'vídeo disponível' : 'vídeos disponíveis'}
        </HeroStat>
      </PageHero>

      <PageContainer>
      {/* FILTER & SEARCH BAR */}
      <div className={`${cardClass} p-4 flex flex-col sm:flex-row items-center justify-between gap-4`}>
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 shrink-0 mr-2">
            <Filter className="w-3.5 h-3.5 text-[#e02419]" />
            <span>Categoria:</span>
          </span>

          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`${chipClass(selectedCategory === cat)} shrink-0 capitalize`}
            >
              {cat === 'todos' ? 'Todos os Vídeos' : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar vídeos..."
            className={searchInputClass}
          />
        </div>
      </div>

      {/* VIDEOS GRID */}
      {filteredVideos.length === 0 ? (
        <EmptyState
          icon={VideoIcon}
          title="Nenhum vídeo encontrado"
          message="Tente pesquisar por outro termo ou categoria."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredVideos.map((video) => (
            <div
              key={video.id}
              onClick={() => {
                setActiveVideo(video);
                setIsPlaying(true);
              }}
              className={`${cardClass} overflow-hidden hover:-translate-y-0.5 transition-all cursor-pointer group flex flex-col justify-between`}
            >
              <div className="h-48 overflow-hidden relative bg-gray-900">
                <img
                  src={video.image}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#e02419] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                </div>
                <span className="absolute top-3 left-3 bg-[#e02419] text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded shadow-xs">
                  {video.category}
                </span>
                <span className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-1 rounded">
                  {video.duration}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 mb-2 group-hover:text-[#e02419] transition-colors leading-snug">
                    {video.title}
                  </h3>
                  <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                    {video.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500 font-medium">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#e02419]" />
                    <span>{video.date}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-gray-400" />
                    <span>{video.views}</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      </PageContainer>

      {/* VIDEO PLAYER MODAL */}
      {activeVideo && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200"
          onClick={() => setActiveVideo(null)}
        >
          <div 
            className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[95vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-gray-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="bg-[#e02419] text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                  {activeVideo.category}
                </span>
                <span className="text-xs text-gray-300">Duração: {activeVideo.duration}</span>
              </div>
              <button
                onClick={() => setActiveVideo(null)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* VIDEO PLAYER */}
            <div className="bg-black aspect-video relative flex items-center justify-center overflow-hidden">
              {(() => {
                const embed = getEmbedUrl(activeVideo.videoUrl);
                if (embed.isEmbed) {
                  return (
                    <iframe
                      src={embed.embedUrl}
                      title={activeVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  );
                }
                if (activeVideo.videoUrl) {
                  return (
                    <video
                      src={activeVideo.videoUrl}
                      controls
                      autoPlay
                      className="w-full h-full object-contain bg-black"
                    />
                  );
                }
                return (
                  <>
                    <img
                      src={activeVideo.image}
                      alt={activeVideo.title}
                      className="w-full h-full object-cover opacity-80"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-between p-6">
                      <div className="flex justify-between items-center">
                        <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 animate-pulse">
                          <span className="w-2 h-2 rounded-full bg-white"></span>
                          Transmissão Oficial Mosaico Angola TV
                        </span>
                        <span className="text-xs text-white/80 bg-black/50 px-3 py-1 rounded">
                          {activeVideo.views}
                        </span>
                      </div>

                      <div className="flex flex-col items-center justify-center">
                        {isPlaying ? (
                          <div className="text-center space-y-3 bg-black/60 backdrop-blur-md p-6 rounded-2xl border border-white/20 max-w-lg">
                            <div className="w-14 h-14 rounded-full bg-[#e02419] text-white flex items-center justify-center mx-auto shadow-lg animate-bounce">
                              <Play className="w-6 h-6 fill-white ml-0.5" />
                            </div>
                            <h4 className="text-sm font-bold text-white">A reproduzir vídeo institucional</h4>
                            <p className="text-xs text-gray-300">
                              O sinal oficial da Embaixada de Angola em Espanha está em transmissão contínua.
                            </p>
                            <button
                              onClick={() => setIsPlaying(false)}
                              className="bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
                            >
                              Pausar Reprodução
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setIsPlaying(true)}
                            className="w-16 h-16 rounded-full bg-[#e02419] text-white flex items-center justify-center shadow-2xl hover:scale-110 transition-transform cursor-pointer"
                          >
                            <Play className="w-8 h-8 fill-white ml-1" />
                          </button>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="w-full bg-white/30 h-1.5 rounded-full overflow-hidden cursor-pointer">
                          <div className="bg-[#e02419] w-2/5 h-full"></div>
                        </div>
                        <div className="flex justify-between text-[11px] text-white/80">
                          <span>04:15 / {activeVideo.duration}</span>
                          <span>HD 1080p • Embaixada de Angola</span>
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>

            <div className="p-6 bg-white space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 leading-snug">
                  {activeVideo.title}
                </h2>
                <button
                  onClick={() => {
                    onShowToast('Link do vídeo copiado para a área de transferência!');
                  }}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors cursor-pointer shrink-0"
                >
                  <Share2 className="w-4 h-4 text-[#e02419]" />
                  <span>Partilhar Vídeo</span>
                </button>
              </div>

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                {activeVideo.description}
              </p>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span>Publicado em {activeVideo.date} • Canal Oficial Mosaico Angola</span>
                <span className="font-bold text-[#e02419] flex items-center gap-1">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Conteúdo Oficial Verificado</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
