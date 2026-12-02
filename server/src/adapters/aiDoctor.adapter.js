import env from '../config/env.js';

const CROP_KNOWLEDGE_SIGNALS = [
  {
    match: /(yellow|rust|stripe|orange|powder)/i,
    crops: ['wheat'],
    symptoms: ['Yellow-orange powdery streaks or spots reported on leaf blades'],
    possibleCauses: [
      'Possible Yellow Rust / Stripe Rust (fungal)',
      'Nitrogen or micronutrient imbalance (rule out via field pattern)'
    ],
    immediateActions: [
      'Inspect 5 separate spots across your plot to check how fast stripes are spreading.',
      'Hold extra urea top-dressing until a mentor confirms the cause.'
    ],
    prevention: ['Prefer rust-tolerant varieties in next Rabi sowing', 'Avoid excess irrigation'],
    relevantOptions: ['Ask an Agriculture Mentor or browse verified Wheat fungicide labels in Crop Store'],
    sources: [{ label: 'ICAR-IIWBR Wheat Protection Advisory', url: 'https://iiwbr.icar.gov.in' }]
  },
  {
    match: /(blight|spot|ring|dark|brown|curl|wilt|mosaic|whitefly)/i,
    crops: ['tomato', 'potato', 'onion', 'rice', 'paddy', 'cotton', 'soybean'],
    symptoms: ['Leaf spotting, yellowing mosaic, curling, or dark concentric lesions described'],
    possibleCauses: [
      'Possible Early Blight / Leaf Spot (fungal) or sucking-pest vector stress (whitefly/thrips)',
      'Moisture stress or viral mosaic transmission'
    ],
    immediateActions: [
      'Remove heavily spotted older lower leaves away from the field.',
      'Install yellow sticky traps if whiteflies are visible and irrigate in early morning.'
    ],
    prevention: ['Maintain plant spacing for airflow', 'Follow 2–3 year crop rotation'],
    relevantOptions: ['Verify crop/target match in Crop Protection Store before purchasing any spray'],
    sources: [{ label: 'ICAR Vegetable & Field Crop IPM Guide', url: 'https://icar.org.in' }]
  }
];

function buildFallbackAssessment({ crop, location, description, hasImages }) {
  const highRisk = /(wilt|dying|entire field|rotting|spreading fast|50%|70%|80%|sudden)/i.test(
    description
  );
  const veryShort = description.trim().length < 25 && !hasImages;

  const matched =
    CROP_KNOWLEDGE_SIGNALS.find(
      (sig) =>
        sig.match.test(description) ||
        sig.crops.some((c) => crop.toLowerCase().includes(c))
    ) || null;

  const safetyStatus = highRisk
    ? 'escalate_to_mentor'
    : veryShort || !hasImages
      ? 'needs_more_info'
      : 'preliminary';

  const uncertaintyNote = highRisk
    ? 'High-risk or rapid-spread symptoms detected. This preliminary guidance is NOT a confirmed diagnosis — please escalate to a qualified Agriculture Mentor right away.'
    : !hasImages
      ? 'Preliminary check based on text description only (no crop photo attached). Uploading a clear daylight leaf photo or consulting a Mentor improves accuracy.'
      : 'This is a preliminary educational triage, not a 100% confirmed diagnosis. Do not apply chemical dosages without checking the product label and consulting an expert.';

  return {
    provider: 'krishimitra-rule-triage',
    modelVersion: 'v1.0-safe-fallback',
    symptoms: matched
      ? matched.symptoms
      : [`Reported issue on ${crop}${location?.district ? ` (${location.district})` : ''}: "${description.slice(0, 120)}"`],
    possibleCauses: matched
      ? matched.possibleCauses
      : [
          'Fungal/bacterial leaf infection, sucking pest injury, or nutrient/water stress (insufficient visual detail to narrow further)'
        ],
    immediateActions: matched
      ? matched.immediateActions
      : [
          'Take a clear close-up daylight photo showing both upper and lower leaf surfaces.',
          'Check nearby plants to note whether the issue is isolated or spreading.'
        ],
    prevention: matched
      ? matched.prevention
      : ['Keep field drainage clear and avoid over-irrigation', 'Inspect young leaves weekly'],
    relevantOptions: matched
      ? matched.relevantOptions
      : ['Browse verified Crop Protection Store entries after confirming the target pest/disease with a Mentor'],
    precautions: [
      'Do not mix unverified chemicals or exceed approved label instructions.',
      'Wear gloves and mask when handling any crop-protection product.',
      'Escalate uncertain or spreading cases to an Agriculture Mentor.'
    ],
    sources: matched
      ? matched.sources
      : [{ label: 'ICAR National Crop Advisory Framework', url: 'https://icar.org.in' }],
    safetyStatus,
    uncertaintyNote
  };
}

