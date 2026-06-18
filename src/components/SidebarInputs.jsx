import React from 'react'
import { Activity, CheckCircle2, Filter, Layers3, Play, RotateCcw } from 'lucide-react'
import { categories, medicalMapping } from '../data/mockData.js'
import { getSymptomsByCategory } from '../services/engine.js'

const ageBrackets = ['18-34', '35-49', '50-64', '65-80']
const genders = ['Female', 'Male', 'Non-binary']
const ethnicities = ['Hispanic', 'Black', 'Asian', 'White', 'Multicultural']

function TogglePill({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md border px-3 py-2 text-sm font-medium transition ${
        active
          ? 'border-[#0F9ED5] bg-[#0F9ED5] text-white shadow-sm shadow-[#0E2841]/30'
          : 'border-white/10 bg-white/[0.06] text-slate-200 hover:border-white/20 hover:bg-white/[0.12]'
      }`}
    >
      {label}
    </button>
  )
}

function FieldLabel({ icon: Icon, children }) {
  return (
    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-300">
      <Icon className="h-3.5 w-3.5" />
      {children}
    </div>
  )
}

export default function SidebarInputs({
  config,
  setConfig,
  onGenerate,
  onSavePlan,
  savedPlans,
  selectedPlanId,
  onLoadPlan,
  saveNotice,
  onClearSaveNotice,
  isLoading,
  canGenerate,
  canSave,
}) {
  const symptoms = getSymptomsByCategory(config.category)

  const updateDemographic = (field, value) => {
    setConfig((current) => {
      const selected = current.demographics[field]
      const nextValues = selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value]

      return {
        ...current,
        demographics: {
          ...current.demographics,
          [field]: nextValues,
        },
      }
    })
  }

  const updateCategory = (category) => {
    setConfig((current) => ({
      ...current,
      category,
      symptoms: [],
    }))
  }

  const updateSymptom = (symptom) => {
    setConfig((current) => {
      const nextSymptoms = current.symptoms.includes(symptom)
        ? current.symptoms.filter((item) => item !== symptom)
        : [...current.symptoms, symptom]

      return {
        ...current,
        symptoms: nextSymptoms,
      }
    })
  }

  const setDemographicGroup = (field, values) => {
    setConfig((current) => ({
      ...current,
      demographics: {
        ...current.demographics,
        [field]: values,
      },
    }))
  }

  const setAllSymptoms = () => {
    setConfig((current) => ({
      ...current,
      symptoms,
    }))
  }

  const clearSymptoms = () => {
    setConfig((current) => ({
      ...current,
      symptoms: [],
    }))
  }

  React.useEffect(() => {
    if (!saveNotice) return undefined

    const timer = window.setTimeout(onClearSaveNotice, 3500)
    return () => window.clearTimeout(timer)
  }, [onClearSaveNotice, saveNotice])

  return (
    <aside className="flex h-full flex-col border-r border-[#173753] bg-[#0E2841] text-white">
      <div className="border-b border-white/10 px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E97132]">
            <Layers3 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#F6C500]">MIQ</p>
            <h1 className="text-xl font-semibold tracking-tight">OTC Planner</h1>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
        <section>
          <FieldLabel icon={Activity}>Plan Name</FieldLabel>
          <select
            value={selectedPlanId}
            onChange={(event) => onLoadPlan(event.target.value)}
            className="mb-3 w-full rounded-md border border-white/10 bg-[#102B46] px-3 py-3 text-sm text-white outline-none focus:border-[#0F9ED5]"
          >
            <option value="">New unsaved plan</option>
            {savedPlans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name}
              </option>
            ))}
          </select>
          <input
            value={config.planName}
            onChange={(event) => setConfig((current) => ({ ...current, planName: event.target.value }))}
            className="w-full rounded-md border border-white/10 bg-white/10 px-3 py-3 text-sm text-white outline-none transition placeholder:text-slate-300 focus:border-[#0F9ED5] focus:bg-white/15"
            placeholder="Enter plan name"
          />
        </section>

        <section>
          <FieldLabel icon={Filter}>Clinical Signal</FieldLabel>
          <select
            value={config.category}
            onChange={(event) => updateCategory(event.target.value)}
            className="mb-3 w-full rounded-md border border-white/10 bg-[#102B46] px-3 py-3 text-sm text-white outline-none focus:border-[#0F9ED5]"
          >
            <option value="">Select OTC category</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <div className="mb-3 flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-400">
              {config.symptoms.length} of {symptoms.length || 0} symptoms selected
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={setAllSymptoms}
                disabled={!symptoms.length}
                className="rounded-md border border-white/10 px-2 py-1 font-semibold text-[#F6C500] transition hover:bg-white/10 disabled:cursor-not-allowed disabled:text-slate-600"
              >
                All
              </button>
              <button
                type="button"
                onClick={clearSymptoms}
                disabled={!symptoms.length}
                className="rounded-md border border-white/10 px-2 py-1 font-semibold text-slate-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:text-slate-600"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {symptoms.length ? symptoms.map((symptom) => {
              const mapping = medicalMapping.find(
                (item) => item.Category === config.category && item.Symptom === symptom,
              )

              return (
                <button
                  key={symptom}
                  type="button"
                  onClick={() => updateSymptom(symptom)}
                  className={`rounded-md border p-3 text-left transition ${
                    config.symptoms.includes(symptom)
                      ? 'border-[#0F9ED5] bg-[#156082] text-white shadow-sm shadow-[#0E2841]/30'
                      : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="block text-sm font-semibold text-white">{symptom}</span>
                  <span className="mt-1 block text-xs text-slate-200">
                    {mapping.ICD10_Code} | {mapping.Rx_Code}
                  </span>
                </button>
              )
            }) : (
              <div className="rounded-md border border-dashed border-white/10 bg-white/[0.03] p-4 text-sm text-slate-400">
                Choose a clinical signal to reveal selectable symptom seeds.
              </div>
            )}
          </div>
        </section>

        <section>
          <FieldLabel icon={Filter}>Age Brackets</FieldLabel>
          <div className="mb-2 flex gap-2">
            <button
              type="button"
              onClick={() => setDemographicGroup('ageBrackets', ageBrackets)}
              className="rounded-md border border-white/10 px-2 py-1 text-xs font-semibold text-[#F6C500] transition hover:bg-white/10"
            >
              Select all
            </button>
            <button
              type="button"
              onClick={() => setDemographicGroup('ageBrackets', [])}
              className="rounded-md border border-white/10 px-2 py-1 text-xs font-semibold text-slate-300 transition hover:bg-white/10"
            >
              Clear
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {ageBrackets.map((bracket) => (
              <TogglePill
                key={bracket}
                label={bracket}
                active={config.demographics.ageBrackets.includes(bracket)}
                onClick={() => updateDemographic('ageBrackets', bracket)}
              />
            ))}
          </div>
        </section>

        <section>
          <FieldLabel icon={Filter}>Gender</FieldLabel>
          <div className="mb-2 flex gap-2">
            <button
              type="button"
              onClick={() => setDemographicGroup('genders', genders)}
              className="rounded-md border border-white/10 px-2 py-1 text-xs font-semibold text-[#F6C500] transition hover:bg-white/10"
            >
              Select all
            </button>
            <button
              type="button"
              onClick={() => setDemographicGroup('genders', [])}
              className="rounded-md border border-white/10 px-2 py-1 text-xs font-semibold text-slate-300 transition hover:bg-white/10"
            >
              Clear
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {genders.map((gender) => (
              <TogglePill
                key={gender}
                label={gender}
                active={config.demographics.genders.includes(gender)}
                onClick={() => updateDemographic('genders', gender)}
              />
            ))}
          </div>
        </section>

        <section>
          <FieldLabel icon={Filter}>Ethnicity</FieldLabel>
          <div className="mb-2 flex gap-2">
            <button
              type="button"
              onClick={() => setDemographicGroup('ethnicities', ethnicities)}
              className="rounded-md border border-white/10 px-2 py-1 text-xs font-semibold text-[#F6C500] transition hover:bg-white/10"
            >
              Select all
            </button>
            <button
              type="button"
              onClick={() => setDemographicGroup('ethnicities', [])}
              className="rounded-md border border-white/10 px-2 py-1 text-xs font-semibold text-slate-300 transition hover:bg-white/10"
            >
              Clear
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {ethnicities.map((ethnicity) => (
              <TogglePill
                key={ethnicity}
                label={ethnicity}
                active={config.demographics.ethnicities.includes(ethnicity)}
                onClick={() => updateDemographic('ethnicities', ethnicity)}
              />
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
          <button
            type="button"
            onClick={onGenerate}
            disabled={isLoading || !canGenerate}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-[#E97132] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0E2841]/30 transition hover:bg-[#ff8a4d] disabled:cursor-not-allowed disabled:bg-slate-600"
          >
            <Play className="h-4 w-4" />
            Generate Scored OTC Plan
          </button>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onSavePlan}
              disabled={!canSave}
              className="flex items-center justify-center gap-2 rounded-md border border-white/10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:text-slate-600"
            >
              Save Plan
            </button>
            <button
              type="button"
              onClick={() => onLoadPlan('')}
              className="flex items-center justify-center gap-2 rounded-md border border-white/10 px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
          {saveNotice ? (
            <div className="mt-3 flex items-center gap-2 rounded-md border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-sm font-semibold text-emerald-100">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              {saveNotice}
            </div>
          ) : null}
          <p className="mt-3 text-xs leading-5 text-slate-400">
            Generation runs only after this button is clicked. Changing filters will not update the
            dashboard until the plan is generated again.
          </p>
        </section>
      </div>

      <div className="border-t border-white/10 p-6">
        <p className="mt-3 text-xs leading-5 text-slate-400">
          Deterministic audience graph built from mock claims, identity, intent, POI, weather, and
          household signals.
        </p>
      </div>
    </aside>
  )
}
