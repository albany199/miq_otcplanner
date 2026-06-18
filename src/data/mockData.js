const baseZipCodes = [
  '10001',
  '11215',
  '02139',
  '02118',
  '60614',
  '60657',
  '90024',
  '90036',
  '94107',
  '94110',
  '30309',
  '33139',
  '75201',
  '77002',
  '85004',
  '98101',
  '80202',
  '20001',
]

const generatedZipCodes = ['100', '112', '021', '606', '900', '941', '303', '331', '752', '770', '850', '981', '802', '200']
  .flatMap((prefix, prefixIndex) =>
    Array.from({ length: 7 }, (_, index) => `${prefix}${String(10 + prefixIndex * 7 + index).padStart(2, '0')}`),
  )

const zipCodes = [...new Set([...baseZipCodes, ...generatedZipCodes])].slice(0, 96)
const genders = ['Female', 'Male', 'Non-binary']
const ethnicities = ['Hispanic', 'Black', 'Asian', 'White', 'Multicultural']
const incomes = ['$50k-$74k', '$75k-$99k', '$100k+', '$150k+']
const basketSizes = ['Low', 'Med', 'High']
const identityCount = 120000
const clinicalClaimCount = 360000
const signalCount = 140000

const screenProfiles = [
  {
    Screen_Type: 'Connected TV',
    Device_ID_Type: 'CTV Household ID',
    Platform: 'Roku / Samsung TV Plus',
    Inventory_Source: 'Premium AVOD + FAST',
    Activation_Priority: 'Primary',
    CPM_Index: 1.35,
  },
  {
    Screen_Type: 'Connected TV',
    Device_ID_Type: 'CTV Household ID',
    Platform: 'Hulu / Paramount+',
    Inventory_Source: 'Premium Streaming Video',
    Activation_Priority: 'Primary',
    CPM_Index: 1.42,
  },
  {
    Screen_Type: 'Connected TV',
    Device_ID_Type: 'CTV Household ID',
    Platform: 'Tubi / Pluto TV',
    Inventory_Source: 'FAST Channel Supply',
    Activation_Priority: 'Primary',
    CPM_Index: 1.28,
  },
  {
    Screen_Type: 'Connected TV',
    Device_ID_Type: 'CTV Household ID',
    Platform: 'Vizio WatchFree+',
    Inventory_Source: 'OEM Smart TV ACR',
    Activation_Priority: 'Primary',
    CPM_Index: 1.31,
  },
  {
    Screen_Type: 'Connected TV',
    Device_ID_Type: 'CTV Household ID',
    Platform: 'YouTube CTV',
    Inventory_Source: 'Living Room Video',
    Activation_Priority: 'Primary',
    CPM_Index: 1.38,
  },
  {
    Screen_Type: 'Connected TV',
    Device_ID_Type: 'CTV Household ID',
    Platform: 'Cadent CTV Graph',
    Inventory_Source: 'Addressable CTV',
    Activation_Priority: 'Primary',
    CPM_Index: 1.46,
  },
  {
    Screen_Type: 'Mobile',
    Device_ID_Type: 'MAID',
    Platform: 'iOS / Android Apps',
    Inventory_Source: 'In-App Display + Video',
    Activation_Priority: 'Secondary',
    CPM_Index: 0.82,
  },
  {
    Screen_Type: 'Mobile',
    Device_ID_Type: 'MAID',
    Platform: 'Mobile Web',
    Inventory_Source: 'Mobile Display',
    Activation_Priority: 'Secondary',
    CPM_Index: 0.78,
  },
  {
    Screen_Type: 'Desktop',
    Device_ID_Type: 'Cookie / RampID',
    Platform: 'Open Web',
    Inventory_Source: 'Desktop Display',
    Activation_Priority: 'Support',
    CPM_Index: 0.66,
  },
  {
    Screen_Type: 'Online Video',
    Device_ID_Type: 'Household Video ID',
    Platform: 'OLV Supply',
    Inventory_Source: 'Pre-Roll Video',
    Activation_Priority: 'Support',
    CPM_Index: 1.02,
  },
  {
    Screen_Type: 'Digital Audio',
    Device_ID_Type: 'Audio Listener ID',
    Platform: 'Podcast / Streaming Audio',
    Inventory_Source: 'Audio Companion',
    Activation_Priority: 'Support',
    CPM_Index: 0.58,
  },
]

