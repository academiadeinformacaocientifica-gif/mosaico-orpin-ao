/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { supabase, isSupabaseConfigured } from './supabase';
import { SaveError, toSaveError } from './saveError';

/**
 * Subscritores do boletim informativo (tabela public.newsletter_subscribers).
 *
 * - Visitantes subscrevem através da função mosaico_subscribe_newsletter,
 *   que não revela se o e-mail já estava na lista.
 * - Os administradores gerem e exportam na secção "Subscritores" do painel.
 */

export const newsletterIsAvailable = isSupabaseConfigured;

export type SubscriberStatus = 'ativo' | 'cancelado';

export interface NewsletterSubscriber {
  id: string;
  email: string;
  status: SubscriberStatus;
  consentAt: string;
  createdAt: string;
  cancelledAt?: string;
}

interface SubscriberRow {
  id: string;
  email: string;
  status: SubscriberStatus;
  consent_at: string;
  created_at: string;
  cancelled_at: string | null;
}

/** Subscreve o boletim (o visitante já deu consentimento no formulário). */
export async function subscribeNewsletter(email: string): Promise<void> {
  if (!isSupabaseConfigured) {
    throw new SaveError('A subscrição do boletim não está disponível neste momento.');
  }

  const { error } = await supabase.rpc('mosaico_subscribe_newsletter', { p_email: email });
  if (!error) return;

  console.warn('[Mosaico Angola] Falha na subscrição do boletim:', error);
  if (error.message?.includes('Demasiadas subscrições')) {
    throw new SaveError('Muitas subscrições neste momento. Tente novamente daqui a um minuto.');
  }
  if (error.code === '22023') {
    throw new SaveError('Por favor, introduza um endereço de e-mail válido.');
  }
  throw new SaveError('Não foi possível concluir a subscrição. Tente novamente mais tarde.');
}

/** Lista para o painel (requer sessão de administrador). */
export async function fetchSubscribers(
  status: SubscriberStatus | 'todos' = 'ativo'
): Promise<NewsletterSubscriber[]> {
  let query = supabase
    .from('newsletter_subscribers')
    .select('id, email, status, consent_at, created_at, cancelled_at')
    .order('created_at', { ascending: false })
    .limit(5000);

  if (status !== 'todos') query = query.eq('status', status);

  const { data, error } = await query;
  if (error) throw toSaveError('Não foi possível carregar os subscritores', error);
  return ((data || []) as SubscriberRow[]).map((row) => ({
    id: row.id,
    email: row.email,
    status: row.status,
    consentAt: row.consent_at,
    createdAt: row.created_at,
    cancelledAt: row.cancelled_at || undefined,
  }));
}

export async function setSubscriberStatus(id: string, status: SubscriberStatus): Promise<void> {
  const { data, error } = await supabase
    .from('newsletter_subscribers')
    .update({
      status,
      cancelled_at: status === 'cancelado' ? new Date().toISOString() : null,
    })
    .eq('id', id)
    .select('id');

  if (error) throw toSaveError('Não foi possível actualizar o subscritor', error);
  if (!data || data.length === 0) {
    throw new SaveError('Não foi possível actualizar o subscritor: sem permissão ou o registo já não existe.');
  }
}

export async function deleteSubscriber(id: string): Promise<void> {
  const { error } = await supabase.from('newsletter_subscribers').delete().eq('id', id);
  if (error) throw toSaveError('Não foi possível eliminar o subscritor', error);
}

/** Gera um CSV (UTF-8 com BOM, separado por ";", compatível com Excel). */
export function subscribersToCsv(list: NewsletterSubscriber[]): string {
  const escape = (v: string) => {
    // Evita fórmulas ao abrir no Excel (injecção CSV).
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const header = ['E-mail', 'Estado', 'Data do consentimento', 'Cancelado em'];
  const rows = list.map((s) =>
    [s.email, s.status, s.consentAt, s.cancelledAt ?? ''].map(escape).join(';')
  );
  return String.fromCharCode(0xfeff) + [header.map(escape).join(';'), ...rows].join('\r\n');
}

/** Número de subscritores ativos (painel). */
export async function countActiveSubscribers(): Promise<number> {
  if (!isSupabaseConfigured) return 0;
  const { count, error } = await supabase
    .from('newsletter_subscribers')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'ativo');
  if (error) {
    console.warn('[Mosaico Angola] Não foi possível contar subscritores:', error.message);
    return 0;
  }
  return count || 0;
}
