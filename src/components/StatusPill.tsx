import { Badge } from '@/components/ui/badge'
import { STATUS_LABELS, type OrderStatus } from '@/types/order'

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: 'bg-muted text-muted-foreground',
  INSTANT_HIT: 'bg-success/15 text-success-foreground',
  AWAITING_CONSENT: 'bg-primary/10 text-primary',
  POLLING: 'bg-primary/10 text-primary',
  READY: 'bg-primary/10 text-primary',
  DELIVERED: 'bg-success/15 text-success-foreground',
  EXPIRED: 'bg-destructive/10 text-destructive',
  FAILED: 'bg-destructive/10 text-destructive',
}

export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <Badge variant="outline" className={`border-transparent ${STATUS_STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </Badge>
  )
}
