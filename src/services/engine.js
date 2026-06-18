import {
  clinicalClaims,
  householdData,
  identityGraph,
  intentBySymptom,
  locationPoi,
  medicalMapping,
  screenActivationData,
  searchIntent,
  weatherIndex,
} from '../data/mockData.js'

const identityByToken = new Map(identityGraph.map((identity) => [identity.Patient_Token, identity]))
const intentByDevice = new Map()
const poiByDevice = new Map()
const householdByDevice = new Map()
const screenByDevice = new Map(screenActivationData.map((row) => [row.Device_ID, row]))
const weatherByZip = new Map(weatherIndex.map((row) => [row.Zip_Code, row]))
const claimsByIcdCode = new Map()
const claimsByRxCode = new Map()
const audienceProjectionFactor = 10
const scaleCount = (value) => Math.round(value * audienceProjectionFactor)

searchIntent.forEach((row) => {
  if (!intentByDevice.has(row.Device_ID)) {
    intentByDevice.set(row.Device_ID, [])
  }
  intentByDevice.get(row.Device_ID).push(row)
})

locationPoi.forEach((row) => {
  if (!poiByDevice.has(row.Device_ID)) {
    poiByDevice.set(row.Device_ID, [])
  }
  poiByDevice.get(row.Device_ID).push(row)
})

householdData.forEach((row) => {
  if (!householdByDevice.has(row.Device_ID)) {
    householdByDevice.set(row.Device_ID, [])
  }
  householdByDevice.get(row.Device_ID).push(row)
})

clinicalClaims.forEach((claim) => {
  if (!claimsByIcdCode.has(claim.ICD10_Code)) {
    claimsByIcdCode.set(claim.ICD10_Code, [])
  }
  if (!claimsByRxCode.has(claim.Rx_Code)) {
    claimsByRxCode.set(claim.Rx_Code, [])
  }
  claimsByIcdCode.get(claim.ICD10_Code).push(claim)
  claimsByRxCode.get(claim.Rx_Code).push(claim)
})

const ageInBracket = (age, brackets) => {
  if (!brackets.length) return true

  return brackets.some((bracket) => {
    const [min, max] = bracket.split('-').map(Number)
    return age >= min && age <= max
  })
}

const matchesDemographics = (identity, demographics) => {
  const genderMatch = !demographics.genders.length || demographics.genders.includes(identity.Gender)
  const ethnicityMatch =
    !demographics.ethnicities.length || demographics.ethnicities.includes(identity.Ethnicity)

  return genderMatch && ethnicityMatch && ageInBracket(identity.Age, demographics.ageBrackets)
}

const countBy = (rows, selector) =>
  rows.reduce((acc, row) => {
    const key = selector(row)
    acc[key] = (acc[key] || 0) + 1
    return acc
  }, {})

const sortEntries = (counts) =>
  Object.entries(counts)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))

export function getSymptomsByCategory(category) {
  if (!category) return []
  return medicalMapping.filter((item) => item.Category === category).map((item) => item.Symptom)
}

export function isConfigComplete(config) {
  return Boolean(config.planName.trim() && config.category && config.symptoms.length)
}

export function createConfigKey(config) {
  return JSON.stringify({
    planName: config.planName.trim(),
    category: config.category,
    symptoms: [...config.symptoms].sort(),
    ageBrackets: [...config.demographics.ageBrackets].sort(),
    genders: [...config.demographics.genders].sort(),
    ethnicities: [...config.demographics.ethnicities].sort(),
  })
}

