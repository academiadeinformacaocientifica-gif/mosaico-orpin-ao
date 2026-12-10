import React, { useState } from 'react';
import { Newspaper, Filter, Sparkles } from 'lucide-react';
import { Article } from '../../types';
import { ArticleCard } from '../ArticleCard';
import { PageHero, PageContainer, EmptyState, HeroStat, chipClass, cardClass } from '../ui/PageLayout';

interface FeedPageProps {
  articles: Article[];
  onOpenArticle: (article: Article) => void;
  onToggleBookmark: (articleId: string) => void;
  onToggleLike: (articleId: string) => void;
  bookmarkedIds: Set<string>;
  likedIds: Set<string>;
}

export const FeedPage: React.FC<FeedPageProps> = ({
  articles,
  onOpenArticle,
  onToggleBookmark,
  onToggleLike,
  bookmarkedIds,
  likedIds,
}) => {
  const [selectedTag, setSelectedTag] = useState<string>('todos');

  // Extract all unique tags
  const allTags = Array.from(
    new Set(articles.flatMap((a) => a.tags || []))
  );

  const filteredArticles = selectedTag === 'todos'
    ? articles
    : articles.filter((a) => a.tags?.includes(selectedTag));

  return (
    <div className="animate-in fade-in duration-300">
      <PageHero
        title="Meu Feed Personalizado"
        subtitle="Filtre as publicações e análises de acordo com os seus interesses e tópicos preferidos."
        eyebrow="Feed Personalizado"
        icon={Sparkles}
      >
        <HeroStat icon={Newspaper}>
          {filteredArticles.length} {filteredArticles.length === 1 ? 'publicação' : 'publicações'}
        </HeroStat>
      </PageHero>

      <PageContainer>
        {/* TOPIC FILTER CHIPS */}
        <div className={`${cardClass} p-4 flex items-center gap-2 overflow-x-auto`}>
          <span className="text-xs font-bold text-[#64748b] uppercase tracking-wider flex items-center gap-1.5 shrink-0 mr-2">
            <Filter className="w-3.5 h-3.5 text-[#e02419]" />
            <span>Tópicos:</span>
          </span>

          <button onClick={() => setSelectedTag('todos')} className={`${chipClass(selectedTag === 'todos')} shrink-0`}>
            Todos os Tópicos
          </button>

          {allTags.map((tag) => (
            <button key={tag} onClick={() => setSelectedTag(tag)} className={`${chipClass(selectedTag === tag)} shrink-0`}>
              #{tag}
            </button>
          ))}
        </div>

        {/* FEED GRID */}
        {filteredArticles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((art) => (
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
        ) : (
          <EmptyState
            icon={Newspaper}
            title="Sem publicações neste tópico"
            message="Escolha outro tópico para ver mais publicações."
          />
        )}
      </PageContainer>
    </div>
  );
};
