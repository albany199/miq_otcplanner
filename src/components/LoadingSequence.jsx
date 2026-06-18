import React from 'react'
import { Database, Network, Radar, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'

const steps = [
  {
    label: 'Step 1: Translating selected symptoms to deterministic ICD-10 and OTC treatment codes...',
    detail: 'Mapping consumer-friendly symptoms into clinically auditable diagnosis and Rx code groups.',
  },
  {
    label: 'Step 2: Scanning de-identified Clarivate claims database for therapeutic seed patients...',
    detail: 'Finding claim-backed patient tokens whose recent history aligns to the selected OTC use case.',
  },
  {
    label: 'Step 3: Resolving patient tokens to MAID and CTV IDs via Experian Identity Spine...',
    detail: 'Joining clinical tokens to targetable household and device identifiers without exposing PHI.',
  },
  {
    label: 'Step 4: Applying demographic constraints and deduplicating the base clinical audience...',
    detail: 'Restricting the seed to selected age, gender, and ethnicity vectors before packaging IDs.',
  },
  {
    label: 'Step 5: Overlaying active search intent, weather volatility, and SafeGraph retail POIs...',
    detail: 'Scoring the deterministic seed against live-like context signals for media activation.',
  },
  {
    label: 'Step 6: Packaging DSP export configuration and QA metrics...',
    detail: 'Calculating eCPM, data integrity, top ZIPs, and activation-ready naming conventions.',
  },
]

export default function LoadingSequence({ onComplete, durationMs = 42000 }) {
  const [activeStep, setActiveStep] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const stepDuration = durationMs / steps.length
    const stepTimers = steps.map((_, index) =>
      window.setTimeout(() => {
        setActiveStep(index)
      }, index * stepDuration),
    )
    const progressTimer = window.setInterval(() => {
      setProgress((current) => Math.min(current + 100 / (durationMs / 120), 100))
    }, 120)
    const completeTimer = window.setTimeout(onComplete, durationMs)

    return () => {
      stepTimers.forEach(window.clearTimeout)
      window.clearInterval(progressTimer)
      window.clearTimeout(completeTimer)
    }
  }, [durationMs, onComplete])

  return (
    <div className="flex min-h-[calc(100vh-0px)] items-center justify-center bg-[#F4F7FA] px-6">
      <div className="w-full max-w-4xl rounded-lg border border-[#D9E1EA] bg-white p-8 shadow-panel">
        <div className="flex flex-col gap-8 md:flex-row md:items-center">
          <div className="relative flex h-36 w-36 shrink-0 items-center justify-center self-center rounded-full bg-[#0E2841]">
            <div className="absolute inset-3 animate-spin rounded-full border-2 border-[#0F9ED5] border-t-transparent" />
            <div className="absolute inset-8 animate-pulse rounded-full bg-[#0F9ED5]/20" />
            <Network className="relative h-12 w-12 text-white" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#156082]">
              <Radar className="h-4 w-4" />
              Identity Graph Resolver
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#0E2841]">{steps[activeStep].label}</h2>
            <p className="mt-3 min-h-12 text-sm leading-6 text-[#576474]">{steps[activeStep].detail}</p>
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-semibold text-[#0E2841]">Audience generation progress</span>
                <span className="font-mono text-[#576474]">{Math.round(progress)}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[#E8E8E8]">
                <div
                  className="h-full rounded-full bg-[#E97132] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            <div className="mt-6 space-y-3">
              {steps.map((step, index) => (
                <div key={step.label} className="flex items-center gap-3">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold ${
                      index <= activeStep
                        ? 'border-[#0F9ED5] bg-[#0F9ED5] text-white'
                        : 'border-[#D9E1EA] bg-white text-[#7A8795]'
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div className="h-2 flex-1 rounded-full bg-[#E8E8E8]">
                    <div
                      className={`h-2 rounded-full transition-all duration-700 ${
                        index < activeStep ? 'w-full bg-[#0F9ED5]' : index === activeStep ? 'w-2/3 bg-[#156082]' : 'w-0'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-7 flex items-center gap-2 rounded-md border border-[#D9E1EA] bg-[#F4F7FA] px-3 py-2 text-sm text-[#576474]">
              <Database className="h-4 w-4 text-[#156082]" />
              Executing deterministic joins across large mock clinical, identity, intent, POI, weather, and household surfaces
            </div>
            <div className="mt-3 rounded-md border border-[#BFE6F5] bg-[#EAF6FB] px-3 py-2 text-sm text-[#0E2841]">
              Demo pacing: each resolver step holds for roughly 7 seconds so the graph logic can be
              narrated before the audience package renders.
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#196B24]">
              <ShieldCheck className="h-4 w-4" />
              Demo-safe mock graph, no PHI or external calls
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
