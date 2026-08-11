// Temporary stand-in until the real C2C SSO handoff exists. Stores a
// Client API key in localStorage so pages can authenticate against the
// gateway. Replace with the SSO session once that's built -- everything
// downstream just needs getToken() to return a valid Bearer token.
const STORAGE_KEY = 'hmrc_dev_api_key'

export function getToken(): string | null {
  return localStorage.getItem(STORAGE_KEY)
}

export function setToken(token: string) {
  localStorage.setItem(STORAGE_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(STORAGE_KEY)
}
