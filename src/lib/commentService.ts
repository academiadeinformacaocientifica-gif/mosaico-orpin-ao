/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { supabase, isSupabaseConfigured } from './supabase';
import { Comment } from '../types';
import { SaveError, toSaveError } from './saveError';

/**
 * Comentários dos leitores (tabela public.article_comments).
 *
 * - Visitantes enviam comentários, que entram sempre como 'pendente'.
 * - O público só vê comentários 'aprovado'.
 * - Os administradores moderam na secção "Comentários" do painel.
 *
 * Sem Supabase configurado (desenvolvimento), os comentários continuam a ser
 * guardados apenas no navegador, como antes.
 */

export const commentsAreShared = isSupabaseConfigured;

export type CommentStatus = 'pendente' | 'aprovado' | 'rejeitado';

export interface ModerationComment {
  id: string;
  articleId: string;
  authorName: string;
  content: string;
  status: CommentStatus;
  createdAt: string;
  moderatedAt?: string;
}

interface CommentRow {
  id: string;
  article_id: string;
  author_name: string;
  content: string;
  status: CommentStatus;
  created_at: string;
  moderated_at: string | null;
}

export function formatCommentDate(iso: string): string {
  const date = new Date(iso);
  if (isNaN(date.getTime())) return '';
  return date.toLocaleDateString('pt-PT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function rowToModeration(row: CommentRow): ModerationComment {
  return {
    id: row.id,
    articleId: row.article_id,
    authorName: row.author_name,
    content: row.content,
    status: row.status,
    createdAt: row.created_at,
    moderatedAt: row.moderated_at || undefined,
  };
}

/** Comentários aprovados de uma notícia, do mais recente para o mais antigo. */
export async function fetchApprovedComments(articleId: string): Promise<Comment[]> {
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from('article_comments')
    .select('id, author_name, content, created_at')
    .eq('article_id', articleId)
    .eq('status', 'aprovado')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) {
    console.warn('[Mosaico Angola] Não foi possível carregar os comentários:', error.message);
    return [];
  }

  return (data || []).map((row) => ({
    id: row.id as string,
    author: row.author_name as string,
    content: row.content as string,
    date: formatCommentDate(row.created_at as string),
    likes: 0,
  }));
}

/**
 * Envia um comentário para moderação. Lança SaveError com uma mensagem
 * adequada ao visitante se o envio falhar.
 */
export async function submitComment(
  articleId: string,
  authorName: string,
  content: string
): Promise<void> {
  // Sem .select(): o visitante não tem permissão para ler comentários
  // pendentes, pelo que pedir o registo de volta faria a operação falhar.
  const { error } = await supabase.from('article_comments').insert({
    article_id: articleId,
    author_name: authorName,
    content,
    status: 'pendente',
  });

  if (!error) return;

  console.warn('[Mosaico Angola] Falha ao enviar comentário:', error);
  if (error.message?.includes('Demasiados comentários')) {
    throw new SaveError('Muitos comentários enviados neste momento. Tente novamente daqui a um minuto.');
  }
  if (error.code === '23514') {
    throw new SaveError('O nome deve ter entre 2 e 60 caracteres e o comentário entre 3 e 1000.');
  }
  throw new SaveError('Não foi possível enviar o comentário. Tente novamente mais tarde.');
}

/** Lista para o painel de moderação (requer sessão de administrador). */
export async function fetchCommentsForModeration(
  status: CommentStatus | 'todos' = 'pendente'
): Promise<ModerationComment[]> {
  let query = supabase
    .from('article_comments')
    .select('id, article_id, author_name, content, status, created_at, moderated_at')
    .order('created_at', { ascending: false })
    .limit(300);

  if (status !== 'todos') {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) throw toSaveError('Não foi possível carregar os comentários', error);
  return ((data || []) as CommentRow[]).map(rowToModeration);
}

/** Número de comentários à espera de moderação. */
export async function countPendingComments(): Promise<number> {
  if (!isSupabaseConfigured) return 0;
  const { count, error } = await supabase
    .from('article_comments')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'pendente');
  if (error) {
    console.warn('[Mosaico Angola] Não foi possível contar comentários pendentes:', error.message);
    return 0;
  }
  return count || 0;
}

export async function setCommentStatus(id: string, status: CommentStatus): Promise<void> {
  const { data: sessionData } = await supabase.auth.getSession();
  const moderatorId = sessionData.session?.user.id ?? null;

  const { data, error } = await supabase
    .from('article_comments')
    .update({
      status,
      moderated_at: new Date().toISOString(),
      moderated_by: moderatorId,
    })
    .eq('id', id)
    .select('id');

  if (error) throw toSaveError('Não foi possível moderar o comentário', error);
  if (!data || data.length === 0) {
    throw new SaveError(
      'Não foi possível moderar o comentário: sem permissão ou o comentário já não existe.'
    );
  }
}

export async function deleteComment(id: string): Promise<void> {
  const { error } = await supabase.from('article_comments').delete().eq('id', id);
  if (error) throw toSaveError('Não foi possível eliminar o comentário', error);
}