export function generateOtcPlan(config) {
  if (!config.category || !config.symptoms.length) {
    return null
  }

  const selectedSymptoms = config.symptoms.length
    ? config.symptoms
    : getSymptomsByCategory(config.category)

  const auditTrail = medicalMapping.filter(
    (item) => item.Category === config.category && selectedSymptoms.includes(item.Symptom),
  )

  const icdCodes = new Set(auditTrail.map((item) => item.ICD10_Code))
  const rxCodes = new Set(auditTrail.map((item) => item.Rx_Code))
  const matchedClaimsById = new Map()
  icdCodes.forEach((code) => {
    ;(claimsByIcdCode.get(code) || []).forEach((claim) => {
      matchedClaimsById.set(claim.Claim_ID, claim)
    })
  })
  rxCodes.forEach((code) => {
    ;(claimsByRxCode.get(code) || []).forEach((claim) => {
      matchedClaimsById.set(claim.Claim_ID, claim)
    })
  })
  const matchedClaims = [...matchedClaimsById.values()]

  const joinedClinicalSeed = matchedClaims
    .map((claim) => ({
      ...claim,
      identity: identityByToken.get(claim.Patient_Token),
    }))
    .filter((row) => row.identity && matchesDemographics(row.identity, config.demographics))

  const uniqueDevices = new Map()
  joinedClinicalSeed.forEach((row) => {
    uniqueDevices.set(row.identity.Device_ID, {
      Device_ID: row.identity.Device_ID,
      Patient_Token: row.Patient_Token,
      Zip_Code: row.identity.Zip_Code,
      Age: row.identity.Age,
      Gender: row.identity.Gender,
      Ethnicity: row.identity.Ethnicity,
      Screen_Type: row.identity.Screen_Type,
      Device_ID_Type: row.identity.Device_ID_Type,
    })
  })

  const seedAudience = [...uniqueDevices.values()]
  const zipSet = new Set(seedAudience.map((row) => row.Zip_Code))

  const matchedIntent = seedAudience.flatMap((row) => intentByDevice.get(row.Device_ID) || [])
  const matchedPoi = seedAudience
    .flatMap((row) => poiByDevice.get(row.Device_ID) || [])
    .filter((row) => row.is_near_pharmacy_retailer)
  const matchedHouseholds = seedAudience.flatMap((row) => householdByDevice.get(row.Device_ID) || [])
  const matchedScreens = seedAudience.map((row) => screenByDevice.get(row.Device_ID)).filter(Boolean)
  const matchedWeather = [...zipSet].map((zip) => weatherByZip.get(zip)).filter(Boolean)
  const volatileZips = matchedWeather.filter(
    (row) => row.Pollen_Level === 'High' || row.Flu_Velocity === 'High',
  )

  const zipCounts = countBy(seedAudience, (row) => row.Zip_Code)
  const topVolatileZipCodes = volatileZips
    .map((row) => ({
      zip: row.Zip_Code,
      audience: scaleCount(zipCounts[row.Zip_Code] || 0),
      pollen: row.Pollen_Level,
      flu: row.Flu_Velocity,
      volatilityScore:
        (row.Pollen_Level === 'High' ? 2 : row.Pollen_Level === 'Med' ? 1 : 0) +
        (row.Flu_Velocity === 'High' ? 2 : row.Flu_Velocity === 'Med' ? 1 : 0),
    }))
    .sort((a, b) => b.volatilityScore - a.volatilityScore || b.audience - a.audience)
    .slice(0, 15)

  const selectedIntentLibrary = selectedSymptoms.flatMap((symptom) => intentBySymptom[symptom] || [])
  const selectedIntentSet = new Set(selectedIntentLibrary)
  const matchedSelectedIntent = matchedIntent.filter((row) => selectedIntentSet.has(row.Search_Term))
  const observedIntentCounts = countBy(matchedSelectedIntent, (row) => row.Search_Term)
  const fallbackIntentBase = Math.max(25, Math.round(seedAudience.length / Math.max(selectedIntentLibrary.length, 1)))
  const intentTerms = selectedIntentLibrary
    .map((term, index) => ({
      label: term,
      value: observedIntentCounts[term] || Math.max(10, Math.round(fallbackIntentBase / (1 + (index % 5) * 0.18))),
    }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
    .slice(0, 24)
    .map((row) => ({ ...row, value: scaleCount(row.value) }))
  const incomeDistribution = sortEntries(
    countBy(matchedHouseholds, (row) => row.Household_Income),
  ).map((row) => ({ ...row, value: scaleCount(row.value) }))
  const childrenDistribution = sortEntries(
    countBy(matchedHouseholds, (row) => (row.Presence_of_Children ? 'Children Present' : 'No Children')),
  ).map((row) => ({ ...row, value: scaleCount(row.value) }))
  const basketDistribution = sortEntries(
    countBy(matchedHouseholds, (row) => `${row.CPG_Health_Basket_Size} CPG Basket`),
  ).map((row) => ({ ...row, value: scaleCount(row.value) }))
  const screenDistribution = sortEntries(countBy(matchedScreens, (row) => row.Screen_Type)).map((row) => ({
    ...row,
    value: scaleCount(row.value),
    percentage: seedAudience.length ? Math.round((row.value / seedAudience.length) * 100) : 0,
  }))
  const platformDistribution = sortEntries(
    countBy(matchedScreens, (row) => `${row.Platform} | ${row.Inventory_Source}`),
  )
    .slice(0, 8)
    .map((row) => ({
      ...row,
      value: scaleCount(row.value),
      percentage: seedAudience.length ? Math.round((row.value / seedAudience.length) * 100) : 0,
    }))
  const ctvScreens = matchedScreens.filter((row) => row.Screen_Type === 'Connected TV')
  const ctvAudience = ctvScreens.length
  const projectedAudience = scaleCount(seedAudience.length)
  const ctvShare = seedAudience.length ? Math.round((ctvAudience / seedAudience.length) * 100) : 0
  const ctvMatchConfidence = ctvScreens.length
    ? Math.round(ctvScreens.reduce((sum, row) => sum + row.Match_Confidence, 0) / ctvScreens.length)
    : 0

  const targetingNarrowness =
    config.demographics.ageBrackets.length * 0.8 +
    config.demographics.genders.length * 0.55 +
    config.demographics.ethnicities.length * 0.45 +
    selectedSymptoms.length * 0.65
  const scaleDiscount = Math.min(projectedAudience / 750000, 1.2)
  const eCpm = Math.min(
    3.95,
    Math.max(1.75, 3.58 + targetingNarrowness * 0.06 - scaleDiscount * 0.55 + (ctvShare / 100) * 0.12),
  )
  const signalCoverage = seedAudience.length
    ? Math.round(
        ((new Set(matchedIntent.map((row) => row.Device_ID)).size +
          new Set(matchedPoi.map((row) => row.Device_ID)).size +
          new Set(matchedHouseholds.map((row) => row.Device_ID)).size) /
          (seedAudience.length * 3)) *
          100,
      )
    : 0
  const claimIntegrity = seedAudience.length
    ? Math.max(30, Math.min(60, Math.round(30 + Math.min(auditTrail.length, 4) * 4 + Math.min(signalCoverage, 100) * 0.12)))
    : 0

  const categorySlug = config.category.toUpperCase().replace(/\s+/g, '_')
  const intentSlug = matchedIntent.length ? 'HIGH_INTENT' : 'CLINICAL_SEED'
  const segmentName = `MIQ_OTC_${categorySlug}_${intentSlug}_2026`

  return {
    config,
    configKey: createConfigKey(config),
    selectedSymptoms,
    auditTrail,
    seedAudience,
    matchedClaims,
    joinedClinicalSeed,
    crossSignals: {
      intentDevices: scaleCount(new Set(matchedIntent.map((row) => row.Device_ID)).size),
      retailDevices: scaleCount(new Set(matchedPoi.map((row) => row.Device_ID)).size),
      weatherZips: volatileZips.length,
      householdDevices: scaleCount(new Set(matchedHouseholds.map((row) => row.Device_ID)).size),
      ctvDevices: scaleCount(ctvAudience),
      ctvShare,
      ctvMatchConfidence,
      signalCoverage,
    },
    metrics: {
      totalAudienceScale: projectedAudience,
      estimatedEcpm: Number(eCpm.toFixed(2)),
      dataIntegrityScore: claimIntegrity,
    },
    visualizations: {
      topVolatileZipCodes,
      intentTerms,
      incomeDistribution,
      childrenDistribution,
      basketDistribution,
      screenDistribution,
      platformDistribution,
    },
    activation: {
      segmentName,
      recommendedAction:
        'Recommended Action: prioritize the CTV-reachable portion of this audience for living-room video, then extend reach across mobile, desktop, online video, and audio using the screen and device route breakout above.',
    },
  }
}
