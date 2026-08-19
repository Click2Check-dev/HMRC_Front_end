import { getToken } from '@/lib/auth'
import type { ClientMe } from '@/types/client'
import type { NewOrderPayload, Order } from '@/types/order'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string

interface ApiFetchOptions extends RequestInit {
  token?: string
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { token, headers, ...rest } = options
  const authToken = token ?? getToken() ?? undefined

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`${response.status} ${response.statusText}: ${body}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export interface HealthResponse {
  status: string
}

export function getHealth() {
  return apiFetch<HealthResponse>('/api/v1/health/')
}

export interface LoginResponse {
  api_key: string
  external_client_id: string
  name: string
}

// No token needed -- this is how you get one. Returns the same api_key
// every other request authenticates with, not a separate session token.
export function login(username: string, password: string) {
  return apiFetch<LoginResponse>('/api/v1/auth/login/', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
}

export function listOrders() {
  return apiFetch<Order[]>('/api/v1/orders/')
}

// Doubles as the dev API key field's validity check -- a successful call
// both confirms the key works and returns the client's name to display.
export function getMe(token?: string) {
  return apiFetch<ClientMe>('/api/v1/clients/me/', { token })
}

export function getOrder(id: string) {
  return apiFetch<Order>(`/api/v1/orders/${id}/`)
}

export function createOrder(payload: NewOrderPayload) {
  return apiFetch<Order>('/api/v1/orders/create/', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function refreshOrder(id: string) {
  return apiFetch<Order>(`/api/v1/orders/${id}/refresh/`, { method: 'POST' })
}

// The PDF endpoint requires a Bearer token, so a plain <a href> download
// won't work (browsers don't attach custom headers to link clicks).
// Fetch it as a blob instead and trigger the download from that.
export async function downloadOrderPdf(id: string) {
  const token = getToken() ?? undefined
  const response = await fetch(`${API_BASE_URL}/api/v1/orders/${id}/pdf/`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`${response.status} ${response.statusText}: ${body}`)
  }

  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `report_${id}.pdf`
  link.click()
  URL.revokeObjectURL(url)
}

// Same idea as the PDF download -- the report/ endpoint needs a Bearer
// token too, so it can't just be a plain <a href>. Open a blank tab
// synchronously (so popup blockers allow it, since it's a direct response
// to the click), then navigate it once the authenticated fetch resolves.
export async function viewOrderReportHtml(id: string) {
  const newTab = window.open('', '_blank')
  const token = getToken() ?? undefined

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/orders/${id}/report/`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })

    if (!response.ok) {
      const body = await response.text()
      throw new Error(`${response.status} ${response.statusText}: ${body}`)
    }

    const html = await response.text()
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    if (newTab) newTab.location.href = url
  } catch (err) {
    newTab?.close()
    throw err
  }
}
