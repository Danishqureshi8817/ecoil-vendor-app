import {isAxiosError} from 'axios';
import {translate} from '@/i18n/useTranslation';
import {useLanguageStore} from '@/states/languageStore';

const tr = (key: string) => translate(useLanguageStore.getState().language, key);

type ApiErrorBody = {
  message?: string | string[];
  status?: string;
};

function extractResponseMessage(data: unknown): string | null {
  if (!data || typeof data !== 'object') {
    return null;
  }
  const body = data as ApiErrorBody;

  if (body.status === 'Error' && typeof body.message === 'string' && body.message.trim()) {
    return body.message.trim();
  }

  if (Array.isArray(body.message)) {
    const text = body.message.map(m => String(m).trim()).filter(Boolean).join(', ');
    if (text) {
      return text;
    }
  }

  if (typeof body.message === 'string' && body.message.trim()) {
    return body.message.trim();
  }

  return null;
}

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (isAxiosError(err)) {
    const status = err.response?.status;
    const fromBody = extractResponseMessage(err.response?.data);
    if (fromBody) {
      return fromBody;
    }

    if (status === 504) {
      return tr('api.timeout');
    }
    if (!err.response) {
      const code = err.code ?? '';
      if (code === 'ERR_NETWORK' || code === 'ECONNREFUSED' || code === 'ETIMEDOUT') {
        return tr('api.offline');
      }
    }
    if (status === 502 || status === 503 || (status != null && status >= 500)) {
      return tr('api.unavailable');
    }
    if (status) {
      return fallback;
    }
  }
  if (err instanceof Error && err.message && !err.message.startsWith('Request failed')) {
    return err.message;
  }
  return fallback;
}
