import type { ShortenResult } from '../types'

const API_BASE = '/api'

export async function shortenUrl(url: string, alias?: string): Promise<ShortenResult> {
  const res = await fetch(`${API_BASE}/shorten`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, alias }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Something went wrong.')
  return data as ShortenResult
}
