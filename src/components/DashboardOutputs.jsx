import React from 'react'
import {
  BarChart3,
  CheckCircle2,
  Clipboard,
  CloudSun,
  Copy,
  DatabaseZap,
  Download,
  Monitor,
  Search,
  ShieldCheck,
  Smartphone,
  Tv,
  Users,
} from 'lucide-react'
import { mockDataStats } from '../data/mockData.js'

function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value)
}

function KpiCard({ icon: Icon, label, value, sublabel }) {
  return (
    <div className="rounded-lg border border-[#D9E1EA] bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#EAF6FB] text-[#156082]">
          <Icon className="h-5 w-5" />
        </div>
        <CheckCircle2 className="h-4 w-4 text-[#196B24]" />
      </div>
      <p className="text-sm font-medium text-[#576474]">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-[#0E2841]">{value}</p>
      <p className="mt-2 text-xs leading-5 text-[#576474]">{sublabel}</p>
    </div>
  )
}

function Panel({ title, icon: Icon, children }) {
  return (
    <section className="rounded-lg border border-[#D9E1EA] bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#F4F7FA] text-[#0E2841]">
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="text-base font-semibold text-[#0E2841]">{title}</h3>
      </div>
      {children}
    </section>
  )
}

function BarList({ rows, labelKey = 'label', valueKey = 'value' }) {
  const max = Math.max(...rows.map((row) => row[valueKey]), 1)

  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <div key={row[labelKey]}>
          <div className="mb-1 flex items-center justify-between gap-3 text-sm">
            <span className="font-medium text-[#0E2841]">{row[labelKey]}</span>
            <span className="text-[#576474]">{row[valueKey]}</span>
          </div>
          <div className="h-2 rounded-full bg-[#E8E8E8]">
            <div
              className="h-2 rounded-full bg-[#0F9ED5]"
              style={{ width: `${Math.max((row[valueKey] / max) * 100, 8)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function DashboardOutputs({
  config,
  result,
  hasStaleGeneratedResult,
  isConfigComplete,
  savedPlansCount,
}) {
  if (!isConfigComplete || !result) {
    const setupRows = [
      ['Plan name', Boolean(config.planName)],
      ['Clinical signal', Boolean(config.category)],
      ['At least one symptom', Boolean(config.symptoms.length)],
      ['Age, gender, ethnicity filters', true],
    ]
    const title = hasStaleGeneratedResult
      ? 'Configuration changed since last generation'
      : isConfigComplete
        ? 'Configuration ready to score'
        : 'Build an OTC audience from the side panel'
    const body = hasStaleGeneratedResult
      ? 'The saved/generated dashboard is intentionally paused because the current filters changed. Click Generate Scored OTC Plan to run the resolver and visualize the updated audience.'
      : isConfigComplete
        ? 'The required inputs are complete. Click Generate Scored OTC Plan in the side panel to run the resolver and create the dashboard.'
        : 'Add a plan name, choose a clinical signal, select one or more symptoms, then optionally constrain the audience by age, gender, and ethnicity.'

    return (
      <main className="min-h-screen flex-1 bg-[#F4F7FA] px-6 py-6 md:px-8">
        <div className="grid min-h-[calc(100vh-48px)] place-items-center">
          <div className="w-full max-w-3xl rounded-lg border border-[#D9E1EA] bg-white p-8 shadow-panel">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-lg bg-[#EAF6FB] text-[#156082]">
              <DatabaseZap className="h-7 w-7" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#156082]">
              Planner Setup
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0E2841]">
              {title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#576474]">
              {body}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {setupRows.map(([label, complete]) => (
                <div
                  key={label}
                  className={`rounded-md border px-4 py-3 text-sm ${
                    complete
                      ? 'border-[#196B24]/20 bg-[#EEF8F0] text-[#196B24]'
                      : 'border-[#D9E1EA] bg-[#F4F7FA] text-[#576474]'
                  }`}
                >
                  <span className="font-semibold">{complete ? 'Ready' : 'Needed'}:</span> {label}
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-md border border-[#D9E1EA] bg-[#F4F7FA] p-4">
              <p className="text-sm font-semibold text-[#0E2841]">Mock graph loaded locally</p>
              <div className="mt-3 grid gap-2 text-xs text-[#576474] sm:grid-cols-3">
                <span>{formatNumber(mockDataStats.identityGraph)} identity rows</span>
                <span>{formatNumber(mockDataStats.clinicalClaims)} claims</span>
                <span>{formatNumber(mockDataStats.searchIntent)} intent rows</span>
                <span>{formatNumber(mockDataStats.locationPoi)} POI rows</span>
                <span>{formatNumber(mockDataStats.screenActivationData)} screen rows</span>
                <span>{formatNumber(mockDataStats.weatherIndex)} weather ZIPs</span>
                <span>{formatNumber(mockDataStats.householdData)} households</span>
              </div>
              <p className="mt-3 text-xs font-medium text-[#576474]">
                {formatNumber(savedPlansCount)} saved plan{savedPlansCount === 1 ? '' : 's'} available in the plan dropdown.
              </p>
            </div>
          </div>
        </div>
      </main>
    )
  }

  const modeLabel = 'Generated Scored Plan'

  const {
    activation,
    auditTrail,
    crossSignals,
    metrics,
    visualizations,
    selectedSymptoms,
    config: resultConfig,
  } = result

  return (
    <main className="min-h-screen flex-1 overflow-y-auto bg-[#F4F7FA]">
      <div className="border-b border-[#D9E1EA] bg-white px-6 py-5 md:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#156082]">
              {modeLabel}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0E2841]">
              {resultConfig.planName || 'Untitled OTC Plan'}
            </h2>
            <p className="mt-2 text-sm text-[#576474]">
              {resultConfig.category} seed built from {selectedSymptoms.join(', ')} with {formatNumber(metrics.totalAudienceScale)}{' '}
              distinct targetable device IDs.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#D9E1EA] bg-[#F4F7FA] p-2 text-center">
            <div className="px-3 py-2">
              <p className="text-xs text-[#576474]">Intent</p>
              <p className="text-sm font-semibold text-[#0E2841]">{crossSignals.intentDevices}</p>
            </div>
            <div className="border-x border-[#D9E1EA] px-3 py-2">
              <p className="text-xs text-[#576474]">Retail</p>
              <p className="text-sm font-semibold text-[#0E2841]">{crossSignals.retailDevices}</p>
            </div>
            <div className="px-3 py-2">
              <p className="text-xs text-[#576474]">Coverage</p>
              <p className="text-sm font-semibold text-[#0E2841]">{crossSignals.signalCoverage}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6 px-6 py-6 md:px-8">
        <section className="grid gap-4 lg:grid-cols-3">
          <KpiCard
            icon={Users}
            label="Total Distinct Audience Scale"
            value={formatNumber(metrics.totalAudienceScale)}
            sublabel="Deduplicated MAID and CTV IDs after claims and demographic joins."
          />
          <KpiCard
            icon={BarChart3}
            label="Estimated Blended eCPM"
            value={`$${metrics.estimatedEcpm.toFixed(2)}`}
            sublabel="Demo pricing model capped below $4.00 across targeting configurations."
          />
          <KpiCard
            icon={ShieldCheck}
            label="Data Integrity Score"
            value={`${metrics.dataIntegrityScore}%`}
            sublabel="Matched claim rows retained after verified identity and demographic filters."
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Panel title="Screen Activation Breakout" icon={Tv}>
            <div className="rounded-lg border border-[#0E2841] bg-[#0E2841] p-5 text-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F6C500]">
                    Recommended Primary Screen
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold">Connected TV</h3>
                  <p className="mt-2 text-sm leading-6 text-[#D8E6F2]">
                    Prioritize living-room video for this audience, then extend incremental reach across
                    mobile, desktop, OLV, and audio.
                  </p>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-white/10">
                  <Tv className="h-7 w-7 text-white" />
                </div>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-md bg-white/10 p-3">
                  <p className="text-xs text-[#D8E6F2]">CTV IDs</p>
                  <p className="mt-1 text-xl font-semibold">
                    {formatNumber(crossSignals.ctvDevices)}
                  </p>
                </div>
                <div className="rounded-md bg-white/10 p-3">
                  <p className="text-xs text-[#D8E6F2]">CTV Share</p>
                  <p className="mt-1 text-xl font-semibold">{crossSignals.ctvShare}%</p>
                </div>
                <div className="rounded-md bg-white/10 p-3">
                  <p className="text-xs text-[#D8E6F2]">Match Confidence</p>
                  <p className="mt-1 text-xl font-semibold">{crossSignals.ctvMatchConfidence}%</p>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {visualizations.screenDistribution.map((screen) => {
                const Icon =
                  screen.label === 'Connected TV'
                    ? Tv
                    : screen.label === 'Mobile'
                      ? Smartphone
                      : Monitor

                return (
                  <div key={screen.label}>
                    <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 font-medium text-[#0E2841]">
                        <Icon className="h-4 w-4 text-[#576474]" />
                        {screen.label}
                      </span>
                      <span className="text-[#576474]">
                        {formatNumber(screen.value)} IDs | {screen.percentage}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E8E8E8]">
                      <div
                        className={`h-2 rounded-full ${screen.label === 'Connected TV' ? 'bg-[#0F9ED5]' : 'bg-[#A02B93]'}`}
                        style={{ width: `${Math.max(screen.percentage, 5)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </Panel>

          <Panel title="DSP Screen and Device Routes" icon={Monitor}>
            <div className="space-y-3">
              {visualizations.platformDistribution.map((platform, index) => (
                <div
                  key={platform.label}
                  className={`rounded-md border px-4 py-3 ${
                    index < 4 ? 'border-[#BFE6F5] bg-[#EAF6FB]' : 'border-[#D9E1EA] bg-[#F4F7FA]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[#0E2841]">{platform.label}</p>
                    <p className="shrink-0 text-sm text-[#576474]">{platform.percentage}%</p>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-white">
                    <div
                      className="h-2 rounded-full bg-[#E97132]"
                      style={{ width: `${Math.max(platform.percentage, 5)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[#576474]">
                    {formatNumber(platform.value)} addressable IDs in the generated seed audience
                  </p>
                </div>
              ))}
            </div>
          </Panel>
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <Panel title="Top 15 Volatile Target ZIP Codes" icon={CloudSun}>
            <div className="space-y-3">
              {visualizations.topVolatileZipCodes.length ? visualizations.topVolatileZipCodes.map((zip, index) => (
                <div
                  key={zip.zip}
                  className="flex items-center justify-between rounded-md border border-[#D9E1EA] bg-[#F4F7FA] px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F9ED5] text-sm font-semibold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-[#0E2841]">{zip.zip}</p>
                      <p className="text-xs text-[#576474]">
                        Pollen {zip.pollen} | Flu {zip.flu}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#0E2841]">{zip.audience}</p>
                    <p className="text-xs text-[#576474]">seed IDs</p>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-[#576474]">No high-volatility ZIP overlap for this draft.</p>
              )}
            </div>
          </Panel>

          <Panel title="Active Intent Terms" icon={Search}>
            {visualizations.intentTerms.length ? (
              <div className="flex flex-wrap gap-2">
                {visualizations.intentTerms.map((term, index) => (
                  <span
                    key={term.label}
                    className={`rounded-md border px-3 py-2 text-sm font-medium ${
                      index < 3
                        ? 'border-[#BFE6F5] bg-[#EAF6FB] text-[#0E2841]'
                        : 'border-[#D9E1EA] bg-[#F4F7FA] text-[#0E2841]'
                    }`}
                  >
                    {term.label} <span className="text-[#576474]">x{term.value}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#576474]">No active search intent matched this audience.</p>
            )}
          </Panel>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <Panel title="Clinical Audit Trail" icon={Clipboard}>
            <div className="overflow-hidden rounded-md border border-[#D9E1EA]">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-[#F4F7FA] text-xs uppercase tracking-wide text-[#576474]">
                  <tr>
                    <th className="px-4 py-3">Symptom</th>
                    <th className="px-4 py-3">ICD-10</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Rx Code</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {auditTrail.map((row) => (
                    <tr key={`${row.ICD10_Code}-${row.Rx_Code}`}>
                      <td className="px-4 py-3 font-medium text-[#0E2841]">{row.Symptom}</td>
                      <td className="px-4 py-3 text-[#0F9ED5]">{row.ICD10_Code}</td>
                      <td className="px-4 py-3 text-[#576474]">{row.ICD10_Description}</td>
                      <td className="px-4 py-3 text-[#576474]">{row.Rx_Code}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel title="CPG Propensity Profile" icon={BarChart3}>
            <div className="space-y-6">
              <div>
                <p className="mb-3 text-sm font-semibold text-[#0E2841]">Household Income</p>
                <BarList rows={visualizations.incomeDistribution} />
              </div>
              <div>
                <p className="mb-3 text-sm font-semibold text-[#0E2841]">Children in Household</p>
                <BarList rows={visualizations.childrenDistribution} />
              </div>
              <div>
                <p className="mb-3 text-sm font-semibold text-[#0E2841]">Health Basket Size</p>
                <BarList rows={visualizations.basketDistribution} />
              </div>
            </div>
          </Panel>
        </section>

        <section className="rounded-lg border border-[#0E2841] bg-[#0E2841] p-6 text-white shadow-panel">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
            <div className="max-w-3xl">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#F6C500]">
                <Download className="h-4 w-4" />
                DSP Export Configurations
              </div>
              <h3 className="text-2xl font-semibold tracking-tight">
                Activation-ready audience package
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#D8E6F2]">{activation.recommendedAction}</p>
            </div>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(activation.segmentName)}
              className="flex shrink-0 items-center justify-center gap-2 rounded-md bg-white px-4 py-3 text-sm font-semibold text-[#0E2841] transition hover:bg-[#EAF6FB]"
            >
              <Copy className="h-4 w-4" />
              Copy Segment
            </button>
          </div>

          <div className="mt-6 rounded-md border border-white/15 bg-white/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#D8E6F2]">Segment Name</p>
            <p className="mt-2 break-all font-mono text-lg text-white">{activation.segmentName}</p>
          </div>

        </section>
      </div>
    </main>
  )
}
