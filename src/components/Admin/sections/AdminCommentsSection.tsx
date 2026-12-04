/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  X,
  Trash2,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { Article } from '../../../types';
import {
  CommentStatus,
  ModerationComment,
  commentsAreShared,
  deleteComment,
  fetchCommentsForModeration,
  formatCommentDate,
  setCommentStatus,
} from '../../../lib/commentService';
import { errorMessage } from '../../../lib/saveError';
import { articlePath } from '../../../lib/routes';

type Filter = CommentStatus | 'todos';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'pendente', label: 'Pendentes' },
  { id: 'aprovado', label: 'Aprovados' },
  { id: 'rejeitado', label: 'Rejeitados' },
  { id: 'todos', label: 'Todos' },
];

const STATUS_STYLE: Record<CommentStatus, string> = {
  pendente: 'bg-amber-50 text-amber-700 border-amber-200',
  aprovado: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejeitado: 'bg-gray-100 text-gray-600 border-gray-200',
};

const STATUS_LABEL: Record<CommentStatus, string> = {
  pendente: 'Pendente',
  aprovado: 'Aprovado',
  rejeitado: 'Rejeitado',
};

interface AdminCommentsSectionProps {
  articles: Article[];
  onShowToast: (msg: string) => void;
  /** Chamado após cada alteração, para actualizar o contador de pendentes. */
  onChanged: () => void;
}

export const AdminCommentsSection: React.FC<AdminCommentsSectionProps> = ({
  articles,
  onShowToast,
  onChanged,
}) => {
  const [filter, setFilter] = useState<Filter>('pendente');
  const [comments, setComments] = useState<ModerationComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const articleTitles = useMemo(() => {
    const map = new Map<string, string>();
    articles.forEach((a) => map.set(a.id, a.title));
    return map;
  }, [articles]);

  const load = useCallback(async () => {
    if (!commentsAreShared) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(null);
    try {
      setComments(await fetchCommentsForModeration(filter));
    } catch (err) {
      setLoadError(errorMessage(err, 'Não foi possível carregar os comentários.'));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return comments;
    return comments.filter(
      (c) =>
        c.authorName.toLowerCase().includes(q) ||
        c.content.toLowerCase().includes(q) ||
        (articleTitles.get(c.articleId) || '').toLowerCase().includes(q)
    );
  }, [comments, search, articleTitles]);

  const handleStatus = async (comment: ModerationComment, status: CommentStatus) => {
    setBusyId(comment.id);
    try {
      await setCommentStatus(comment.id, status);
      onShowToast(
        status === 'aprovado'
          ? 'Comentário aprovado e publicado.'
          : status === 'rejeitado'
            ? 'Comentário rejeitado.'
            : 'Comentário devolvido a pendente.'
      );
      // Sai da lista se deixou de corresponder ao filtro actual.
      setComments((prev) =>
        filter === 'todos'
          ? prev.map((c) => (c.id === comment.id ? { ...c, status } : c))
          : prev.filter((c) => c.id !== comment.id)
      );
      onChanged();
    } catch (err) {
      onShowToast(errorMessage(err, 'Não foi possível moderar o comentário.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await deleteComment(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
      onShowToast('Comentário eliminado.');
      onChanged();
    } catch (err) {
      onShowToast(errorMessage(err, 'Não foi possível eliminar o comentário.'));
    } finally {
      setBusyId(null);
      setConfirmDeleteId(null);
    }
  };

  if (!commentsAreShared) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-600">
        A moderação de comentários requer a ligação ao Supabase (variáveis VITE_SUPABASE_URL e
        VITE_SUPABASE_ANON_KEY). Sem ela, os comentários ficam apenas no navegador de cada leitor.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar por autor, texto ou notícia..."
            className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white outline-none focus:border-[#d9251d] transition-colors"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                filter === f.id ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f.label}
            </button>
          ))}
          <button
            onClick={() => void load()}
            title="Actualizar lista"
            aria-label="Actualizar lista"
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loadError && (
        <div className="bg-red-50 border border-red-200 text-[#d9251d] text-sm rounded-xl p-4 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 text-[#d9251d] animate-spin" />
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-gray-300 py-16 text-center">
          <MessageSquare className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-600 font-semibold">
            {filter === 'pendente' ? 'Não há comentários à espera de moderação.' : 'Nenhum comentário encontrado.'}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((c) => {
            const busy = busyId === c.id;
            const title = articleTitles.get(c.articleId);
            return (
              <li key={c.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-gray-900 text-sm">{c.authorName}</span>
                    <span className="text-gray-400">{formatCommentDate(c.createdAt)}</span>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${STATUS_STYLE[c.status]}`}>
                      {STATUS_LABEL[c.status]}
                    </span>
                  </div>
                  <a
                    href={articlePath(c.articleId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-gray-500 hover:text-[#d9251d] flex items-center gap-1 max-w-full"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <span className="truncate max-w-[22rem]">{title || c.articleId}</span>
                  </a>
                </div>

                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line break-words">{c.content}</p>

                <div className="flex flex-wrap items-center justify-end gap-2 mt-3">
                  {c.status !== 'aprovado' && (
                    <button
                      disabled={busy}
                      onClick={() => void handleStatus(c, 'aprovado')}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1 cursor-pointer disabled:opacity-60"
                    >
                      <Check className="w-3.5 h-3.5" /> Aprovar
                    </button>
                  )}
                  {c.status !== 'rejeitado' && (
                    <button
                      disabled={busy}
                      onClick={() => void handleStatus(c, 'rejeitado')}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center gap-1 cursor-pointer disabled:opacity-60"
                    >
                      <X className="w-3.5 h-3.5" /> {c.status === 'aprovado' ? 'Retirar' : 'Rejeitar'}
                    </button>
                  )}
                  {confirmDeleteId === c.id ? (
                    <span className="flex items-center gap-1.5 text-xs">
                      <span className="text-gray-600">Eliminar definitivamente?</span>
                      <button
                        disabled={busy}
                        onClick={() => void handleDelete(c.id)}
                        className="px-2.5 py-1.5 rounded-lg font-bold bg-[#d9251d] hover:bg-[#b81e17] text-white cursor-pointer disabled:opacity-60"
                      >
                        Sim
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
                      >
                        Não
                      </button>
                    </span>
                  ) : (
                    <button
                      disabled={busy}
                      onClick={() => setConfirmDeleteId(c.id)}
                      title="Eliminar comentário"
                      aria-label="Eliminar comentário"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-[#d9251d] hover:bg-red-50 cursor-pointer disabled:opacity-60"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  {busy && <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
