import { Badge } from '@/components/ui/badge'
import type { QueryCategory } from '@/types/order'

export function CategoryPill({ category }: { category: QueryCategory }) {
  const style =
    category === 'RESIDENTIAL'
      ? 'bg-success/15 text-success-foreground'
      : 'bg-primary/10 text-primary'

  return (
    <Badge variant="outline" className={`border-transparent font-mono ${style}`}>
      {category}
    </Badge>
  )
}
