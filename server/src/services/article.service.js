import KnowledgeArticle from '../models/KnowledgeArticle.js';
import { AppError } from '../utils/AppError.js';

export const SEEDED_ARTICLES = [
  {
    title: 'Yellow Rust in Wheat: Early Field Checks & Safe Prevention',
    hiTitle: 'गेहूँ में पीला रतुआ: शुरुआती पहचान और सुरक्षित रोकथाम',
    slug: 'wheat-yellow-rust-early-prevention',
    summary: 'Spot yellow powdery stripes early on wheat leaves, avoid excess urea, and escalate spreading patches to your Agriculture Mentor.',
    hiSummary: 'गेहूँ की पत्तियों पर पीली धारियों को समय पर पहचानें, अधिक यूरिया से बचें और फैलने पर मेंटर से सलाह लें।',
    body: 'Yellow rust (stripe rust) appears as bright yellow-orange pustules arranged in narrow stripes along wheat leaves during cool, humid mornings.\n\nImmediate field checks:\n1. Walk diagonally across 5 spots in your field and check upper and middle leaves.\n2. Avoid over-applying nitrogen fertilizer when rust spots appear, as lush growth increases susceptibility.\n3. Prefer rust-tolerant varieties in future Rabi sowings.\n\nSafety note: Never spray unverified mixtures. Share clear leaf photos with a qualified Agriculture Mentor before applying any fungicide.',
    hiBody: 'पीला रतुआ ठंडी और नम सुबह के समय गेहूँ की पत्तियों पर पीली-नारंगी धारियों के रूप में दिखता है।\n\nतुरंत करने योग्य जाँच:\n1. खेत के 5 अलग-अलग हिस्सों में जाकर पत्तियों की जाँच करें।\n2. लक्षण दिखने पर अतिरिक्त यूरिया का छिड़काव न करें।\n3. किसी भी दवा का छिड़काव करने से पहले अपने कृषि विशेषज्ञ (मेंटर) को फोटो दिखाकर सही सलाह लें।',
    crop: 'Wheat',
    category: 'Pest Prevention',
    region: 'North & Central India',
    language: 'bilingual',
    sources: [
      { label: 'ICAR-IIWBR Wheat Crop Protection Advisory', url: 'https://iiwbr.icar.gov.in' }
    ],
    reviewStatus: 'published',
    reviewer: 'Dr. Ananya Deshmukh (Agronomy Review)'
  },
  {
    title: 'Drip Irrigation Scheduling for Tomato & Vegetable Crops',
    hiTitle: 'टमाटर और सब्जियों में ड्रिप सिंचाई का सही समय',
    slug: 'drip-irrigation-scheduling-vegetables',
    summary: 'Save 35–45% water and reduce root-zone fungal stress by matching drip duration to crop growth stage.',
    hiSummary: 'फसल की अवस्था के अनुसार ड्रिप चलाकर 35-45% पानी बचाएं और जड़ सड़न से बचाव करें।',
    body: 'Over-irrigation in vegetable crops increases collar rot and early blight pressure while leaching nutrients below the root zone.\n\nPractical schedule:\n1. Transplanting stage: short morning pulses (20–30 minutes) to establish roots without waterlogging.\n2. Flowering & fruiting: steady moisture; irrigate in early morning so foliage stays dry before nightfall.\n3. Flush laterals once every 15 days to prevent emitter clogging.\n\nAlways inspect soil moisture 6 inches deep by hand before starting an extra cycle.',
    hiBody: 'सब्जियों में अधिक सिंचाई से जड़ गलन और पत्ती धब्बा रोग बढ़ते हैं।\n\nमुख्य बातें:\n1. रोपाई के समय सुबह 20-30 मिनट हल्की सिंचाई करें।\n2. फूल व फल बनते समय सुबह सिंचाई करें ताकि शाम तक पत्तियाँ सूखी रहें।\n3. हर 15 दिन में ड्रिप लाइन साफ करें।',
    crop: 'Tomato',
    category: 'Water Management',
    region: 'All India',
    language: 'bilingual',
    sources: [
      { label: 'ICAR Precision Farming & Micro-Irrigation Guide', url: 'https://icar.org.in' }
    ],
    reviewStatus: 'published',
    reviewer: 'KrishiMitra Agronomy Panel'
  },
  {
    title: 'Soil Fertility & Organic Carbon Building Between Seasons',
    hiTitle: 'दो फसलों के बीच मिट्टी की उर्वरता और जैविक कार्बन बढ़ाना',
    slug: 'soil-fertility-organic-carbon-basics',
    summary: 'Improve soil moisture retention and nutrient efficiency with soil testing, well-decomposed compost, and green manuring.',
    hiSummary: 'मिट्टी जाँच, सड़ी गोबर खाद और हरी खाद से मिट्टी की नमी और उपजाऊ शक्ति बढ़ाएं।',
    body: 'Healthy soil organic carbon acts like a sponge for both water and applied fertilizers.\n\nKey practices:\n1. Collect a composite soil sample from 6–8 spots before Kharif/Rabi sowing and review your Soil Health Card.\n2. Apply only fully decomposed FYM or vermicompost; raw dung invites termites and root pathogens.\n3. Grow short-duration green manure crops (Dhaincha or Sunhemp) where moisture allows and incorporate before flowering.',
    hiBody: 'मिट्टी में जैविक कार्बन नमी और पोषक तत्वों को रोक कर रखता है।\n\nप्रमुख उपाय:\n1. बुवाई से पहले मिट्टी परीक्षण (Soil Health Card) जरूर कराएं।\n2. केवल अच्छी तरह सड़ी हुई गोबर खाद या केंचुआ खाद डालें।\n3. संभव हो तो ढैंचा या सनई जैसी हरी खाद उगाकर फूल आने से पहले मिट्टी में मिलाएं।',
    crop: 'All Crops',
    category: 'Soil Fertility',
    region: 'All India',
    language: 'bilingual',
    sources: [
      { label: 'Department of Agriculture Soil Health Card Guidelines', url: 'https://soilhealth.dac.gov.in' }
    ],
    reviewStatus: 'published',
    reviewer: 'KrishiMitra Soil Science Review'
  },
  {
    title: 'Safe Onion Curing & Storage After Harvest',
    hiTitle: 'कटाई के बाद प्याज़ सुखाने और सुरक्षित भंडारण के तरीके',
    slug: 'onion-post-harvest-curing-storage',
    summary: 'Proper neck-trimming and shade curing reduce storage rot and help farmers hold produce safely for better mandi offers.',
    hiSummary: 'सही ढंग से छांव में सुखाने से प्याज़ सड़ने से बचता है और मंडी में बेहतर दाम मिलने में मदद मिलती है।',
    body: 'Rushing freshly harvested onions into closed bags traps moisture and triggers black mold and bacterial soft rot.\n\nBest practices:\n1. Stop irrigation 10–12 days before harvest once 50% tops fall over.\n2. Field-cure in windrows for 3–4 days with leaves covering bulbs from direct scorching sun, then shade-cure for 10 days.\n3. Trim dried tops leaving 2–2.5 cm neck; sort out split or bruised bulbs before bagging.',
    hiBody: 'ताज़ा खोदे गए प्याज़ को तुरंत बंद बोरियों में भरने से सड़न फैलती है।\n\nसही तरीका:\n1. कटाई से 10-12 दिन पहले सिंचाई बंद करें।\n2. 3-4 दिन खेत में और फिर 10 दिन छायादार हवादार जगह पर सुखाएं।\n3. 2 से 2.5 सेमी गर्दन छोड़कर पत्तियाँ काटें और खराब कंद अलग कर लें।',
    crop: 'Onion',
    category: 'Crop Care',
    region: 'Maharashtra & Madhya Pradesh',
    language: 'bilingual',
    sources: [
      { label: 'ICAR-DOGR Directorate of Onion and Garlic Research', url: 'https://dogr.icar.gov.in' }
    ],
    reviewStatus: 'published',
    reviewer: 'Dr. Ananya Deshmukh (Agronomy Review)'
  },
  {
    title: 'Safe Handling & Label Reading for Crop Protection Products',
    hiTitle: 'फसल सुरक्षा दवाओं के सुरक्षित उपयोग और लेबल पढ़ने के नियम',
    slug: 'safe-handling-crop-protection-labels',
    summary: 'Understand toxicity colour triangles, protective gear, pre-harvest intervals, and why unverified sprays waste money.',
    hiSummary: 'दवा के डिब्बे पर रंग त्रिकोण, सुरक्षा उपकरण और कटाई से पहले प्रतीक्षा अवधि को समझें।',
    body: 'Every approved crop-protection label carries vital safety details.\n\nBefore spraying:\n1. Check the colour triangle on the pack (Green = slightly toxic, Blue = moderately toxic, Yellow = highly toxic, Red = extremely toxic).\n2. Confirm the product is approved for both your exact crop and the identified pest/disease.\n3. Wear gloves, mask, and full sleeves; never spray against strong wind.\n4. Respect the waiting period (pre-harvest interval) before harvesting produce for market.',
    hiBody: 'हर प्रमाणित दवा के पैक पर जरूरी सुरक्षा जानकारी लिखी होती है।\n\nध्यान रखने योग्य बातें:\n1. पैक पर बने रंग के त्रिकोण (हरा, नीला, पीला, लाल) से सावधानी स्तर समझें।\n2. सुनिश्चित करें कि उत्पाद आपकी फसल और समस्या के लिए अनुमोदित है।\n3. छिड़काव के समय दस्ताने, मास्क और पूरे कपड़े पहनें व हवा की उल्टी दिशा में छिड़काव न करें।',
    crop: 'All Crops',
    category: 'Sustainability',
    region: 'All India',
    language: 'bilingual',
    sources: [
      { label: 'CIBRC Safe Pesticide Use Guidelines', url: 'https://ppqs.gov.in' }
    ],
    reviewStatus: 'published',
    reviewer: 'KrishiMitra Safety Review'
  },
  {
    title: 'Soybean Yellow Mosaic Virus (YMV): Whitefly Control & Field Hygiene',
    hiTitle: 'सोयाबीन में पीला मोज़ेक वायरस: सफेद मक्खी नियंत्रण व खेत स्वच्छता',
    slug: 'soybean-yellow-mosaic-whitefly-control',
    summary: 'Identify yellow mosaic mottling early, rogue infected plants immediately, avoid excess urea, and trap whitefly vectors safely.',
    hiSummary: 'पत्तियों पर पीले मोज़ेक धब्बों को पहचानें, संक्रमित पौधे हटाएं, यूरिया न डालें और सफेद मक्खी के लिए पीले स्टिकी ट्रैप लगाएं।',
    body: 'Soybean Yellow Mosaic Virus (YMV) is transmitted rapidly by whiteflies (Bemisia tabaci) during warm humid breaks.\n\nPractical field steps:\n1. Carefully uproot early infected plants in a polybag and bury them outside the field to stop spread.\n2. Install 8–10 yellow sticky traps per acre slightly above crop canopy height.\n3. Avoid unnecessary nitrogen/urea top-dressing, which creates tender leaves attractive to whiteflies.\n4. Use Neem Oil (Azadirachtin 1500 PPM) as an early IPM preventive spray during late afternoon.',
    hiBody: 'सोयाबीन में पीला मोज़ेक रोग सफेद मक्खी द्वारा फैलता है।\n\nतुरंत करने योग्य उपाय:\n1. जिन पौधों पर शुरुआती तेज पीलापन दिखे, उन्हें जड़ सहित उखाड़कर खेत से बाहर दबा दें।\n2. प्रति एकड़ 8 से 10 पीले चिपचिपे ट्रैप (Yellow Sticky Traps) लगाएं।\n3. अतिरिक्त यूरिया बिल्कुल न डालें।\n4. शाम के समय नीम तेल 1500 PPM का सुरक्षित छिड़काव करें।',
    crop: 'Soybean',
    category: 'Pest Prevention',
    region: 'Madhya Pradesh & Maharashtra',
    language: 'bilingual',
    sources: [
      { label: 'ICAR-IISR Indore Soybean Advisory', url: 'https://iisrindore.icar.gov.in' }
    ],
    reviewStatus: 'published',
    reviewer: 'Dr. Virendra Sharma (Plant Pathology)'
  },
  {
    title: 'Cotton Whitefly & Pink Bollworm Monitoring with Pheromone Traps',
    hiTitle: 'कपास में सफेद मक्खी और गुलाबी सुंडी की फेरोमोन ट्रैप से निगरानी',
    slug: 'cotton-whitefly-pink-bollworm-ipm',
    summary: 'Use pheromone traps and regular square inspections to prevent silent boll damage in cotton without wasteful early sprays.',
    hiSummary: 'फेरोमोन ट्रैप व नियमित निगरानी से कपास में गुलाबी सुंडी व सफेद मक्खी से होने वाले नुकसान को रोकें।',
    body: 'Early broad-spectrum insecticide sprays kill beneficial predators like ladybird beetles and worsen whitefly flare-ups.\n\nRecommended IPM routine:\n1. Install 2 pheromone traps per acre for pink bollworm monitoring from 45 days after sowing.\n2. Inspect 20 random rosette flowers per acre weekly.\n3. Keep field bunds weed-free and avoid extending cotton crop duration beyond winter.',
    hiBody: 'शुरुआत में तेज रासायनिक छिड़काव मित्र कीटों को नष्ट कर देता है जिससे सफेद मक्खी और बढ़ती है।\n\nसही उपाय:\n1. बुवाई के 45 दिन बाद प्रति एकड़ 2 फेरोमोन ट्रैप लगाएं।\n2. हर सप्ताह 20 फूलों की जाँच करें।\n3. खेत की मेड़ों को खरपतवार मुक्त रखें।',
    crop: 'Cotton',
    category: 'Pest Prevention',
    region: 'Gujarat, Maharashtra & Punjab',
    language: 'bilingual',
    sources: [
      { label: 'ICAR-CICR Central Institute for Cotton Research', url: 'https://cicr.org.in' }
    ],
    reviewStatus: 'published',
    reviewer: 'KrishiMitra IPM Panel'
  },
  {
    title: 'Mustard & Chickpea Winter Frost & Sulphur Management',
    hiTitle: 'सरसों व चने में पाला सुरक्षा और सल्फर प्रबंधन',
    slug: 'mustard-chickpea-winter-frost-sulphur',
    summary: 'Protect Rabi mustard and chickpea from January cold waves using light irrigation timing and balanced sulphur nutrition.',
    hiSummary: 'जनवरी की शीतलहर व पाले से सरसों और चना बचाने के लिए हल्की सिंचाई व सल्फर प्रबंधन अपनाएं।',
    body: 'Oilseed and pulse crops face flower drop and pod injury when night temperatures dip below 4°C.\n\nPractical guidance:\n1. Apply light irrigation ahead of forecasted frost nights to keep soil surface warmer.\n2. Ensure recommended basal sulphur application at sowing for better oil content in mustard.\n3. Avoid late heavy watering in chickpea to minimize wilt risk.',
    hiBody: 'तेलहन व दलहन फसलों में पाला पड़ने से फूल झड़ सकते हैं।\n\nमुख्य बातें:\n1. पाला पड़ने की संभावना हो तो शाम को हल्की सिंचाई करें।\n2. सरसों में तेल की मात्रा बढ़ाने के लिए बुवाई के समय सल्फर का उपयोग करें।\n3. चने में अत्यधिक सिंचाई से बचें ताकि उकठा रोग न फैले।',
    crop: 'Mustard',
    category: 'Seasonal Practices',
    region: 'Rajasthan, MP & UP',
    language: 'bilingual',
    sources: [
      { label: 'ICAR-DRMR Directorate of Rapeseed-Mustard Research', url: 'https://drmr.res.in' }
    ],
    reviewStatus: 'published',
    reviewer: 'KrishiMitra Agronomy Panel'
  }
];