function canUseGemini() {
  return process.env.NODE_ENV !== 'test' && Boolean(env.geminiApiKey);
}

async function callGeminiAPI(parts) {
  const model = env.geminiModel || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.25,
        maxOutputTokens: 1200
      }
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini API ${res.status}: ${text.slice(0, 200)}`);
  }

  const json = await res.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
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
      const prompt = `You are KrishiMitra AI Crop Doctor helping an Indian farmer in simple, respectful language.
Crop: ${crop}
Location: ${location?.district || 'Unknown'}, ${location?.state || 'India'}
Farmer Description: ${description}

CRITICAL SAFETY RULES:
- Never guarantee 100% diagnosis accuracy.
- Never invent or prescribe unsupported chemical pesticide dosages (ml/gram). Prefer safe field hygiene, organic IPM checks, and consulting an Agriculture Mentor for chemical dosing.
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

      const { model, rawText } = await callGeminiAPI(parts);
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          provider: 'google-gemini',
          modelVersion: model,
          symptoms: Array.isArray(parsed.symptoms) && parsed.symptoms.length ? parsed.symptoms : ['Observed leaf/plant symptoms from description'],
          possibleCauses: Array.isArray(parsed.possibleCauses) && parsed.possibleCauses.length ? parsed.possibleCauses : ['Requires closer field inspection'],
          immediateActions: Array.isArray(parsed.immediateActions) && parsed.immediateActions.length ? parsed.immediateActions : ['Consult an Agriculture Mentor with clear daylight photos'],
          prevention: Array.isArray(parsed.prevention) ? parsed.prevention : [],
          relevantOptions: Array.isArray(parsed.relevantOptions) ? parsed.relevantOptions : [],
          precautions: Array.isArray(parsed.precautions) && parsed.precautions.length ? parsed.precautions : ['Do not apply chemical sprays without checking the label and consulting a mentor.'],
          sources: Array.isArray(parsed.sources) && parsed.sources.length ? parsed.sources : [{ label: 'ICAR Crop Advisory', url: 'https://icar.org.in' }],
          safetyStatus: ['preliminary', 'needs_more_info', 'escalate_to_mentor'].includes(parsed.safetyStatus)
            ? parsed.safetyStatus
            : 'preliminary',
          uncertaintyNote:
            parsed.uncertaintyNote ||
            'Preliminary AI guidance only — confirm with an Agriculture Mentor before chemical treatment.'
        };
      }
    } catch (err) {
      console.warn('[AiDoctorAdapter] Gemini call failed, using safe fallback:', err.message);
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
      const prompt = `You are KrishiMitra AI Crop Doctor answering a farmer's follow-up question in simple English/Hindi-friendly wording.
Crop: ${cropCase.crop}
Case summary: ${cropCase.description}
Latest assessment status: ${latestAssessment?.safetyStatus || 'preliminary'}
Farmer follow-up: ${userQuestion}

Rules: Be concise (2-4 sentences). Never guarantee diagnosis accuracy and never invent pesticide dosages. Recommend escalating to an Agriculture Mentor if risk or uncertainty is high.`;
      const { rawText } = await callGeminiAPI([{ text: prompt }]);
      if (rawText.trim()) {
        return {
          text: rawText.trim(),
          sources: latestAssessment?.sources || [{ label: 'ICAR IPM Guidelines', url: 'https://icar.org.in' }]
        };
      }
    } catch (err) {
      console.warn('[AiDoctorAdapter] Gemini follow-up failed, using fallback:', err.message);
    }
  }

  const highRisk = /(spread|worse|wilting|dying|emergency)/i.test(userQuestion);
  if (highRisk) {
    return {
      text: `Because symptoms on your ${cropCase.crop} appear to be worsening, please escalate directly to an Agriculture Mentor via "Ask a Mentor" with a fresh daylight photo. Meanwhile, isolate severely affected leaves and avoid evening overhead watering.`,
      sources: latestAssessment?.sources || [{ label: 'ICAR IPM Guidelines', url: 'https://icar.org.in' }]
    };
  }

  return {
    text: `Thank you for the update on your ${cropCase.crop} case. Based on the preliminary notes (${latestAssessment?.safetyStatus === 'needs_more_info' ? 'still missing clear photo/detail' : 'preliminary review'}), check both leaf undersides and soil moisture 4–6 inches deep. If spots continue expanding over 48 hours, submit a Mentor question or book an Expert Video Call for a confirmed action plan.`,
    sources: latestAssessment?.sources || [{ label: 'ICAR Crop Care Reference', url: 'https://icar.org.in' }]
  };
}
