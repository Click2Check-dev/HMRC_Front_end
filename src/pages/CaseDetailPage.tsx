import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CategoryPill } from '@/components/CategoryPill'
import { StatusPill } from '@/components/StatusPill'
import { ReportView } from '@/components/ReportView'
import { downloadOrderPdf, getOrder, refreshOrder, viewOrderReportHtml } from '@/lib/api'
import { isPendingStatus, PURPOSE_LABELS, type Order } from '@/types/order'

export function CaseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(() => {
    if (!id) return
    getOrder(id).then(setOrder).catch((err: Error) => setError(err.message))
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  async function handleRefresh() {
    if (!id || !order) return
    setRefreshing(true)
    setError(null)
    try {
      // EXPIRED orders need the dedicated resume endpoint -- automatic
      // polling has already given up on them. Anything still active just
      // needs a plain re-fetch to pick up whatever poll_order_status has
      // written since we last checked.
      const updated = order.status === 'EXPIRED' ? await refreshOrder(id) : await getOrder(id)
      setOrder(updated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Refresh failed')
    } finally {
      setRefreshing(false)
    }
  }

  if (error && !order) {
    return (
      <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        Couldn't load this case — {error}
      </div>
    )
  }

  if (!order) {
    return <p className="text-sm text-muted-foreground">Loading case…</p>
  }

  return (
    <div className="max-w-2xl space-y-6">
      <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to cases
      </Link>

      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
            Case · {order.equifax_transaction_number.slice(0, 8) || order.id.slice(0, 8)}
          </p>
          <h1 className="font-heading text-2xl font-medium text-foreground">
            {order.first_name} {order.last_name}
          </h1>
        </div>
        <div className="flex gap-2">
          <CategoryPill category={order.query_category} />
          <StatusPill status={order.status} />
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="rounded-md border border-border p-4 text-sm">
        <dl className="grid grid-cols-2 gap-y-2">
          <dt className="text-muted-foreground">Permissible purpose</dt>
          <dd className="text-foreground">{PURPOSE_LABELS[order.identifying_purpose]}</dd>
          <dt className="text-muted-foreground">Verification type</dt>
          <dd className="text-foreground">{order.verification_type}</dd>
          <dt className="text-muted-foreground">Opened</dt>
          <dd className="text-foreground">{new Date(order.created_at).toLocaleString('en-GB')}</dd>
        </dl>
      </div>

      {isPendingStatus(order.status) && (
        <div className="rounded-md border border-border bg-muted/40 p-4">
          <p className="text-sm text-foreground">
            This case is still {order.status === 'AWAITING_CONSENT' ? 'awaiting HMRC consent' : 'being processed'}.
          </p>
          {order.consent_url && (
            <p className="mt-2 text-sm">
              Send this link to the customer so they can authenticate with HMRC:{' '}
              <a href={order.consent_url} target="_blank" rel="noreferrer" className="text-primary underline">
                {order.consent_url}
              </a>
            </p>
          )}
          <Button onClick={handleRefresh} disabled={refreshing} variant="secondary" className="mt-3">
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Checking…' : 'Refresh status'}
          </Button>
        </div>
      )}

      {order.status === 'EXPIRED' && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4">
          <p className="text-sm text-destructive">
            Automatic checking gave up after 24 hours with no response. Resume it manually if you still expect this
            case to complete.
          </p>
          <Button onClick={handleRefresh} disabled={refreshing} variant="secondary" className="mt-3">
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Resuming…' : 'Resume checking'}
          </Button>
        </div>
      )}

      {order.status === 'FAILED' && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {order.error_detail || 'This case failed with no further detail.'}
        </div>
      )}

      {order.status === 'DELIVERED' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-foreground">Report</h2>
            <div className="flex gap-2">
              <Button onClick={() => viewOrderReportHtml(order.id)} size="sm" variant="secondary">
                Show as HTML
              </Button>
              <Button onClick={() => downloadOrderPdf(order.id)} size="sm">
                Download PDF
              </Button>
            </div>
          </div>
          <ReportView report={order.equifax_report} />
        </div>
      )}
    </div>
  )
}
