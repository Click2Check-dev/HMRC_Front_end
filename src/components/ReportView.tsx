// Equifax returns two different shapes depending on how the order resolved:
//  - instant hit: equifax_report is the raw `instantResponse` array
//  - HMRC waterfall: equifax_report is the full `/order-details` object,
//    with the actual data nested under `response.apariResponse` /
//    `response.annualIncomeSummaries`
// This renders whichever shape shows up, and falls back to raw JSON for
// anything unrecognised rather than crashing on a shape we haven't seen yet.

interface EmployerInfo {
  employerName?: string
  address?: { addressLine1?: string; city?: string; postalCode?: string }
}

interface IncomeEntry {
  payDate?: string
  payFrequency?: string
  lastPayPeriodGrossEarnings?: number
  payRate?: number
}

interface InstantEntry {
  employerInformation?: EmployerInfo[]
  incomeInformation?: IncomeEntry[]
  dataCurrentAsOf?: string
}

interface AnnualIncomeSummary {
  payrollYear?: string
  annualGrossIncome?: number
  annualGrossEmployedIncome?: number
  annualGrossSelfEmployedIncome?: number
  annualIncomeTax?: number
  annualNationalInsurance?: number
}

interface ApariEntry {
  employerInformation?: EmployerInfo[]
  incomeInformation?: IncomeEntry
  dataCurrentAsOf?: string
}

interface OrderDetailsShape {
  response?: {
    apariResponse?: ApariEntry[]
    annualIncomeSummaries?: AnnualIncomeSummary[]
  }
}

function money(value: number | undefined): string {
  if (value === undefined || value === null) return '—'
  return `£${value.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function EmployerCard({ employer, income }: { employer: EmployerInfo; income?: IncomeEntry[] }) {
  return (
    <div className="rounded-md border border-border p-4">
      <p className="font-medium text-foreground">{employer.employerName ?? 'Unknown employer'}</p>
      {employer.address?.addressLine1 && (
        <p className="text-xs text-muted-foreground">
          {employer.address.addressLine1}, {employer.address.postalCode}
        </p>
      )}
      {income && income.length > 0 && (
        <table className="mt-3 w-full text-xs">
          <thead>
            <tr className="text-left text-muted-foreground">
              <th className="py-1 pr-3 font-medium">Pay date</th>
              <th className="py-1 pr-3 font-medium">Frequency</th>
              <th className="py-1 font-medium">Gross earnings</th>
            </tr>
          </thead>
          <tbody>
            {income.map((entry, i) => (
              <tr key={i} className="border-t border-border/60">
                <td className="py-1.5 pr-3">{entry.payDate ?? '—'}</td>
                <td className="py-1.5 pr-3">{entry.payFrequency ?? '—'}</td>
                <td className="py-1.5">{money(entry.lastPayPeriodGrossEarnings)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function AnnualSummaryTable({ rows }: { rows: AnnualIncomeSummary[] }) {
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-left text-muted-foreground">
          <th className="py-1 pr-3 font-medium">Tax year</th>
          <th className="py-1 pr-3 font-medium">Gross income</th>
          <th className="py-1 pr-3 font-medium">Income tax</th>
          <th className="py-1 font-medium">National Insurance</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-t border-border/60">
            <td className="py-1.5 pr-3">{row.payrollYear ?? '—'}</td>
            <td className="py-1.5 pr-3">{money(row.annualGrossIncome)}</td>
            <td className="py-1.5 pr-3">{money(row.annualIncomeTax)}</td>
            <td className="py-1.5">{money(row.annualNationalInsurance)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function ReportView({ report }: { report: unknown }) {
  if (!report) {
    return <p className="text-sm text-muted-foreground">No report data.</p>
  }

  // Instant-hit shape: an array of InstantVOI/VOE responses.
  if (Array.isArray(report)) {
    const entries = report as InstantEntry[]
    return (
      <div className="space-y-4">
        {entries.map((entry, i) => (
          <div key={i} className="space-y-3">
            {entry.employerInformation?.map((employer, j) => (
              <EmployerCard key={j} employer={employer} income={entry.incomeInformation} />
            ))}
          </div>
        ))}
      </div>
    )
  }

  // HMRC waterfall shape: full /order-details response.
  const details = report as OrderDetailsShape
  const apari = details.response?.apariResponse
  const annual = details.response?.annualIncomeSummaries

  if (apari || annual) {
    return (
      <div className="space-y-6">
        {apari && apari.length > 0 && (
          <div className="space-y-3">
            {apari.map((entry, i) =>
              entry.employerInformation?.map((employer, j) => (
                <EmployerCard
                  key={`${i}-${j}`}
                  employer={employer}
                  income={entry.incomeInformation ? [entry.incomeInformation] : undefined}
                />
              )),
            )}
          </div>
        )}
        {annual && annual.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-medium text-foreground">Annual income summary</h3>
            <AnnualSummaryTable rows={annual} />
          </div>
        )}
      </div>
    )
  }

  // Unrecognised shape -- show it raw rather than silently hiding data.
  return (
    <pre className="overflow-x-auto rounded-md border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
      {JSON.stringify(report, null, 2)}
    </pre>
  )
}
