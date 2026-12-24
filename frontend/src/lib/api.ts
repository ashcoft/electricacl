import type {
  AppState,
  AuthStatus,
  CableCircuit,
  CableReference,
  CableState,
  CalcSettings,
  CathodicItem,
  CathodicState,
  LoadItem,
} from '../types'

/** Called whenever the API rejects a request because the session is gone. */
let unauthorizedHandler: (() => void) | null = null

export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler
}

/**
 * GitHub Pages builds ship the state captured from the real engine, so the
 * site is browsable without the Rust server. Nothing can be edited there: the
 * numbers on screen come from the server that produced the snapshot.
 */
export const demoMode = import.meta.env.VITE_DEMO === '1'

const DEMO_STATE_URL = `${import.meta.env.BASE_URL}demo/state.json`
const DEMO_CABLE_URL = `${import.meta.env.BASE_URL}demo/cable-state.json`
const DEMO_CATHODIC_URL = `${import.meta.env.BASE_URL}demo/cathodic-state.json`

const demoAuthStatus: AuthStatus = {
  authenticated: true,
  user: 'demo',
  cap_endpoint: null,
  cap_required: false,
}

async function demoRequest<T>(url: string, method: string): Promise<T> {
  if (method !== 'GET') {
    throw new Error('Read-only demo: clone the repository and run it locally to edit data')
  }
  if (url === '/api/auth/config') return demoAuthStatus as T
  const file =
    url === '/api/state'
      ? DEMO_STATE_URL
      : url === '/api/cable/state'
        ? DEMO_CABLE_URL
        : url === '/api/cathodic/state'
          ? DEMO_CATHODIC_URL
          : null
  if (!file) throw new Error(`${url} is not available in the demo build`)
  const response = await fetch(file)
  if (!response.ok) {
    throw new Error(`Demo data is missing (${response.status} ${response.statusText})`)
  }
  return (await response.json()) as T
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  if (demoMode) return demoRequest<T>(url, init?.method ?? 'GET')
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (response.status === 401) {
    unauthorizedHandler?.()
  }
  if (!response.ok) {
    let message = `${response.status} ${response.statusText}`
    try {
      const body = (await response.json()) as { error?: string }
      if (body.error) message = body.error
    } catch {
      /* response without JSON body */
    }
    throw new Error(message)
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export const api = {
  authStatus: () => request<AuthStatus>('/api/auth/config'),

  login: (username: string, password: string, capToken: string | null) =>
    request<{ user: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password, cap_token: capToken }),
    }),

  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  getState: () => request<AppState>('/api/state'),

  saveSettings: (settings: CalcSettings) =>
    request<CalcSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),

  createItem: (item: Partial<LoadItem>) =>
    request<LoadItem>('/api/load-items', {
      method: 'POST',
      body: JSON.stringify(item),
    }),

  updateItem: (item: LoadItem) =>
    request<LoadItem>(`/api/load-items/${item.id}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    }),

  deleteItem: (id: string) =>
    request<void>(`/api/load-items/${id}`, { method: 'DELETE' }),

  duplicateItem: (id: string) =>
    request<LoadItem>(`/api/load-items/${id}/duplicate`, { method: 'POST' }),

  resetItems: () =>
    request<{ restored: number }>('/api/load-items/reset', { method: 'POST' }),

  getCableState: () => request<CableState>('/api/cable/state'),

  createCableCircuit: (circuit: Partial<CableCircuit>) =>
    request<CableCircuit>('/api/cable/circuits', {
      method: 'POST',
      body: JSON.stringify(circuit),
    }),

  updateCableCircuit: (circuit: CableCircuit) =>
    request<CableCircuit>(`/api/cable/circuits/${circuit.id}`, {
      method: 'PUT',
      body: JSON.stringify(circuit),
    }),

  deleteCableCircuit: (id: string) =>
    request<void>(`/api/cable/circuits/${id}`, { method: 'DELETE' }),

  duplicateCableCircuit: (id: string) =>
    request<CableCircuit>(`/api/cable/circuits/${id}/duplicate`, { method: 'POST' }),

  resetCableCircuits: () =>
    request<{ restored: number }>('/api/cable/circuits/reset', { method: 'POST' }),

  saveCableReference: (reference: CableReference[]) =>
    request<{ reference_rows: number }>('/api/cable/reference', {
      method: 'PUT',
      body: JSON.stringify({ reference }),
    }),

  getCathodicState: () => request<CathodicState>('/api/cathodic/state'),

  createCathodicItem: (item: Partial<CathodicItem>) =>
    request<CathodicItem>('/api/cathodic/items', {
      method: 'POST',
      body: JSON.stringify(item),
    }),

  updateCathodicItem: (item: CathodicItem) =>
    request<CathodicItem>(`/api/cathodic/items/${item.id}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    }),

  deleteCathodicItem: (id: string) =>
    request<void>(`/api/cathodic/items/${id}`, { method: 'DELETE' }),

  duplicateCathodicItem: (id: string) =>
    request<CathodicItem>(`/api/cathodic/items/${id}/duplicate`, { method: 'POST' }),

  resetCathodicItems: () =>
    request<{ restored: number }>('/api/cathodic/items/reset', { method: 'POST' }),

  cathodicCsvUrl: '/api/export/cathodic.csv',

  cableCsvUrl: '/api/export/cable.csv',

  exportUrl: '/api/export/csv',
  pdfUrl: '/api/export/pdf',
}
