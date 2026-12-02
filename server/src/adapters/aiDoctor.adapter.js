import env from '../config/env.js';

const CROP_KNOWLEDGE_SIGNALS = [
  {
    crops: ['wheat'],
    match: /(yellow|rust|stripe|orange|powder)/i,
    symptoms: [
      'Bright yellow-orange powdery pustules arranged in narrow linear stripes along wheat leaf blades.',
      'Yellow spore dust may rub off on fingers when gently touched in the morning.'
    ],
    possibleCauses: [
      'Probable Yellow Rust / Stripe Rust (Puccinia striiformis — fungal) favoured by cool mornings (10–15°C) and dew.',
      'Early leaf nitrogen deficiency can also yellow lower leaves uniformly, though without stripe pustules.'
    ],
    immediateActions: [
      'Walk diagonally across 5 spots in your wheat plot to measure whether stripes are still in small pockets or spreading across the canopy.',
      'Finger-wipe test: rub a yellow streak lightly — if orange-yellow powder transfers onto your skin, fungal rust spores are active rather than plain nutrient deficiency.',
      'Hold any extra urea top-dressing immediately; excess lush nitrogen speeds up rust spore multiplication.',
      'Book a quick Agriculture Mentor check with a clear daylight close-up before selecting a registered wheat triazole/strobilurin spray.'
    ],
    prevention: [
      'Choose rust-tolerant wheat varieties recommended for your zone during the next Rabi sowing.',
      'Avoid dense sowing and excess late nitrogen applications.',
      'Monitor low-lying or shaded bund borders first, where morning dew stays longest.'
    ],
    relevantOptions: [
      'Verify ICAR/CIBRC-approved Wheat Yellow Rust fungicides (e.g., Propiconazole 25% EC / Tebuconazole) in the Crop Protection Store.'
    ],
    sources: [{ label: 'ICAR-IIWBR Wheat Protection Advisory', url: 'https://iiwbr.icar.gov.in' }]
  },
  {
    crops: ['soybean'],
    match: /(yellow|mosaic|spot|stripe|curl|rust|whitefly|mottle)/i,
    symptoms: [
      'Irregular yellow-green mottling patches, bright yellow spots, or mosaic streaks across young upper soybean trifoliate leaves.',
      'Check the underside of leaves for tiny whiteflies (sucking vectors) or reddish-brown pinhead pustules near the lower canopy.'
    ],
    possibleCauses: [
      'Soybean Yellow Mosaic Virus (YMV / MYMV), commonly spread by whitefly vectors during warm breaks after rain.',
      'Soybean Rust (Phakopsora pachyrhizi) or Frogeye / Cercospora Leaf Spot (fungal) if spots have distinct reddish-brown centers or tan halos.',
      'Iron/Sulphur or waterlogging chlorosis along leaf veins if lower leaves turn pale uniformly without insects or pustules.'
    ],
    immediateActions: [
      'Inspect the underside of 10 young soybean leaves: check whether tiny whiteflies fly up when leaves are tapped (indicates YMV vector risk) or whether powdery brown/tan pustules appear on the underside (indicates Soybean Rust).',
      'Rogue & bag carefully: pull out isolated plants showing severe early mosaic yellowing into a closed sack and bury them away from the field—do NOT carry open plants through healthy rows.',
      'Do NOT apply extra urea right now, as soft green flush attracts whiteflies and increases viral spread.',
      'Install 8–10 yellow sticky traps per acre just above canopy height and inspect drainage channels to rule out root waterlogging.'
    ],
    prevention: [
      'Adopt YMV-tolerant soybean varieties (such as JS 20-34 / NRC selections suited to your district) and treat seeds safely at next sowing.',
      'Keep field bunds clear of wild legumes and weeds that harbour whiteflies between seasons.',
      'Scout twice a week during vegetative to pod-fill stages so initial pockets are contained early.'
    ],
    relevantOptions: [
      'Browse verified Yellow Sticky Traps and Neem Oil (Azadirachtin 1500 PPM) for early whitefly IPM in Crop Protection Store.',
      'If fungal leaf spots/rust pustules are confirmed by an Agriculture Mentor, verify Soybean-approved fungicide labels in Crop Store.'
    ],
    sources: [
      { label: 'ICAR-IISR Indore Soybean Crop Protection Advisory', url: 'https://iisrindore.icar.gov.in' },
      { label: 'ICAR Integrated Pest Management (Soybean)', url: 'https://icar.org.in' }
    ]
  },
  {
    crops: ['tomato'],
    match: /(yellow|spot|blight|ring|dark|brown|curl|wilt|leaf)/i,
    symptoms: [
      'Lower tomato leaves showing dark brown circular spots (often with concentric target rings) or yellow halos around leaf margins.',
      'Check whether upper shoot leaves are upward-cupping/thickening (Leaf Curl Virus) or turning water-soaked dark brown with white underside fuzz.'
    ],
    possibleCauses: [
      'Early Blight (Alternaria solani — fungal) starting on older bottom leaves closest to damp soil.',
      'Late Blight (Phytophthora infestans) if humid/cloudy weather triggers rapid dark blotches and stem lesions.',
      'Tomato Leaf Curl Virus (ToLCV) vectored by whiteflies if new top leaves are stunted and cupped.'
    ],
    immediateActions: [
      'Compare bottom vs top leaves: concentric brown rings on older lower leaves point to Early Blight, whereas curled crinkled new shoots point to whitefly-transmitted Leaf Curl Virus.',
      'Gently prune and remove severely spotted older lower leaves (up to 15 cm above mulch/soil) into a bucket away from the bed to cut fungal splash.',
      'Run drip or furrow irrigation strictly in early morning so foliage dries before evening humidity sets in; avoid overhead wetting.',
      'Place yellow sticky traps along plot borders and share clear upper + underside leaf photos with an Agriculture Mentor before selecting any spray.'
    ],
    prevention: [
      'Mulch tomato beds with clean straw or plastic mulch to stop soil-borne fungal spores splashing onto lower leaves.',
      'Stake plants cleanly for airflow and avoid rotating Tomato immediately after Potato or Brinjal.',
      'Disinfect pruning tools between rows.'
    ],
    relevantOptions: [
      'Compare verified Tomato fungicides (Mancozeb 75% WP / Copper labels) and biological Trichoderma / Yellow Sticky Traps in Crop Store.'
    ],
    sources: [{ label: 'ICAR-IIHR Tomato Disease & IPM Guide', url: 'https://iihr.res.in' }]
  },
  {
    crops: ['potato'],
    match: /(blight|spot|dark|brown|yellow|rot|leaf)/i,
    symptoms: [
      'Irregular dark brown to black water-soaked lesions along potato leaf tips and margins, often with pale green-yellow borders.',
      'Check leaf undersides in cool early morning for a fine whitish cottony spore ring.'
    ],
    possibleCauses: [
      'Late Blight (Phytophthora infestans — oomycete) — spreads rapidly in cool, cloudy, humid weather and can damage tubers if unchecked.',
      'Early Blight (Alternaria solani) if spots are dry, papery, and distinctly concentric-ringed.'
    ],
    immediateActions: [
      'Check underside of damp spotted leaves at dawn for white cottony growth; if present, treat the plot as urgent and escalate to an Agriculture Mentor today.',
      'Stop sprinkler/overhead irrigation immediately and inspect ridge drainage so standing water cannot wash spores onto exposed tubers.',
      'Earth up ridges firmly so developing potato tubers stay covered by at least 10 cm of soil.',
      'Verify approved Potato protectant/systemic fungicide labels in the Crop Protection Store with Mentor guidance.'
    ],
    prevention: [
      'Use certified disease-free seed tubers and destroy volunteer potato plants/cull piles near fields.',
      'Cut haulms cleanly before harvest once skin sets to protect tubers from blight spores.'
    ],
    relevantOptions: [
      'Browse Potato-approved fungicide entries (such as Mancozeb 75% WP or Metalaxyl-M combinations) in Crop Protection Store.'
    ],
    sources: [{ label: 'ICAR-CPRI Potato Late Blight Advisory', url: 'https://cpri.icar.gov.in' }]
  },
  {
    crops: ['onion'],
    match: /(silvery|streak|curl|tip|yellow|purple|spot|blotch|thrips)/i,
    symptoms: [
      'Silvery white feeding streaks, twisted tips, or purple-brown spindle blotches along tubular onion leaves.',
      'Tip dieback or sunken purple-bordered lesions during warm humid spells.'
    ],
    possibleCauses: [
      'Onion Thrips (Thrips tabaci) rasping leaf tissue in dry warm periods, leading to silvery blotches and curled tips.',
      'Purple Blotch / Stemphylium Blight (fungal) if sunken purple or tan ovals appear after dew or rain.'
    ],
    immediateActions: [
      'Gently spread apart the tight central leaf whorl of 5 plants and look closely for tiny fast-moving straw-yellow thrips nymphs.',
      'Install 10–12 blue or yellow sticky traps per acre right at onion canopy height to reduce adult thrips pressure.',
      'Keep light, even soil moisture via drip/short furrows; drought stress multiplies thrips injury rapidly.',
      'If sunken purple lesions with yellow halos are also present, share photos with an Agriculture Mentor to confirm before spraying.'
    ],
    prevention: [
      'Maintain a barrier border (2 rows of maize/sorghum) around onion plots to slow migrating thrips.',
      'Avoid late heavy nitrogen doses which trigger soft thrips-prone foliage.'
    ],
    relevantOptions: [
      'Inspect Onion-approved bio-controls (Neem Azadirachtin) and Mancozeb/sticker options in Crop Protection Store.'
    ],
    sources: [{ label: 'ICAR-DOGR Onion & Garlic IPM Advisory', url: 'https://dogr.icar.gov.in' }]
  },
  {
    crops: ['cotton'],
    match: /(whitefly|curl|yellow|spot|bollworm|wilt|leaf)/i,
    symptoms: [
      'Yellowing, sticky honeydew/sooty mold, or downward leaf curling with tiny whiteflies underneath cotton leaves.',
      'Check squares/bolls for pinholes or frass if fruiting has started.'
    ],
    possibleCauses: [
      'Sucking pest complex (Whitefly / Jassid / Thrips) causing leaf curl, chlorosis, and viral Cotton Leaf Curl risk.',
      'Bacterial Blight / Alternaria leaf spot if angular water-soaked brown lesions appear.'
    ],
    immediateActions: [
      'Count adult whiteflies/jassids per leaf across 10 randomly chosen plants (upper-middle canopy) in the morning.',
      'Install 8–10 yellow sticky traps + pheromone traps per acre for monitoring pest threshold.',
      'Avoid indiscriminate broad-spectrum synthetic pyrethroid sprays early, which kill beneficial ladybird beetles and flare whiteflies.',
      'Verify economic threshold (ETL) with an Agriculture Mentor before applying a botanical Neem spray or approved targeted chemistry.'
    ],
    prevention: [
      'Grow sucking-pest tolerant Bt/non-Bt hybrids and remove alternate weed hosts around bunds.',
      'Avoid excess urea and maintain balanced potash nutrition.'
    ],
    relevantOptions: [
      'Check Neem Azadirachtin 1500 PPM and Sticky Traps in Crop Protection Store (labelled for Cotton sucking-pest IPM).'
    ],
    sources: [{ label: 'ICAR-CICR Nagpur Cotton Advisory', url: 'https://cicr.org.in' }]
  },
  {
    crops: ['chickpea', 'chana'],
    match: /(wilt|yellow|droop|rot|black|root|pod)/i,
    symptoms: [
      'Afternoon drooping of foliage, premature yellowing, and dark brown-black discolouration near the root collar.',
      'Internal browning visible when the taproot/collar is split lengthwise.'
    ],
    possibleCauses: [
      'Fusarium Wilt (Fusarium oxysporum f. sp. ciceri) or Collar Rot / Dry Root Rot in warm moisture-stressed patches.',
      'Gram Pod Borer (Helicoverpa) damage if pods/young shoots show clean round feeding holes.'
    ],
    immediateActions: [
      'Pull out one wilting plant cleanly with a spade and split the taproot vertically: dark internal vascular streaks confirm Fusarium Wilt rather than surface Collar Rot.',
      'Avoid heavy flood irrigation in wilting patches, as wet soil speeds Collar Rot spread to neighbouring plants.',
      'Remove and burn/bury heavily wilted plants outside the field rather than plowing them back in.',
      'Share a close-up photo of the split root collar and plant patch with an Agriculture Mentor.'
    ],
    prevention: [
      'Follow a 3-year non-legume crop rotation (e.g., Sorghum/Maize) in wilt-sick patches.',
      'Practice biological Trichoderma viride seed/soil enrichment at next Rabi sowing.'
    ],
    relevantOptions: [
      'Review verified Trichoderma viride 1% WP bio-fungicide details in Crop Protection Store for preventive soil/seed treatment.'
    ],
    sources: [{ label: 'ICAR-IIPR Kanpur Pulses Advisory', url: 'https://iipr.icar.gov.in' }]
  },
  {
    crops: ['rice', 'paddy'],
    match: /(yellow|blast|blight|spot|hopper|brown|stripe|leaf)/i,
    symptoms: [
      'Spindle-shaped grey-centered lesions (Blast), straw-yellow wavy tip drying (BLB), or yellowing leaf tips.',
      'Check base of tillers near water line for Brown Planthopper (BPH) clusters.'
    ],
    possibleCauses: [
      'Rice Blast (Magnaporthe oryzae) if diamond/spindle spots appear on leaf blades/neck.',
      'Bacterial Leaf Blight (Xanthomonas) if water-soaked yellow-orange stripes advance downward from leaf tips.',
      'Zinc deficiency ("Khaira") or Brown Planthopper stress if rusty-brown patches appear mid-tillering.'
    ],
    immediateActions: [
      'Perform the bacterial ooze check for BLB vs Blast: cut an infected leaf margin in clear water in a glass—milky turbidity after 5 minutes points to Bacterial Blight.',
      'Part rice hills gently at water level to check for brown planthoppers hopping onto the water surface.',
      'Drain excess standing water briefly ("alternate wetting and drying") if BLB or hopper pressure is building, and withhold extra urea.',
      'Escalate clear close-up photos of spots and tiller base to an Agriculture Mentor.'
    ],
    prevention: [
      'Avoid close spacing and excess nitrogen split doses; maintain balanced Zinc and Potash.',
      'Use resistant paddy varieties and seed treatment in future Kharif nurseries.'
    ],
    relevantOptions: [
      'Verify Crop Protection Store entries approved for Paddy Blast/Blight only after confirming fungal vs bacterial cause.'
    ],
    sources: [{ label: 'ICAR-NRRI Cuttack Rice Protection Advisory', url: 'https://icar-nrri.in' }]
  }
];

