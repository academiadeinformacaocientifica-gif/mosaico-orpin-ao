import React from 'react';
import { FileText, Feather } from 'lucide-react';
import { Article } from '../../types';
import { ArticleCard } from '../ArticleCard';
import { PageHero, PageContainer, EmptyState, HeroStat } from '../ui/PageLayout';

interface BlogPageProps {
  articles: Article[];
  onOpenArticle: (article: Article) => void;
  onToggleBookmark: (articleId: string) => void;
  onToggleLike: (articleId: string) => void;
  bookmarkedIds: Set<string>;
  likedIds: Set<string>;
}

export const BlogPage: React.FC<BlogPageProps> = ({
  articles,
  onOpenArticle,
  onToggleBookmark,
  onToggleLike,
  bookmarkedIds,
  likedIds,
}) => {
  return (
    <div className="animate-in fade-in duration-300">
      <PageHero
        title="Blog & Colunas de Opinião"
        subtitle="Ensaios, reflexões diplomáticas e artigos de opinião dos colaboradores da Revista Mosaico Angola."
        eyebrow="Opinião"
        icon={Feather}
      >
        <HeroStat icon={FileText}>
          {articles.length} {articles.length === 1 ? 'coluna publicada' : 'colunas publicadas'}
        </HeroStat>
      </PageHero>

      <PageContainer>
        {articles.length === 0 ? (
          <EmptyState
            icon={Feather}
            title="Nenhuma matéria no blog publicada de momento"
            message="Novos ensaios, colunas e reflexões de opinião serão disponibilizados em breve pelos nossos autores e colunistas."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((art) => (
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
        )}
      </PageContainer>
    </div>
  );
};