export const medicalMapping = [
  {
    Category: 'Pain Relief',
    Symptom: 'Toothache',
    ICD10_Code: 'K08.89',
    ICD10_Description: 'Other specified disorders of teeth and supporting structures',
    Rx_Code: 'RX_IBU_400',
    Rx_Description: 'Ibuprofen 400mg OTC analgesic',
  },
  {
    Category: 'Pain Relief',
    Symptom: 'Backache',
    ICD10_Code: 'M54.50',
    ICD10_Description: 'Low back pain, unspecified',
    Rx_Code: 'RX_NAP_220',
    Rx_Description: 'Naproxen sodium 220mg',
  },
  {
    Category: 'Pain Relief',
    Symptom: 'Fever',
    ICD10_Code: 'R50.9',
    ICD10_Description: 'Fever, unspecified',
    Rx_Code: 'RX_APAP_500',
    Rx_Description: 'Acetaminophen 500mg',
  },
  {
    Category: 'Allergy',
    Symptom: 'Pollen Allergy',
    ICD10_Code: 'J30.1',
    ICD10_Description: 'Allergic rhinitis due to pollen',
    Rx_Code: 'RX_CET_10',
    Rx_Description: 'Cetirizine 10mg',
  },
  {
    Category: 'Allergy',
    Symptom: 'Sneezing',
    ICD10_Code: 'J30.9',
    ICD10_Description: 'Allergic rhinitis, unspecified',
    Rx_Code: 'RX_LOR_10',
    Rx_Description: 'Loratadine 10mg',
  },
  {
    Category: 'Allergy',
    Symptom: 'Itchy Eyes',
    ICD10_Code: 'H10.45',
    ICD10_Description: 'Other chronic allergic conjunctivitis',
    Rx_Code: 'RX_KETO_EYE',
    Rx_Description: 'Ketotifen fumarate ophthalmic drops',
  },
  {
    Category: 'Digestive Health',
    Symptom: 'Heartburn',
    ICD10_Code: 'K21.9',
    ICD10_Description: 'Gastro-esophageal reflux disease without esophagitis',
    Rx_Code: 'RX_FAM_20',
    Rx_Description: 'Famotidine 20mg',
  },
  {
    Category: 'Digestive Health',
    Symptom: 'Indigestion',
    ICD10_Code: 'K30',
    ICD10_Description: 'Functional dyspepsia',
    Rx_Code: 'RX_CAL_ANT',
    Rx_Description: 'Calcium carbonate antacid',
  },
  {
    Category: 'Digestive Health',
    Symptom: 'Nausea',
    ICD10_Code: 'R11.0',
    ICD10_Description: 'Nausea',
    Rx_Code: 'RX_BISMUTH',
    Rx_Description: 'Bismuth subsalicylate',
  },
  {
    Category: 'Vitamins',
    Symptom: 'Low Energy',
    ICD10_Code: 'R53.83',
    ICD10_Description: 'Other fatigue',
    Rx_Code: 'RX_B12_SUP',
    Rx_Description: 'Vitamin B12 supplement',
  },
  {
    Category: 'Vitamins',
    Symptom: 'Immune Support',
    ICD10_Code: 'Z71.3',
    ICD10_Description: 'Dietary counseling and surveillance',
    Rx_Code: 'RX_VITC_ZN',
    Rx_Description: 'Vitamin C and zinc supplement',
  },
  {
    Category: 'Vitamins',
    Symptom: 'Bone Health',
    ICD10_Code: 'E55.9',
    ICD10_Description: 'Vitamin D deficiency, unspecified',
    Rx_Code: 'RX_D3_2000',
    Rx_Description: 'Vitamin D3 2000 IU',
  },
]