function findBestSignal(crop, description) {
  const normalizedCrop = String(crop || '').trim().toLowerCase();
  const normalizedDesc = String(description || '').trim();

  // 1. Strict crop + symptom match first (never misdiagnose Wheat for Soybean)
  const exactCropAndSymptom = CROP_KNOWLEDGE_SIGNALS.find(
    (sig) =>
      sig.crops.some((c) => normalizedCrop.includes(c)) &&
      sig.match.test(normalizedDesc)
  );
  if (exactCropAndSymptom) return exactCropAndSymptom;

  // 2. Match by selected crop even if description uses unfamiliar wording
  const cropOnly = CROP_KNOWLEDGE_SIGNALS.find((sig) =>
    sig.crops.some((c) => normalizedCrop.includes(c))
  );
  if (cropOnly) return cropOnly;

  return null;
}

function buildFallbackAssessment({ crop, location, description, hasImages }) {
  const safeCrop = String(crop || 'Crop').trim();
  const highRisk = /(wilt|dying|entire field|rotting|spreading fast|50%|70%|80%|sudden)/i.test(
    description
  );
  const veryShort = description.trim().length < 25 && !hasImages;

  const matched = findBestSignal(safeCrop, description);

  const safetyStatus = highRisk
    ? 'escalate_to_mentor'
    : veryShort || !hasImages
      ? 'needs_more_info'
      : 'preliminary';

  const uncertaintyNote = highRisk
    ? `High-risk or rapid-spread symptoms detected on ${safeCrop}. This preliminary guidance is NOT a confirmed diagnosis — please escalate to a qualified Agriculture Mentor right away.`
    : !hasImages
      ? `Preliminary ${safeCrop} check based on text description only (no crop photo attached). Uploading a clear daylight close-up or consulting a Mentor improves accuracy.`
      : `This is a preliminary ${safeCrop} educational triage (NOT a confirmed lab diagnosis). Verify symptoms in the field and consult an Agriculture Mentor before applying chemical dosages.`;

  return {
    provider: 'krishimitra-rule-triage',
    modelVersion: 'v2.0-crop-aware',
    symptoms: matched
      ? matched.symptoms
      : [
          `Reported ${safeCrop} symptom${location?.district ? ` in ${location.district}` : ''}: "${description.slice(0, 140)}"`,
          'Verify whether spots/yellowing start on lower older leaves (often fungal/nutrient) or new top leaves (often sucking pest/viral).'
        ],
    possibleCauses: matched
      ? matched.possibleCauses
      : [
          `Probable foliar fungal leaf spot or sucking-pest injury specific to ${safeCrop}`,
          'Possible localized moisture, drainage, or micronutrient stress (check field distribution pattern)'
        ],
    immediateActions: matched
      ? matched.immediateActions
      : [
          `Walk across 5 spots in your ${safeCrop} plot and note whether only scattered plants or contiguous patches are affected.`,
          'Inspect both upper and lower leaf surfaces with a clear daylight photo for spots, webbing, powdery dust, or tiny insects.',
          'Hold extra nitrogen (urea) top-dressing and avoid overhead evening watering until a Mentor confirms the cause.',
          'Share your close-up leaf photo with an Agriculture Mentor or book a quick Video Consultation.'
        ],
    prevention: matched
      ? matched.prevention
      : [
          'Keep field drainage clear and maintain proper plant spacing for canopy airflow.',
          `Scout ${safeCrop} twice weekly so early foci can be managed before widespread crop stress.`
        ],
    relevantOptions: matched
      ? matched.relevantOptions
      : [`Browse Crop Protection Store filtered for ${safeCrop} after confirming the target pest or disease with a Mentor.`],
    precautions: [
      'Do not mix unverified chemicals or exceed CIBRC-approved label instructions.',
      'Wear gloves, protective eyewear, and a mask when handling any crop-protection product.',
      'Escalate uncertain or rapidly spreading cases to a verified Agriculture Mentor.'
    ],
    sources: matched
      ? matched.sources
      : [{ label: `ICAR Crop Advisory (${safeCrop})`, url: 'https://icar.org.in' }],
    safetyStatus,
    uncertaintyNote
  };
}

