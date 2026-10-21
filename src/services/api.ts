import type {
  Budsjett,
  Bruker,
  Kategori,
  Konto,
  Sparemaal,
  Transaksjon,
} from '../types/database';

export interface InitialData {
  brukere: Bruker[];
  kontoer: Konto[];
  kategorier: Kategori[];
  transaksjoner: Transaksjon[];
  budsjetter: Budsjett[];
  sparemaal: Sparemaal[];
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    });
  } catch {
    throw new Error('Får ikke kontakt med SaldoFlow API. Kontroller at npm run dev kjører.');
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error ?? `Forespørselen feilet (${response.status}).`);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function getInitialData() {
  return request<InitialData>('/api/initial-data');
}

export function createTransaction(transaction: Omit<Transaksjon, 'transaksjon_id'>) {
  return request<Transaksjon>('/api/transaksjoner', {
    method: 'POST',
    body: JSON.stringify(transaction),
  });
}

export function deleteTransaction(transactionId: number) {
  return request<void>(`/api/transaksjoner/${transactionId}`, { method: 'DELETE' });
}