export const intentBySymptom = {
  Toothache: [
    'best toothache medicine',
    'tooth pain relief near me',
    'ibuprofen for toothache',
    'orajel alternatives',
    'toothache worse at night',
    'otc dental pain relief',
    'gum pain medicine',
    'fast tooth nerve pain relief',
  ],
  Backache: [
    'best otc back pain relief',
    'lower back ache after work',
    'naproxen for back pain',
    'heating pad and pain reliever',
    'back spasm medicine otc',
    'lower back pain cream',
    'ibuprofen vs naproxen back pain',
    'back pain relief patches',
  ],
  Fever: [
    'how to break a fever fast',
    'adult fever medicine',
    'acetaminophen fever dosage',
    'fever chills body aches medicine',
    'tylenol for fever adults',
    'when to take fever reducer',
    'cold flu fever relief',
    'nighttime fever medicine',
  ],
  'Pollen Allergy': [
    'worst pollen today',
    'best allergy pill pollen',
    'pollen count near me',
    'non drowsy pollen allergy relief',
    'ragweed allergy medicine',
    'tree pollen symptoms',
    'allergy forecast today',
    'seasonal allergies medicine',
    'pollen headache relief',
    'best antihistamine for pollen',
  ],
  Sneezing: [
    'why am i sneezing so much',
    'non drowsy allergy medicine',
    'sneezing relief fast',
    'runny nose sneezing medicine',
    'morning sneezing allergies',
    'antihistamine for sneezing',
    'allergy nasal spray otc',
    'sneezing and itchy throat',
  ],
  'Itchy Eyes': [
    'itchy eye allergy drops',
    'red itchy eyes pollen',
    'best eye drops for allergies',
    'watery eyes allergy relief',
    'ketotifen eye drops',
    'allergy eyes at night',
    'pollen eye irritation',
    'contacts itchy eyes allergy',
  ],
  Heartburn: [
    'heartburn relief at night',
    'famotidine vs antacid',
    'acid reflux medicine otc',
    'heartburn after spicy food',
    'best medicine for acid reflux',
    'antacid tablets near me',
    'reflux while sleeping',
    'fast heartburn relief',
  ],
  Indigestion: [
    'indigestion after dinner',
    'best antacid for bloating',
    'upset stomach antacid',
    'sour stomach relief',
    'gas and indigestion medicine',
    'chewable antacid tablets',
    'stomach discomfort after eating',
    'otc dyspepsia relief',
  ],
  Nausea: [
    'nausea medicine over the counter',
    'what helps nausea fast',
    'bismuth stomach relief',
    'upset stomach nausea remedy',
    'travel nausea medicine',
    'nausea after eating relief',
    'stomach bug medicine otc',
    'anti nausea liquid otc',
  ],
  'Low Energy': [
    'vitamin b12 for low energy',
    'why am i tired every afternoon',
    'energy vitamins for adults',
    'best daily multivitamin energy',
    'iron b12 supplement fatigue',
    'vitamins for busy parents',
    'morning energy supplement',
    'low energy vitamin deficiency',
  ],
  'Immune Support': [
    'vitamin c zinc immune support',
    'best vitamins for immunity',
    'cold season vitamins',
    'elderberry zinc gummies',
    'immune support for travel',
    'vitamin c packets',
    'daily immune supplement',
    'kids back to school vitamins',
  ],
  'Bone Health': [
    'vitamin d3 bone health',
    'calcium vitamin d supplement',
    'low vitamin d symptoms',
    'bone strength vitamins',
    'vitamin d gummies adults',
    'calcium supplement women',
    'd3 supplement dosage',
    'bone health after 50',
  ],
}

Object.entries(intentBySymptom).forEach(([symptom, terms]) => {
  const queryBase = symptom.toLowerCase()
  terms.push(
    `compare otc ${queryBase} relief`,
    `${queryBase} medicine reviews`,
    `same day ${queryBase} treatment`,
    `${queryBase} relief before work`,
    `family ${queryBase} remedy`,
    `pharmacy open now ${queryBase}`,
    `best brand for ${queryBase}`,
    `${queryBase} relief coupon`,
    `otc ${queryBase} options`,
    `${queryBase} symptoms at night`,
    `${queryBase} medicine near me`,
    `fast acting ${queryBase} relief`,
    `${queryBase} treatment for adults`,
    `what to buy for ${queryBase}`,
  )
})

const makePatientToken = (index) => `PT_${String(490000 + index).padStart(6, '0')}`
const getScreenProfile = (index) => screenProfiles[index % screenProfiles.length]
const getDeviceSuffix = (index) => {
  const profile = getScreenProfile(index)
  if (profile.Screen_Type === 'Connected TV') return 'CTV'
  if (profile.Screen_Type === 'Mobile') return 'MAID'
  if (profile.Screen_Type === 'Desktop') return 'COOKIE'
  if (profile.Screen_Type === 'Online Video') return 'OLV'
  return 'AUDIO'
}
const makeDeviceId = (index) => `DEV_${String(880000 + index).padStart(6, '0')}_${getDeviceSuffix(index)}`

