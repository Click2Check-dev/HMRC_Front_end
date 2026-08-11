import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { AlertCircle, CheckCircle2, FileText, FolderOpen, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getMe } from '@/lib/api'
import { getToken, setToken } from '@/lib/auth'
import type { ClientMe } from '@/types/client'

type KeyStatus = 'idle' | 'checking' | 'valid' | 'invalid'

function Logo() {
  const [broken, setBroken] = useState(false)

  if (broken) {
    // Falls back to text if /public/logo.png hasn't been added yet.
    return <span className="font-semibold text-foreground">Click2Check</span>
  }

  return <img src="/logo.png" alt="Click2Check" className="h-7 w-auto" onError={() => setBroken(true)} />
}

function ApiKeyField({ onClientChange }: { onClientChange: (client: ClientMe | null) => void }) {
  const [value, setValue] = useState(getToken() ?? '')
  const [status, setStatus] = useState<KeyStatus>('idle')

  async function validate(token: string) {
    if (!token) {
      setStatus('idle')
      onClientChange(null)
      return
    }
    setStatus('checking')
    try {
      const client = await getMe(token)
      setStatus('valid')
      onClientChange(client)
    } catch {
      setStatus('invalid')
      onClientChange(null)
    }
  }

  // Validate whatever's already saved as soon as the app loads, not just
  // after the next edit -- otherwise a returning user sees no indicator.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void validate(value)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="dev-api-key" className="text-xs text-muted-foreground whitespace-nowrap">
        Dev API key
      </Label>
      <div className="relative">
        <Input
          id="dev-api-key"
          type="password"
          value={value}
          placeholder="paste a Client api_key"
          className="h-8 w-56 pr-7 text-xs"
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => {
            setToken(value)
            void validate(value)
          }}
        />
        <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
          {status === 'checking' && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
          {status === 'valid' && <CheckCircle2 className="h-3.5 w-3.5 text-success-foreground" />}
          {status === 'invalid' && <AlertCircle className="h-3.5 w-3.5 text-destructive" />}
        </div>
      </div>
      {status === 'invalid' && <span className="text-xs font-medium text-destructive">Unauthorized</span>}
    </div>
  )
}

const navItems = [
  { to: '/', label: 'Cases', icon: FolderOpen, end: true },
  { to: '/new', label: 'New case', icon: FileText, end: false },
]

export function AppShell() {
  const [client, setClient] = useState<ClientMe | null>(null)

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-border bg-card px-6">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="text-sm text-muted-foreground">HMRC Verification</span>
          {client && (
            <span className="ml-2 rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
              Welcome, {client.name || client.external_client_id}
            </span>
          )}
        </div>
        <ApiKeyField onClientChange={setClient} />
      </header>

      <div className="flex flex-1 min-h-0">
        <aside className="w-56 flex-shrink-0 border-r border-border bg-muted/40 p-4">
          <nav className="flex flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-card hover:text-foreground'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="flex-1 min-w-0 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
