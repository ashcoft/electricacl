import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('VITE_DEMO', '1')
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('demo build', () => {
  it('reads the state from the captured snapshot instead of the API', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json({ items: [] }))
    vi.stubGlobal('fetch', fetchMock)
    const { api, demoMode } = await import('./api')

    expect(demoMode).toBe(true)
    await expect(api.getState()).resolves.toEqual({ items: [] })
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/demo/state.json'))
  })

  it('treats the visitor as an authenticated demo user', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { api } = await import('./api')

    await expect(api.authStatus()).resolves.toEqual({
      authenticated: true,
      user: 'demo',
      cap_endpoint: null,
      cap_required: false,
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('refuses writes so the snapshot stays authoritative', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({})))
    const { api } = await import('./api')

    await expect(api.createItem({ tag: 'P-101' })).rejects.toThrow(/read-only demo/i)
  })
})