export const identityGraph = Array.from({ length: identityCount }, (_, index) => ({
  Patient_Token: makePatientToken(index),
  Device_ID: makeDeviceId(index),
  Zip_Code: zipCodes[index % zipCodes.length],
  Age: 22 + ((index * 7) % 56),
  Gender: genders[index % genders.length],
  Ethnicity: ethnicities[(index * 2) % ethnicities.length],
  Screen_Type: getScreenProfile(index).Screen_Type,
  Device_ID_Type: getScreenProfile(index).Device_ID_Type,
}))

export const screenActivationData = identityGraph.map((identity, index) => {
  const profile = getScreenProfile(index)
  return {
    Device_ID: identity.Device_ID,
    Screen_Type: profile.Screen_Type,
    Device_ID_Type: profile.Device_ID_Type,
    Platform: profile.Platform,
    Inventory_Source: profile.Inventory_Source,
    Activation_Priority: profile.Activation_Priority,
    CPM_Index: profile.CPM_Index,
    Match_Confidence: profile.Screen_Type === 'Connected TV' ? 96 - (index % 5) : 88 - (index % 7),
  }
})

export const clinicalClaims = Array.from({ length: clinicalClaimCount }, (_, index) => {
  const mappingIndex = (index * 5 + Math.floor(index / 17)) % medicalMapping.length
  const mapping = medicalMapping[mappingIndex]
  return {
    Claim_ID: `CLM_${String(210000 + index)}`,
    Patient_Token: makePatientToken((index * 37 + mappingIndex * 977) % identityGraph.length),
    ICD10_Code: mapping.ICD10_Code,
    Rx_Code: mapping.Rx_Code,
    Service_Date: `2026-${String((index % 6) + 1).padStart(2, '0')}-${String((index % 27) + 1).padStart(2, '0')}`,
  }
})

export const searchIntent = Array.from({ length: signalCount }, (_, index) => {
  const claim = clinicalClaims[(index * 3) % clinicalClaims.length]
  const mapping = medicalMapping.find(
    (item) => item.ICD10_Code === claim.ICD10_Code && item.Rx_Code === claim.Rx_Code,
  )
  const terms = intentBySymptom[mapping.Symptom]
  return {
    Device_ID: makeDeviceId((index * 37 + (index % medicalMapping.length) * 977) % identityGraph.length),
    Search_Term: terms[index % terms.length],
    Intent_Strength: index % 5 === 0 ? 'High' : index % 3 === 0 ? 'Med' : 'Low',
    Observed_Date: `2026-06-${String((index % 17) + 1).padStart(2, '0')}`,
  }
})

export const locationPoi = Array.from({ length: signalCount }, (_, index) => ({
  Device_ID: makeDeviceId((index * 29 + 5) % identityGraph.length),
  Retailer: ['CVS', 'Walgreens', 'Target', 'Walmart Pharmacy'][index % 4],
  is_near_pharmacy_retailer: index % 5 !== 1,
  Visit_Frequency: index % 4 === 0 ? 'High' : index % 2 === 0 ? 'Med' : 'Low',
}))

export const weatherIndex = zipCodes.map((zip, index) => ({
  Zip_Code: zip,
  Pollen_Level: index % 4 === 0 || index % 5 === 0 ? 'High' : index % 3 === 0 ? 'Med' : 'Low',
  Flu_Velocity: index % 6 === 1 || index % 7 === 0 ? 'High' : index % 2 === 0 ? 'Med' : 'Low',
}))

export const householdData = Array.from({ length: signalCount }, (_, index) => ({
  Device_ID: makeDeviceId((index * 31 + 3) % identityGraph.length),
  Household_Income: incomes[(index * 3) % incomes.length],
  Presence_of_Children: index % 3 !== 0,
  CPG_Health_Basket_Size: basketSizes[(index * 2) % basketSizes.length],
}))

export const categories = [...new Set(medicalMapping.map((item) => item.Category))]

export const mockDataStats = {
  identityGraph: identityGraph.length,
  clinicalClaims: clinicalClaims.length,
  searchIntent: searchIntent.length,
  locationPoi: locationPoi.length,
  screenActivationData: screenActivationData.length,
  weatherIndex: weatherIndex.length,
  householdData: householdData.length,
}