function canUseGemini() {
  return process.env.NODE_ENV !== 'test' && Boolean(env.geminiApiKey);
}

async function callGeminiAPI(parts, { expectJson = false } = {}) {
  const model = env.geminiModel || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;

  const generationConfig = {
    temperature: 0.25,
    maxOutputTokens: 2500
  };
  if (expectJson) {
    generationConfig.responseMimeType = 'application/json';
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini API ${res.status}: ${text.slice(0, 200)}`);
  }

  const json = await res.json();
  const responseParts = json?.candidates?.[0]?.content?.parts || [];
  const rawText = responseParts
    .map((p) => p?.text || '')
    .join('\n')
    .trim();
  return { model, rawText };
}

export async function generatePreliminaryAssessment({
  crop,
  location,
  description,
  hasImages,
  imagePayloads = []
}) {
  if (canUseGemini()) {
    try {
      const prompt = `You are KrishiMitra AI Crop Doctor helping an Indian farmer in clear, practical, detailed language.
Target Crop (STRICTLY diagnose for THIS crop ONLY — never return advisory for a different crop): ${crop}
Location: ${location?.district || 'Unknown'}, ${location?.state || 'India'}
Farmer Symptom Description: ${description}
Photo Attached: ${hasImages ? 'Yes (see attached crop photo(s))' : 'No (text-only preliminary check)'}

TASK: Provide a thorough, problem-specific, crop-accurate preliminary assessment tailored specifically to **${crop}**.
- In "symptoms": list 2-3 clear observed/expected field signs to confirm in ${crop}.
- In "possibleCauses": list 2-3 realistic differential causes SPECIFIC to ${crop} (e.g., viral/bacterial/fungal/pest/nutrient causes relevant to ${crop}) and how to tell them apart in the field.
- In "immediateActions": list 4-5 detailed, numbered practical field steps explaining *what to check*, *what to isolate*, and *why*.
- In "prevention": list 3-4 practical agronomic prevention practices for ${crop}.
- In "relevantOptions": list 1-2 safe IPM / verified Store categories relevant to ${crop}.

CRITICAL SAFETY RULES:
- Never guarantee 100% diagnosis accuracy; explicitly mention uncertainty in "uncertaintyNote".
- Never invent or prescribe chemical pesticide spray dosages (ml/gram/litre). Recommend inspecting CIBRC labels in the Crop Protection Store or consulting an Agriculture Mentor for chemical dosing.
- Return ONLY valid JSON with this exact shape:
{
  "symptoms": ["string"],
  "possibleCauses": ["string"],
  "immediateActions": ["string"],
  "prevention": ["string"],
  "relevantOptions": ["string"],
  "precautions": ["string"],
  "sources": [{"label": "string", "url": "string"}],
  "safetyStatus": "preliminary" | "needs_more_info" | "escalate_to_mentor",
  "uncertaintyNote": "string"
}`;

      const parts = [{ text: prompt }];
      for (const img of imagePayloads.slice(0, 2)) {
        parts.push({
          inlineData: {
            mimeType: img.mimeType,
            data: img.base64
          }
        });
      }

      const { model, rawText } = await callGeminiAPI(parts, { expectJson: true });
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          provider: 'google-gemini',
          modelVersion: model,
          symptoms:
            Array.isArray(parsed.symptoms) && parsed.symptoms.length
              ? parsed.symptoms
              : [`Observed symptoms reported on ${crop}`],
          possibleCauses:
            Array.isArray(parsed.possibleCauses) && parsed.possibleCauses.length
              ? parsed.possibleCauses
              : [`Requires field confirmation specific to ${crop}`],
          immediateActions:
            Array.isArray(parsed.immediateActions) && parsed.immediateActions.length
              ? parsed.immediateActions
              : ['Consult an Agriculture Mentor with clear daylight photos'],
          prevention: Array.isArray(parsed.prevention) ? parsed.prevention : [],
          relevantOptions: Array.isArray(parsed.relevantOptions) ? parsed.relevantOptions : [],
          precautions:
            Array.isArray(parsed.precautions) && parsed.precautions.length
              ? parsed.precautions
              : ['Do not apply chemical sprays without checking the label and consulting a mentor.'],
          sources:
            Array.isArray(parsed.sources) && parsed.sources.length
              ? parsed.sources
              : [{ label: `ICAR ${crop} Advisory`, url: 'https://icar.org.in' }],
          safetyStatus: ['preliminary', 'needs_more_info', 'escalate_to_mentor'].includes(
            parsed.safetyStatus
          )
            ? parsed.safetyStatus
            : 'preliminary',
          uncertaintyNote:
            parsed.uncertaintyNote ||
            `Preliminary ${crop} AI guidance only (NOT a confirmed diagnosis) — confirm with an Agriculture Mentor before chemical treatment.`
        };
      }
    } catch (err) {
      console.warn('[AiDoctorAdapter] Gemini call failed, using crop-aware fallback:', err.message);
    }
  }

  return buildFallbackAssessment({ crop, location, description, hasImages });
}

export async function generateFollowUpReply({ cropCase, latestAssessment, userQuestion }) {
  const asksDose = /(dose|dosage|ml|gram|how much|quantity|mix|kitna)/i.test(userQuestion);
  if (asksDose) {
    return {
      text: `For ${cropCase.crop}, I cannot generate custom pesticide dosage amounts without a confirmed diagnosis and verified product label check. Please open the Crop Protection Store to inspect approved crop/target usage, or send this case to an Agriculture Mentor for field-specific guidance.`,
      sources: [{ label: 'CIBRC Label Compliance Guidelines', url: 'https://ppqs.gov.in' }]
    };
  }

  if (canUseGemini()) {
    try {
      const prompt = `You are KrishiMitra AI Crop Doctor answering a farmer's follow-up question in clear, detailed, supportive wording.
Crop (stay strictly focused on THIS crop): ${cropCase.crop}
Initial problem: ${cropCase.description}
Possible causes identified so far: ${(latestAssessment?.possibleCauses || []).join('; ')}
Latest assessment status: ${latestAssessment?.safetyStatus || 'preliminary'}
Farmer follow-up question: ${userQuestion}

Rules:
- Give a detailed, structured answer (4-6 sentences or clear bullet points) directly answering the farmer's question for ${cropCase.crop}.
- Explain practical field checks they can do today and why each check matters.
- Never guarantee 100% diagnosis accuracy and NEVER invent chemical pesticide spray dosages.
- Recommend escalating to an Agriculture Mentor or Video Consultation if risk or uncertainty is high.`;
      const { rawText } = await callGeminiAPI([{ text: prompt }]);
      if (rawText.trim()) {
        return {
          text: rawText.trim(),
          sources: latestAssessment?.sources || [{ label: 'ICAR IPM Guidelines', url: 'https://icar.org.in' }]
        };
      }
    } catch (err) {
      console.warn('[AiDoctorAdapter] Gemini follow-up failed, using crop-aware fallback:', err.message);
    }
  }

  const matched = findBestSignal(cropCase.crop, `${cropCase.description} ${userQuestion}`);
  const causesSummary =
    latestAssessment?.possibleCauses?.slice(0, 2).join(' OR ') ||
    matched?.possibleCauses?.slice(0, 2).join(' OR ') ||
    `foliar infection or sucking-pest stress in ${cropCase.crop}`;

  const highRisk = /(spread|worse|wilting|dying|emergency)/i.test(userQuestion);
  if (highRisk) {
    return {
      text: `Because symptoms on your ${cropCase.crop} appear to be worsening (${causesSummary}), please escalate directly to an Agriculture Mentor via "Ask a Mentor" with fresh daylight photos of both upper and lower leaf surfaces.\n\nMeanwhile today:\n• Isolate/remove heavily damaged leaves into a closed bag away from healthy rows.\n• Hold extra urea and avoid evening overhead irrigation.\n• Check 10 adjacent plants to note whether new shoots or only older leaves are affected.`,
      sources: latestAssessment?.sources || matched?.sources || [{ label: 'ICAR IPM Guidelines', url: 'https://icar.org.in' }]
    };
  }

  const nextAction =
    matched?.immediateActions?.[0] ||
    `Inspect both leaf undersides on 5–10 ${cropCase.crop} plants and check soil moisture 4–6 inches deep.`;
  const storeTip =
    matched?.relevantOptions?.[0] ||
    `Compare approved ${cropCase.crop} labels inside the Crop Protection Store once a mentor confirms the target.`;

  return {
    text: `For your ${cropCase.crop} case (possible causes: ${causesSummary}):\n\n1. Field Check: ${nextAction}\n2. Prevention: Hold excess urea top-dressing and keep irrigation to early morning so leaves dry quickly.\n3. Product Check: ${storeTip}\n\nIf patches keep expanding over the next 24–48 hours, book an Expert Video Consultation or escalate via Ask a Mentor for a confirmed treatment plan.`,
    sources: latestAssessment?.sources || matched?.sources || [{ label: `ICAR Crop Advisory (${cropCase.crop})`, url: 'https://icar.org.in' }]
  };
}
