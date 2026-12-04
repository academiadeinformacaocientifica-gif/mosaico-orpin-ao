/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Erro de gravação no Supabase com mensagem legível para o painel.
 *
 * Quando o Supabase está configurado, as operações de escrita (criar, editar,
 * eliminar, enviar ficheiros) NÃO devem cair silenciosamente para o
 * armazenamento local do navegador: o editor julgaria que publicou, mas o
 * público nunca veria a alteração. Em vez disso lançam SaveError, que os
 * formulários do painel apresentam ao utilizador.
 */
export class SaveError extends Error {
  readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'SaveError';
    this.code = code;
  }
}

interface SupabaseLikeError {
  code?: string;
  message?: string;
  statusCode?: string | number;
}

function describe(error: unknown): { message: string; code?: string } {
  if (!error) {
    return { message: 'o servidor não devolveu o registo gravado.' };
  }

  const e = error as SupabaseLikeError;
  const code = e.code;
  const raw = (e.message || String(error)).toLowerCase();
  const status = String(e.statusCode ?? '');

  if (
    code === '42501' ||
    status === '403' ||
    raw.includes('row-level security') ||
    raw.includes('permission denied') ||
    raw.includes('unauthorized')
  ) {
    return {
      code,
      message:
        'sem permissão. Confirme que a sua conta está autorizada (tabela mosaico_admins) e volte a iniciar sessão.',
    };
  }
  if (code === 'PGRST116') {
    return {
      code,
      message:
        'o registo não foi encontrado ou a sua conta não tem permissão para o alterar.',
    };
  }
  if (code === '23505') {
    return { code, message: 'já existe um registo com o mesmo identificador.' };
  }
  if (
    raw.includes('failed to fetch') ||
    raw.includes('networkerror') ||
    raw.includes('network request failed') ||
    raw.includes('load failed')
  ) {
    return { code, message: 'sem ligação ao servidor. Verifique a internet e tente novamente.' };
  }
  if (status === '413' || raw.includes('exceeded the maximum allowed size') || raw.includes('payload too large')) {
    return { code, message: 'o ficheiro é demasiado grande para o armazenamento.' };
  }

  return { code, message: e.message || 'erro desconhecido do servidor.' };
}

/** Converte qualquer erro numa SaveError com o prefixo indicado. */
export function toSaveError(action: string, error: unknown): SaveError {
  if (error instanceof SaveError) return error;
  const { message, code } = describe(error);
  console.error(`[Mosaico Angola] ${action}:`, error);
  return new SaveError(`${action}: ${message}`, code);
}

/** Texto a mostrar ao utilizador a partir de um erro qualquer. */
export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
