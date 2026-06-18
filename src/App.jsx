import React, { useCallback, useEffect, useMemo, useState } from 'react'
import DashboardOutputs from './components/DashboardOutputs.jsx'
import LoadingSequence from './components/LoadingSequence.jsx'
import SidebarInputs from './components/SidebarInputs.jsx'
import { createConfigKey, generateOtcPlan, isConfigComplete } from './services/engine.js'

const initialConfig = {
  planName: '',
  category: '',
  symptoms: [],
  demographics: {
    ageBrackets: [],
    genders: [],
    ethnicities: [],
  },
}

const savedPlansStorageKey = 'otc-planner-saved-plans'

function compactPlan(plan) {
  if (!plan?.config) return null

  return {
    id: plan.id || createPlanId(plan.name || plan.config.planName || 'otc-plan'),
    name: plan.name || plan.config.planName || 'Untitled OTC Plan',
    config: plan.config,
    hasGeneratedResult: Boolean(plan.hasGeneratedResult || plan.result),
    updatedAt: plan.updatedAt || new Date().toISOString(),
  }
}

function readSavedPlans() {
  try {
    const value = window.localStorage.getItem(savedPlansStorageKey)
    const parsed = value ? JSON.parse(value) : []
    return parsed.map(compactPlan).filter(Boolean)
  } catch {
    return []
  }
}

function createPlanId(planName) {
  return `${planName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now()}`
}

export default function App() {
  const [config, setConfig] = useState(initialConfig)
  const [pendingConfig, setPendingConfig] = useState(null)
  const [generatedResult, setGeneratedResult] = useState(null)
  const [savedPlans, setSavedPlans] = useState(readSavedPlans)
  const [selectedPlanId, setSelectedPlanId] = useState('')
  const [saveNotice, setSaveNotice] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const normalizedConfig = useMemo(
    () => ({
      ...config,
      planName: config.planName.trim(),
    }),
    [config],
  )

  const complete = isConfigComplete(normalizedConfig)
  const currentConfigKey = complete ? createConfigKey(normalizedConfig) : ''
  const hasStaleGeneratedResult = Boolean(
    generatedResult && generatedResult.configKey !== currentConfigKey,
  )
  const visibleResult = generatedResult && !hasStaleGeneratedResult ? generatedResult : null

  useEffect(() => {
    try {
      window.localStorage.setItem(savedPlansStorageKey, JSON.stringify(savedPlans.map(compactPlan).filter(Boolean)))
    } catch {
      const minimalPlans = savedPlans.map(compactPlan).filter(Boolean).slice(0, 12)
      setSavedPlans(minimalPlans)
      try {
        window.localStorage.setItem(savedPlansStorageKey, JSON.stringify(minimalPlans))
      } catch {
        window.localStorage.removeItem(savedPlansStorageKey)
      }
    }
  }, [savedPlans])

  const savePlan = useCallback(
    (planConfig = normalizedConfig, hasGeneratedResult = Boolean(visibleResult)) => {
      if (!planConfig.planName.trim()) return

      const existingPlan =
        savedPlans.find((plan) => plan.id === selectedPlanId) ||
        savedPlans.find((plan) => plan.name.toLowerCase() === planConfig.planName.trim().toLowerCase())

      const plan = {
        id: existingPlan?.id || createPlanId(planConfig.planName),
        name: planConfig.planName.trim(),
        config: planConfig,
        hasGeneratedResult,
        updatedAt: new Date().toISOString(),
      }

      setSavedPlans((current) => {
        const withoutExisting = current.filter((item) => item.id !== plan.id)
        return [plan, ...withoutExisting]
      })
      setSelectedPlanId(plan.id)
      setSaveNotice(`${plan.name} saved`)
    },
    [normalizedConfig, savedPlans, selectedPlanId, visibleResult],
  )

  const handleGenerate = () => {
    if (!complete) return

    setPendingConfig(normalizedConfig)
    setIsLoading(true)
  }

  const handleLoadingComplete = useCallback(() => {
    const completedConfig = pendingConfig || normalizedConfig
    const result = generateOtcPlan(completedConfig)
    setGeneratedResult(result)
    savePlan(completedConfig, true)
    setIsLoading(false)
    setPendingConfig(null)
  }, [normalizedConfig, pendingConfig, savePlan])

  const handleLoadPlan = (planId) => {
    if (!planId) {
      setConfig(initialConfig)
      setGeneratedResult(null)
      setPendingConfig(null)
      setSelectedPlanId('')
      return
    }

    const plan = savedPlans.find((item) => item.id === planId)
    if (!plan) return

    setConfig(plan.config)
    setGeneratedResult(plan.hasGeneratedResult && isConfigComplete(plan.config) ? generateOtcPlan(plan.config) : null)
    setPendingConfig(null)
    setSelectedPlanId(plan.id)
  }

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-[#0E2841]">
      <div className="grid min-h-screen lg:grid-cols-[360px_1fr]">
        <SidebarInputs
          config={config}
          setConfig={setConfig}
          onGenerate={handleGenerate}
          onSavePlan={() => savePlan()}
          savedPlans={savedPlans}
          selectedPlanId={selectedPlanId}
          onLoadPlan={handleLoadPlan}
          saveNotice={saveNotice}
          onClearSaveNotice={() => setSaveNotice('')}
          isLoading={isLoading}
          canGenerate={complete}
          canSave={Boolean(normalizedConfig.planName.trim())}
        />
        {isLoading ? (
          <LoadingSequence onComplete={handleLoadingComplete} durationMs={42000} />
        ) : (
          <DashboardOutputs
            config={normalizedConfig}
            result={visibleResult}
            hasStaleGeneratedResult={hasStaleGeneratedResult}
            isConfigComplete={complete}
            savedPlansCount={savedPlans.length}
          />
        )}
      </div>
    </div>
  )
}
