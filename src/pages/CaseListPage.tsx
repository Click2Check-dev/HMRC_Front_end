import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listOrders } from '@/lib/api'
import { CategoryPill } from '@/components/CategoryPill'
import { StatusPill } from '@/components/StatusPill'
import type { Order } from '@/types/order'

function StatBox({ label, value, accent }: { label: string; value: number; accent?: 'primary' | 'success' }) {
  const valueClass =
    accent === 'primary' ? 'text-primary' : accent === 'success' ? 'text-success-foreground' : 'text-foreground'

  return (
    <div className="rounded-md border border-border bg-muted/40 px-5 py-4">
      <div className={`font-heading text-3xl font-medium ${valueClass}`}>{value}</div>
      <div className="mt-1 font-mono text-[10.5px] uppercase tracking-wide text-muted-foreground">{label}</div>
    </div>
  )
}

export function CaseListPage() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    listOrders()
      .then(setOrders)
      .catch((err: Error) => setError(err.message))
  }, [])

  if (error) {
    return (
      <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        Couldn't load cases — {error}
      </div>
    )
  }

  if (!orders) {
    return <p className="text-sm text-muted-foreground">Loading cases…</p>
  }

  const total = orders.length
  const commercial = orders.filter((o) => o.query_category === 'COMMERCIAL').length
  const residential = total - commercial

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">Client portal</p>
        <h1 className="font-heading text-2xl font-medium text-foreground">Cases</h1>
        <p className="mt-1 text-sm text-muted-foreground">Every verification case opened by this account.</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatBox label="Total cases" value={total} accent="primary" />
        <StatBox label="Commercial" value={commercial} />
        <StatBox label="Residential" value={residential} accent="success" />
      </div>

      <div className="overflow-hidden rounded-md border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Tracking number</th>
              <th className="px-4 py-3">Opened</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  No cases yet — start a new one from the sidebar.
                </td>
              </tr>
            )}
            {orders.map((order) => (
              <tr
                key={order.id}
                onClick={() => navigate(`/cases/${order.id}`)}
                className="cursor-pointer border-b border-border last:border-0 hover:bg-muted/40"
              >
                <td className="px-4 py-3 text-foreground">
                  {order.first_name} {order.last_name}
                </td>
                <td className="px-4 py-3">
                  <CategoryPill category={order.query_category} />
                </td>
                <td className="px-4 py-3">
                  <StatusPill status={order.status} />
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                  {order.equifax_transaction_number || '—'}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {new Date(order.created_at).toLocaleDateString('en-GB')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
