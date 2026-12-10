/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Archive,
  CheckCheck,
  Eye,
  Inbox,
  Loader2,
  Mail,
  RefreshCw,
  Reply,
  RotateCcw,
  Search,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import {
  CONTACT_SUBJECT_LABELS,
  ContactMessage,
  ContactStatus,
  contactIsAvailable,
  deleteContactMessage,
  fetchContactMessages,
  setContactMessageStatus,
} from '../../../lib/contactService';
import { errorMessage } from '../../../lib/saveError';

type Filter = ContactStatus | 'todos';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'novo', label: 'Novas' },
  { id: 'lido', label: 'Lidas' },
  { id: 'respondido', label: 'Respondidas' },
  { id: 'arquivado', label: 'Arquivadas' },
  { id: 'todos', label: 'Todas' },
];

const STATUS_STYLE: Record<ContactStatus, string> = {
  novo: 'bg-amber-50 text-amber-700 border-amber-200',
  lido: 'bg-sky-50 text-sky-700 border-sky-200',
  respondido: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  arquivado: 'bg-gray-100 text-gray-600 border-gray-200',
};

const STATUS_LABEL: Record<ContactStatus, string> = {
  novo: 'Nova',
  lido: 'Lida',
  respondido: 'Respondida',
  arquivado: 'Arquivada',
};

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString('pt-PT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

interface AdminMessagesSectionProps {
  onShowToast: (msg: string) => void;
  /** Chamado após cada alteração, para actualizar o contador de mensagens novas. */
  onChanged: () => void;
}

export const AdminMessagesSection: React.FC<AdminMessagesSectionProps> = ({ onShowToast, onChanged }) => {
  const [filter, setFilter] = useState<Filter>('novo');
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    if (!contactIsAvailable) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(null);
    try {
      setMessages(await fetchContactMessages(filter));
    } catch (err) {
      setLoadError(errorMessage(err, 'Não foi possível carregar as mensagens.'));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
    );
  }, [messages, search]);

  const handleStatus = async (msg: ContactMessage, status: ContactStatus, silent = false) => {
    setBusyId(msg.id);
    try {
      await setContactMessageStatus(msg.id, status);
      if (!silent) {
        onShowToast(
          status === 'respondido'
            ? 'Mensagem marcada como respondida.'
            : status === 'arquivado'
              ? 'Mensagem arquivada.'
              : status === 'lido'
                ? 'Mensagem marcada como lida.'
                : 'Mensagem marcada como nova.'
        );
      }
      setMessages((prev) =>
        filter === 'todos' || filter === status
          ? prev.map((m) => (m.id === msg.id ? { ...m, status } : m))
          : prev.filter((m) => m.id !== msg.id)
      );
      onChanged();
    } catch (err) {
      onShowToast(errorMessage(err, 'Não foi possível actualizar a mensagem.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleReply = (msg: ContactMessage) => {
    const subject = `Re: ${CONTACT_SUBJECT_LABELS[msg.subject]} — Embaixada de Angola`;
    const quoted = msg.message
      .split('\n')
      .map((l) => `> ${l}`)
      .join('\n');
    const body = `Caro(a) ${msg.name},\n\n\n\n---\nEm ${formatDateTime(msg.createdAt)} escreveu:\n${quoted}`;
    window.location.href = `mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (msg.status === 'novo') void handleStatus(msg, 'lido', true);
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await deleteContactMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      onShowToast('Mensagem eliminada.');
      onChanged();
    } catch (err) {
      onShowToast(errorMessage(err, 'Não foi possível eliminar a mensagem.'));
    } finally {
      setBusyId(null);
      setConfirmDeleteId(null);
    }
  };

  if (!contactIsAvailable) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-600">
        As mensagens do formulário de contacto requerem a ligação ao Supabase (variáveis VITE_SUPABASE_URL e
        VITE_SUPABASE_ANON_KEY). Sem ela, o formulário mostra apenas o e-mail da Chancelaria.
      </div>
    );
  }

  const actionBtn =
    'px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-60 transition-colors';

  return (
    <div className="space-y-4">
      <div className="bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar por nome, e-mail ou texto..."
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
          <Inbox className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-600 font-semibold">
            {filter === 'novo' ? 'Não há mensagens novas.' : 'Nenhuma mensagem encontrada.'}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((m) => {
            const busy = busyId === m.id;
            return (
              <li
                key={m.id}
                className={`bg-white rounded-xl border p-4 shadow-xs ${
                  m.status === 'novo' ? 'border-amber-300' : 'border-gray-200'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-gray-900 text-sm">{m.name}</span>
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${STATUS_STYLE[m.status]}`}>
                        {STATUS_LABEL[m.status]}
                      </span>
                    </div>
                    <a
                      href={`mailto:${m.email}`}
                      className="text-xs text-gray-500 hover:text-[#d9251d] flex items-center gap-1 mt-0.5 break-all"
                    >
                      <Mail className="w-3 h-3 shrink-0" />
                      {m.email}
                    </a>
                  </div>
                  <div className="text-right text-[11px] text-gray-500">
                    <div className="font-semibold text-gray-700">{CONTACT_SUBJECT_LABELS[m.subject]}</div>
                    <div>{formatDateTime(m.createdAt)}</div>
                  </div>
                </div>

                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line break-words bg-gray-50 rounded-lg p-3">
                  {m.message}
                </p>

                <div className="flex flex-wrap items-center justify-end gap-2 mt-3">
                  <button
                    disabled={busy}
                    onClick={() => handleReply(m)}
                    className={`${actionBtn} bg-[#d9251d] hover:bg-[#b81e17] text-white`}
                  >
                    <Reply className="w-3.5 h-3.5" /> Responder por e-mail
                  </button>
                  {m.status === 'novo' && (
                    <button
                      disabled={busy}
                      onClick={() => void handleStatus(m, 'lido')}
                      className={`${actionBtn} bg-gray-100 hover:bg-gray-200 text-gray-700`}
                    >
                      <Eye className="w-3.5 h-3.5" /> Marcar como lida
                    </button>
                  )}
                  {m.status !== 'respondido' && (
                    <button
                      disabled={busy}
                      onClick={() => void handleStatus(m, 'respondido')}
                      className={`${actionBtn} bg-emerald-600 hover:bg-emerald-700 text-white`}
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Respondida
                    </button>
                  )}
                  {m.status !== 'arquivado' ? (
                    <button
                      disabled={busy}
                      onClick={() => void handleStatus(m, 'arquivado')}
                      className={`${actionBtn} bg-gray-100 hover:bg-gray-200 text-gray-700`}
                    >
                      <Archive className="w-3.5 h-3.5" /> Arquivar
                    </button>
                  ) : (
                    <button
                      disabled={busy}
                      onClick={() => void handleStatus(m, 'lido')}
                      className={`${actionBtn} bg-gray-100 hover:bg-gray-200 text-gray-700`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Desarquivar
                    </button>
                  )}
                  {confirmDeleteId === m.id ? (
                    <span className="flex items-center gap-1.5 text-xs">
                      <span className="text-gray-600">Eliminar definitivamente?</span>
                      <button
                        disabled={busy}
                        onClick={() => void handleDelete(m.id)}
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
                      onClick={() => setConfirmDeleteId(m.id)}
                      title="Eliminar mensagem"
                      aria-label="Eliminar mensagem"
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
