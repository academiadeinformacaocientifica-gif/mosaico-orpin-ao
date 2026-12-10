import React from 'react';
import { 
  FolderOpen, 
  Newspaper, 
  Calendar, 
  ThumbsUp, 
  MessageSquare, 
  Bookmark, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { Article, CategoryId } from '../../types';
import { ArticleCard } from '../ArticleCard';
import { PageHero, PageContainer, SectionHeader, EmptyState, HeroStat, cardClass } from '../ui/PageLayout';

interface CategoryPageProps {
  categoryId: CategoryId;
  title: string;
  subtitle: string;
  articles: Article[];
  onOpenArticle: (article: Article) => void;
  onToggleBookmark: (articleId: string) => void;
  onToggleLike: (articleId: string) => void;
  bookmarkedIds: Set<string>;
  likedIds: Set<string>;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  categoryId,
  title,
  subtitle,
  articles,
  onOpenArticle,
  onToggleBookmark,
  onToggleLike,
  bookmarkedIds,
  likedIds,
}) => {
  const featuredArticle = articles[0];
  const restArticles = articles.slice(1);

  return (
    <div className="animate-in fade-in duration-300">
      <PageHero title={title} subtitle={subtitle} eyebrow="Secção de Artigos" icon={Newspaper}>
        <HeroStat icon={Newspaper}>
          {articles.length} {articles.length === 1 ? 'artigo publicado' : 'artigos publicados'}
        </HeroStat>
      </PageHero>

      <PageContainer>
      {/* FEATURED MAIN ARTICLE (IF EXISTS) */}
      {featuredArticle && (
        <div className={`featured-article ${cardClass} overflow-hidden grid grid-cols-1 lg:grid-cols-12 group`}>
          <div className="lg:col-span-7 overflow-hidden h-64 sm:h-80 md:h-96 relative bg-gray-900 cursor-pointer" onClick={() => onOpenArticle(featuredArticle)}>
            <img
              src={featuredArticle.imageUrl}
              alt={featuredArticle.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center bg-white">
            <span className="card-date text-xs text-[#888] font-medium mb-2 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#e02419]" />
              <span>{featuredArticle.date}</span>
            </span>

            <h2
              onClick={() => onOpenArticle(featuredArticle)}
              className="card-title text-lg sm:text-xl font-bold text-[#0f172a] mb-3 leading-snug cursor-pointer group-hover:text-[#e02419] transition-colors"
            >
              {featuredArticle.title}
            </h2>

            <p className="card-description text-xs sm:text-sm text-[#64748b] leading-relaxed mb-6 line-clamp-3">
              {featuredArticle.subtitle || featuredArticle.description}
            </p>

            <div className="card-footer flex justify-between items-center text-xs text-[#777] border-t border-[#f0f0f0] pt-4 mt-auto">
              <div className="card-stats flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onToggleLike(featuredArticle.id)}
                  className={`btn-like flex items-center gap-1.5 cursor-pointer font-medium ${
                    likedIds.has(featuredArticle.id) ? 'text-[#e02419] font-bold' : 'hover:text-[#e02419]'
                  }`}
                >
                  <ThumbsUp className={`w-4 h-4 ${likedIds.has(featuredArticle.id) ? 'fill-current' : ''}`} />
                  <span>{featuredArticle.likes + (likedIds.has(featuredArticle.id) ? 1 : 0)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenArticle(featuredArticle)}
                  className="btn-comment flex items-center gap-1.5 hover:text-[#e02419] cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{featuredArticle.commentsCount}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(featuredArticle.id)}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    bookmarkedIds.has(featuredArticle.id) ? 'text-[#e02419]' : 'text-gray-400 hover:text-gray-700'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${bookmarkedIds.has(featuredArticle.id) ? 'fill-current' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenArticle(featuredArticle)}
                  className="bg-gradient-to-r from-[#e02419] to-[#f95716] hover:brightness-105 text-white text-xs font-bold px-4 py-2 rounded-full flex items-center gap-1 transition-all cursor-pointer shadow-md shadow-red-500/20"
                >
                  <span>Ler Artigo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ALL ARTICLES GRID */}
      {restArticles.length > 0 ? (
        <section>
          <SectionHeader
            title={`Mais Artigos em ${title}`}
            subtitle="Acompanhe as reportagens e reflexões publicadas"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {restArticles.map((art) => (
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
      ) : (
        articles.length === 0 && (
          <EmptyState
            icon={FolderOpen}
            title="Sem artigos nesta secção"
            message="Nenhum artigo encontrado nesta categoria no momento."
          />
        )
      )}
      </PageContainer>
    </div>
  );
};
