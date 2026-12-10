import React from 'react';
import { Bookmark, Trash2, FolderHeart } from 'lucide-react';
import { Article } from '../../types';
import { ArticleCard } from '../ArticleCard';
import { PageHero, PageContainer, EmptyState, HeroStat, heroSecondaryButton } from '../ui/PageLayout';

interface FavoritesPageProps {
  favoriteArticles: Article[];
  onOpenArticle: (article: Article) => void;
  onToggleBookmark: (articleId: string) => void;
  onToggleLike: (articleId: string) => void;
  bookmarkedIds: Set<string>;
  likedIds: Set<string>;
  onClearAllFavorites: () => void;
}

export const FavoritesPage: React.FC<FavoritesPageProps> = ({
  favoriteArticles,
  onOpenArticle,
  onToggleBookmark,
  onToggleLike,
  bookmarkedIds,
  likedIds,
  onClearAllFavorites,
}) => {
  return (
    <div className="animate-in fade-in duration-300">
      <PageHero
        title="Os Seus Artigos Favoritos"
        subtitle="Artigos e notícias guardados para leitura posterior no seu dispositivo."
        eyebrow="Leitura Guardada"
        icon={Bookmark}
      >
        <HeroStat icon={Bookmark}>
          {favoriteArticles.length} {favoriteArticles.length === 1 ? 'artigo guardado' : 'artigos guardados'}
        </HeroStat>
        {favoriteArticles.length > 0 && (
          <button
            type="button"
            onClick={onClearAllFavorites}
            className={heroSecondaryButton}
            title="Limpar todos os favoritos"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#e02419]" />
            <span>Limpar Tudo</span>
          </button>
        )}
      </PageHero>

      <PageContainer>
        {favoriteArticles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoriteArticles.map((art) => (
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
            icon={FolderHeart}
            title="Ainda não tem artigos guardados"
            message={
              <>
                Clique no ícone de marcador (<Bookmark className="w-3.5 h-3.5 inline mx-1 text-[#94a3b8]" />) em qualquer artigo ou notícia para guardar e aceder facilmente aqui.
              </>
            }
          />
        )}
      </PageContainer>
    </div>
  );
};
