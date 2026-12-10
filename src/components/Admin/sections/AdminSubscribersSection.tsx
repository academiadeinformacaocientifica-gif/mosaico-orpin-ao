/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  UserMinus,
  Users,
} from 'lucide-react';
import {
  NewsletterSubscriber,
  SubscriberStatus,
  deleteSubscriber,
  fetchSubscribers,
  newsletterIsAvailable,
  setSubscriberStatus,
  subscribersToCsv,
} from '../../../lib/newsletterService';
import { errorMessage } from '../../../lib/saveError';

type Filter = SubscriberStatus | 'todos';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'ativo', label: 'Ativos' },
  { id: 'cancelado', label: 'Cancelados' },
  { id: 'todos', label: 'Todos' },
];

const formatDate = (iso: string) => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' });
};

interface AdminSubscribersSectionProps {
  onShowToast: (msg: string) => void;
  /** Chamado após cada alteração, para actualizar o contador de subscritores. */
  onChanged: () => void;
}

export const AdminSubscribersSection: React.FC<AdminSubscribersSectionProps> = ({ onShowToast, onChanged }) => {
  const [filter, setFilter] = useState<Filter>('ativo');
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    if (!newsletterIsAvailable) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(null);
    try {
      setSubscribers(await fetchSubscribers(filter));
    } catch (err) {
      setLoadError(errorMessage(err, 'Não foi possível carregar os subscritores.'));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? subscribers.filter((s) => s.email.includes(q)) : subscribers;
  }, [subscribers, search]);

  const handleStatus = async (sub: NewsletterSubscriber, status: SubscriberStatus) => {
    setBusyId(sub.id);
    try {
      await setSubscriberStatus(sub.id, status);
      onShowToast(status === 'cancelado' ? 'Subscrição cancelada.' : 'Subscrição reactivada.');
      setSubscribers((prev) =>
        filter === 'todos'
          ? prev.map((s) => (s.id === sub.id ? { ...s, status } : s))
          : prev.filter((s) => s.id !== sub.id)
      );
      onChanged();
    } catch (err) {
      onShowToast(errorMessage(err, 'Não foi possível actualizar o subscritor.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await deleteSubscriber(id);
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
      onShowToast('Subscritor eliminado.');
      onChanged();
    } catch (err) {
      onShowToast(errorMessage(err, 'Não foi possível eliminar o subscritor.'));
    } finally {
      setBusyId(null);
      setConfirmDeleteId(null);
    }
  };

  const handleExport = () => {
    if (visible.length === 0) {
      onShowToast('Não há subscritores para exportar.');
      return;
    }
    const blob = new Blob([subscribersToCsv(visible)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscritores-boletim-${filter}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onShowToast(`${visible.length} subscritor(es) exportado(s).`);
  };

  if (!newsletterIsAvailable) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-600">
        Os subscritores do boletim requerem a ligação ao Supabase (variáveis VITE_SUPABASE_URL e
        VITE_SUPABASE_ANON_KEY).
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
            onChange={(e) => setSearch(e.target.value.toLowerCase())}
            placeholder="Pesquisar por e-mail..."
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
            onClick={handleExport}
            className="px-3 py-1 rounded-lg text-xs font-bold bg-[#d9251d] hover:bg-[#b81e17] text-white flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Exportar CSV
          </button>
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
          <Users className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-600 font-semibold">Nenhum subscritor encontrado.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
          <p className="px-4 py-2.5 text-xs text-gray-500 border-b border-gray-100">
            {visible.length} subscritor(es) {search ? 'encontrado(s)' : 'nesta lista'}
          </p>
          <ul className="divide-y divide-gray-100">
            {visible.map((s) => {
              const busy = busyId === s.id;
              return (
                <li key={s.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 break-all">{s.email}</p>
                    <p className="text-[11px] text-gray-500">
                      Consentimento em {formatDate(s.consentAt)}
                      {s.status === 'cancelado' && s.cancelledAt ? ` · Cancelado em ${formatDate(s.cancelledAt)}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                        s.status === 'ativo'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-gray-100 text-gray-600 border-gray-200'
                      }`}
                    >
                      {s.status === 'ativo' ? 'Ativo' : 'Cancelado'}
                    </span>
                    {s.status === 'ativo' ? (
                      <button
                        disabled={busy}
                        onClick={() => void handleStatus(s, 'cancelado')}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center gap-1 cursor-pointer disabled:opacity-60"
                      >
                        <UserMinus className="w-3.5 h-3.5" /> Cancelar
                      </button>
                    ) : (
                      <button
                        disabled={busy}
                        onClick={() => void handleStatus(s, 'ativo')}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center gap-1 cursor-pointer disabled:opacity-60"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Reactivar
                      </button>
                    )}
                    {confirmDeleteId === s.id ? (
                      <span className="flex items-center gap-1.5 text-xs">
                        <span className="text-gray-600">Eliminar?</span>
                        <button
                          disabled={busy}
                          onClick={() => void handleDelete(s.id)}
                          className="px-2.5 py-1 rounded-lg font-bold bg-[#d9251d] hover:bg-[#b81e17] text-white cursor-pointer disabled:opacity-60"
                        >
                          Sim
                        </button>
                        <button
                          disabled={busy}
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 rounded-lg font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
                        >
                          Não
                        </button>
                      </span>
                    ) : (
                      <button
                        disabled={busy}
                        onClick={() => setConfirmDeleteId(s.id)}
                        title="Eliminar subscritor"
                        aria-label="Eliminar subscritor"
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
        </div>
      )}
    </div>
  );
};
