export type OrderStatus =
  | 'PENDING'
  | 'INSTANT_HIT'
  | 'AWAITING_CONSENT'
  | 'POLLING'
  | 'READY'
  | 'DELIVERED'
  | 'EXPIRED'
  | 'FAILED'

export type QueryCategory = 'RESIDENTIAL' | 'COMMERCIAL'
export type VerificationType = 'VOI' | 'VOE'
export type IdentifyingPurpose = 'MO' | 'CC' | 'ES' | 'TS'

// Matches OrderSerializer in orders/serializers.py -- the read shape.
export interface Order {
  id: string
  client_id: string | null
  customer_reference_number: string
  verification_type: VerificationType
  identifying_purpose: IdentifyingPurpose
  first_name: string
  last_name: string
  status: OrderStatus
  consent_url: string
  equifax_transaction_number: string
  equifax_report: unknown
  error_detail: string
  query_category: QueryCategory
  created_at: string
  updated_at: string
}

// Matches OrderCreateSerializer's writable fields.
export interface NewOrderPayload {
  first_name: string
  last_name: string
  date_of_birth: string // YYYY-MM-DD
  national_insurance_number?: string
  postal_code: string
  address_line1: string
  address_line2?: string
  city?: string
  county?: string
  country_code?: string
  employer_name?: string
  email_address?: string
  mobile_number?: string
  verification_type: VerificationType
  identifying_purpose: IdentifyingPurpose
  query_category: QueryCategory
  customer_reference_number?: string
  requested_by?: string
}

export const PURPOSE_LABELS: Record<IdentifyingPurpose, string> = {
  MO: 'Application for mortgage',
  CC: 'Application for credit',
  ES: 'Pre-employment screening',
  TS: 'Pre-tenancy screening',
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  INSTANT_HIT: 'Resolved instantly',
  AWAITING_CONSENT: 'Awaiting consent',
  POLLING: 'Waiting on HMRC',
  READY: 'Report ready',
  DELIVERED: 'Delivered',
  EXPIRED: 'Expired',
  FAILED: 'Failed',
}

export function isPendingStatus(status: OrderStatus): boolean {
  return ['PENDING', 'AWAITING_CONSENT', 'POLLING', 'READY'].includes(status)
}