export async function ensureSeededArticles() {
  const count = await KnowledgeArticle.countDocuments();
  if (count === 0) {
    await KnowledgeArticle.insertMany(SEEDED_ARTICLES);
  }
}

export async function listPublishedArticles({ search, category, crop, region, page = 1, limit = 20 }) {
  await ensureSeededArticles();

  const filter = { reviewStatus: 'published' };
  if (category && category !== 'All') filter.category = category;
  if (crop && crop !== 'All') filter.crop = new RegExp(`^${crop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  if (region && region !== 'All') filter.region = new RegExp(region.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (search && search.trim()) {
    const safeRegex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: safeRegex },
      { hiTitle: safeRegex },
      { summary: safeRegex },
      { crop: safeRegex },
      { category: safeRegex }
    ];
  }

  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 50);
  const safePage = Math.max(Number(page) || 1, 1);

  const [articles, total] = await Promise.all([
    KnowledgeArticle.find(filter)
      .sort({ publishedAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    KnowledgeArticle.countDocuments(filter)
  ]);

  return {
    articles: articles.map((a) => a.toSafeDTO()),
    meta: { page: safePage, limit: safeLimit, total }
  };
}

export async function getPublishedArticleBySlug(slug) {
  await ensureSeededArticles();
  const article = await KnowledgeArticle.findOne({ slug: slug.toLowerCase(), reviewStatus: 'published' });
  if (!article) {
    throw new AppError(404, 'ARTICLE_NOT_FOUND', 'Article not found or not yet published.');
  }
  return article.toSafeDTO();
}
