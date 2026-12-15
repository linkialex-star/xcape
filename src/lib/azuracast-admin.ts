/**
 * Server-only AzuraCast API client contract.
 * Do not import this module from browser code. Keep AZURACAST_API_KEY in server secrets.
 */
export type AzuraCastAdminConfig = {
  baseUrl: string
  apiKey: string
}

export function createAzuraCastAdminClient(config: AzuraCastAdminConfig) {
  if (!config.baseUrl || !config.apiKey) throw new Error('AzuraCast server credentials are required')
  const baseUrl = config.baseUrl.replace(/\/+$/, '')

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const cleanPath = path.replace(/^\/+/, '')
    const response = await fetch(baseUrl + '/api/' + cleanPath, {
      ...init,
      headers: {
        'X-API-Key': config.apiKey,
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    })
    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      throw new Error('AzuraCast API HTTP ' + response.status + ': ' + detail.slice(0, 300))
    }
    if (response.status === 204) return undefined as T
    return response.json() as Promise<T>
  }

  return { request }
}
