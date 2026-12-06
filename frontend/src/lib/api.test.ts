import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, onUnauthorized } from './api'

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('api client', () => {
  it('parses a JSON response and sends the JSON content type', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json({ settings: {} }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(api.getState()).resolves.toEqual({ settings: {} })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/state',
      expect.objectContaining({ headers: { 'Content-Type': 'application/json' } }),
    )
  })

  it('sends the method and serialised body of a write', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json({ id: 'item-1' }))
    vi.stubGlobal('fetch', fetchMock)

    await api.createItem({ tag: 'P-101' })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/load-items',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ tag: 'P-101' }) }),
    )
  })

  it('resolves undefined for a 204 response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })))

    await expect(api.deleteItem('item-1')).resolves.toBeUndefined()
  })

  it('uses the error message from the JSON body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ error: 'nope' }, 400)))

    await expect(api.getState()).rejects.toThrow('nope')
  })

  it('falls back to the status line when the error body is not JSON', async () => {
    const response = new Response('bad gateway', { status: 502, statusText: 'Bad Gateway' })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response))

    await expect(api.getState()).rejects.toThrow('502 Bad Gateway')
  })

  it('notifies the unauthorized handler on a 401 and still throws', async () => {
    const handler = vi.fn()
    onUnauthorized(handler)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ error: 'login required' }, 401)))

    await expect(api.getState()).rejects.toThrow('login required')
    expect(handler).toHaveBeenCalledTimes(1)
  })
})
