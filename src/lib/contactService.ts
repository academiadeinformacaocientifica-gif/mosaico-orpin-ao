/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { supabase, isSupabaseConfigured } from './supabase';
import { SaveError, toSaveError } from './saveError';

/**
 * Mensagens do formulário de contacto (tabela public.contact_messages).
 *
 * - Visitantes só ENVIAM mensagens; não conseguem ler nenhuma.
 * - Os administradores tratam-nas na secção "Mensagens" do painel.
 */

export const contactIsAvailable = isSupabaseConfigured;

export type ContactSubject = 'Geral' | 'Consular' | 'Economico' | 'Cultural' | 'Imprensa';
export type ContactStatus = 'novo' | 'lido' | 'respondido' | 'arquivado';

export const CONTACT_SUBJECT_LABELS: Record<ContactSubject, string> = {
  Geral: 'Informações Gerais e Institucionais',
  Consular: 'Assuntos Consulares e Vistos',
  Economico: 'Gabinete Económico e Investimento',
  Cultural: 'Sector Cultural e Revista Mosaico Angola',
  Imprensa: 'Gabinete de Imprensa e Comunicação',
};

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: ContactSubject;
  message: string;
  status: ContactStatus;
  createdAt: string;
  handledAt?: string;
}

interface ContactRow {
  id: string;
  name: string;
  email: string;
  subject: ContactSubject;
  message: string;
  status: ContactStatus;
  created_at: string;
  handled_at: string | null;
}

function rowToMessage(row: ContactRow): ContactMessage {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
    handledAt: row.handled_at || undefined,
  };
}

/**
 * Envia uma mensagem à Chancelaria. Lança SaveError com uma mensagem
 * adequada ao visitante se o envio falhar.
 */
export async function submitContactMessage(input: {
  name: string;
  email: string;
  subject: ContactSubject;
  message: string;
}): Promise<void> {
  if (!isSupabaseConfigured) {
    throw new SaveError('O envio de mensagens não está disponível neste momento.');
  }

  // Sem .select(): o visitante não tem permissão para ler mensagens.
  const { error } = await supabase.from('contact_messages').insert({
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    subject: input.subject,
    message: input.message.trim(),
    status: 'novo',
  });

  if (!error) return;

  console.warn('[Mosaico Angola] Falha ao enviar mensagem de contacto:', error);
  if (error.message?.includes('Demasiadas mensagens')) {
    throw new SaveError('Muitas mensagens enviadas neste momento. Tente novamente daqui a um minuto.');
  }
  if (error.code === '23514') {
    throw new SaveError(
      'Verifique os dados: o nome deve ter entre 2 e 100 caracteres, o e-mail deve ser válido e a mensagem deve ter entre 10 e 2000 caracteres.'
    );
  }
  throw new SaveError('Não foi possível enviar a mensagem. Tente novamente mais tarde.');
}

/** Lista para o painel (requer sessão de administrador). */
export async function fetchContactMessages(
  status: ContactStatus | 'todos' = 'novo'
): Promise<ContactMessage[]> {
  let query = supabase
    .from('contact_messages')
    .select('id, name, email, subject, message, status, created_at, handled_at')
    .order('created_at', { ascending: false })
    .limit(500);

  if (status !== 'todos') query = query.eq('status', status);

  const { data, error } = await query;
  if (error) throw toSaveError('Não foi possível carregar as mensagens', error);
  return ((data || []) as ContactRow[]).map(rowToMessage);
}

/** Número de mensagens ainda não lidas. */
export async function countNewContactMessages(): Promise<number> {
  if (!isSupabaseConfigured) return 0;
  const { count, error } = await supabase
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'novo');
  if (error) {
    console.warn('[Mosaico Angola] Não foi possível contar mensagens novas:', error.message);
    return 0;
  }
  return count || 0;
}

export async function setContactMessageStatus(id: string, status: ContactStatus): Promise<void> {
  const { data: sessionData } = await supabase.auth.getSession();
  const adminId = sessionData.session?.user.id ?? null;

  const { data, error } = await supabase
    .from('contact_messages')
    .update({
      status,
      handled_at: status === 'novo' ? null : new Date().toISOString(),
      handled_by: status === 'novo' ? null : adminId,
    })
    .eq('id', id)
    .select('id');

  if (error) throw toSaveError('Não foi possível actualizar a mensagem', error);
  if (!data || data.length === 0) {
    throw new SaveError('Não foi possível actualizar a mensagem: sem permissão ou a mensagem já não existe.');
  }
}

export async function deleteContactMessage(id: string): Promise<void> {
  const { error } = await supabase.from('contact_messages').delete().eq('id', id);
  if (error) throw toSaveError('Não foi possível eliminar a mensagem', error);
}
