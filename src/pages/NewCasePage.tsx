import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createOrder } from '@/lib/api'
import { PURPOSE_LABELS, type NewOrderPayload } from '@/types/order'

const emptyForm: NewOrderPayload = {
  first_name: '',
  last_name: '',
  date_of_birth: '',
  national_insurance_number: '',
  postal_code: '',
  address_line1: '',
  employer_name: '',
  email_address: '',
  verification_type: 'VOI',
  identifying_purpose: 'ES',
  query_category: 'RESIDENTIAL',
}

export function NewCasePage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<NewOrderPayload>(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set<K extends keyof NewOrderPayload>(key: K, value: NewOrderPayload[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const order = await createOrder(form)
      navigate(`/cases/${order.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">New case</p>
        <h1 className="font-heading text-2xl font-medium text-foreground">Open a verification request</h1>
        <p className="mt-1 text-sm text-muted-foreground">Enter the applicant's details below.</p>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="first_name">First name</Label>
          <Input id="first_name" required value={form.first_name} onChange={(e) => set('first_name', e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="last_name">Last name</Label>
          <Input id="last_name" required value={form.last_name} onChange={(e) => set('last_name', e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="date_of_birth">Date of birth</Label>
          <Input
            id="date_of_birth"
            type="date"
            required
            value={form.date_of_birth}
            onChange={(e) => set('date_of_birth', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="postal_code">Postal code</Label>
          <Input id="postal_code" required value={form.postal_code} onChange={(e) => set('postal_code', e.target.value)} />
        </div>

        <div className="col-span-2 space-y-2">
          <Label htmlFor="address_line1">Address line 1</Label>
          <Input
            id="address_line1"
            required
            value={form.address_line1}
            onChange={(e) => set('address_line1', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="national_insurance_number">National Insurance number</Label>
          <Input
            id="national_insurance_number"
            value={form.national_insurance_number}
            onChange={(e) => set('national_insurance_number', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="employer_name">Employer name</Label>
          <Input id="employer_name" value={form.employer_name} onChange={(e) => set('employer_name', e.target.value)} />
        </div>

        <div className="col-span-2 space-y-2">
          <Label htmlFor="email_address">Email address</Label>
          <Input
            id="email_address"
            type="email"
            value={form.email_address}
            onChange={(e) => set('email_address', e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Needed for the HMRC consent link to be issued if there's no instant match.
          </p>
        </div>

        <div className="space-y-2">
          <Label>Query category</Label>
          <Select value={form.query_category} onValueChange={(v) => set('query_category', v as NewOrderPayload['query_category'])}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="RESIDENTIAL">Residential</SelectItem>
              <SelectItem value="COMMERCIAL">Commercial</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Verification type</Label>
          <Select
            value={form.verification_type}
            onValueChange={(v) => set('verification_type', v as NewOrderPayload['verification_type'])}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="VOI">Verification of income</SelectItem>
              <SelectItem value="VOE">Verification of employment</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="col-span-2 space-y-2">
          <Label>Permissible purpose</Label>
          <Select
            value={form.identifying_purpose}
            onValueChange={(v) => set('identifying_purpose', v as NewOrderPayload['identifying_purpose'])}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(PURPOSE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button type="submit" disabled={submitting} className="w-full">
        {submitting ? 'Submitting…' : 'Submit for verification'}
      </Button>
    </form>
  )
}
