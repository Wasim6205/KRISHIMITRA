import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { AppError } from '../utils/AppError.js';

export const SEEDED_PRODUCTS = [
  {
    name: 'Azoxystrobin 23% SC (Verified Fungicide Reference)',
    manufacturer: 'Syngenta India Ltd.',
    activeIngredient: 'Azoxystrobin 23% SC',
    formulation: 'Suspension Concentrate (SC)',
    approvedCrops: ['Tomato', 'Onion', 'Wheat', 'Rice (Paddy)'],
    approvedTargets: ['Early Blight', 'Purple Blotch', 'Yellow Rust'],
    verifiedUsage:
      'Refer strictly to the approved CIBRC crop-wise pack leaflet before dilution. Spray during calm morning hours.',
    precautions:
      'Wear nitrile gloves, protective eyewear, and mask. Keep away from water bodies and observe the labelled waiting period before harvest.',
    toxicityLabel: 'Blue (Moderately Toxic)',
    verificationEvidence: 'CIBRC Registered Formulation • Label Verified Demo Catalog',
    sellerName: 'Krishi Kendra Cooperative (Verified Partner)',
    sellerLocation: 'Indore, Madhya Pradesh',
    purchaseLink: 'https://ppqs.gov.in/divisions/cibrc',
    published: true
  },
  {
    name: 'Neem Oil 1500 PPM Azadirachtin (Botanical)',
    manufacturer: 'Coromandel International',
    activeIngredient: 'Azadirachtin 0.15% EC',
    formulation: 'Emulsifiable Concentrate (EC)',
    approvedCrops: ['Tomato', 'Onion', 'Cotton', 'Soybean'],
    approvedTargets: ['Thrips', 'Whitefly', 'Aphids', 'Early Pest Repellent'],
    verifiedUsage:
      'Suitable for early sucking-pest prevention in integrated pest management (IPM). Apply on leaf undersides in late afternoon.',
    precautions:
      'Avoid spraying in peak midday heat to prevent leaf scorch. Follow pack label instructions.',
    toxicityLabel: 'Green (Slightly Toxic)',
    verificationEvidence: 'CIBRC IPM Botanical Reference • Label Verified Demo Catalog',
    sellerName: 'Sahyadri FPO Input Center',
    sellerLocation: 'Nashik, Maharashtra',
    purchaseLink: 'https://ppqs.gov.in/divisions/cibrc',
    published: true
  },
  {
    name: 'Propiconazole 25% EC (Rust Management Reference)',
    manufacturer: 'Bayer CropScience',
    activeIngredient: 'Propiconazole 25% EC',
    formulation: 'Emulsifiable Concentrate (EC)',
    approvedCrops: ['Wheat', 'Rice (Paddy)', 'Groundnut'],
    approvedTargets: ['Yellow Rust', 'Brown Rust', 'Sheath Blight'],
    verifiedUsage:
      'Use only after Agriculture Mentor confirmation of rust infection in wheat or sheath blight in paddy. Check pack leaflet for exact dilution.',
    precautions:
      'Blue triangle caution. Do not eat, drink, or smoke during mixing; store locked away from children and food.',
    toxicityLabel: 'Blue (Moderately Toxic)',
    verificationEvidence: 'CIBRC Registered Formulation • Label Verified Demo Catalog',
    sellerName: 'Punjab Agro Certified Depot',
    sellerLocation: 'Ludhiana, Punjab',
    purchaseLink: 'https://ppqs.gov.in/divisions/cibrc',
    published: true
  },
  {
    name: 'Trichoderma viride 1% WP (Bio-Fungicide)',
    manufacturer: 'IPL Biologicals',
    activeIngredient: 'Trichoderma viride 1.0% WP (Min 2x10^6 CFU/g)',
    formulation: 'Wettable Powder (WP)',
    approvedCrops: ['Chickpea (Chana)', 'Soybean', 'Tomato', 'Wheat'],
    approvedTargets: ['Root Rot', 'Fusarium Wilt', 'Damping Off'],
    verifiedUsage:
      'Used primarily for seed treatment or soil enrichment mixed with well-decomposed FYM before sowing or around root zones.',
    precautions:
      'Green biological label. Do not mix directly with chemical copper or carbendazim fungicides at the same time; store in a cool dry place.',
    toxicityLabel: 'Green (Slightly Toxic)',
    verificationEvidence: 'CIBRC Registered Bio-Pesticide • Label Verified Demo Catalog',
    sellerName: 'MP Agro Seed & Bio Center',
    sellerLocation: 'Sehore, Madhya Pradesh',
    purchaseLink: 'https://ppqs.gov.in/divisions/cibrc',
    published: true
  },
  {
    name: 'Mancozeb 75% WP (Contact Fungicide Reference)',
    manufacturer: 'UPL Limited',
    activeIngredient: 'Mancozeb 75% WP',
    formulation: 'Wettable Powder (WP)',
    approvedCrops: ['Tomato', 'Potato', 'Onion', 'Wheat'],
    approvedTargets: ['Early Blight', 'Late Blight', 'Purple Blotch', 'Leaf Spot'],
    verifiedUsage:
      'Broad-spectrum protective contact fungicide for leaf blight prevention. Check CIBRC crop-specific leaflet before mixing.',
    precautions:
      'Blue triangle caution. Use protective gloves and mask during preparation and spraying; keep out of reach of children and livestock.',
    toxicityLabel: 'Blue (Moderately Toxic)',
    verificationEvidence: 'CIBRC Registered Formulation • Label Verified Demo Catalog',
    sellerName: 'Kisan Vikas Agri Store',
    sellerLocation: 'Pune, Maharashtra',
    purchaseLink: 'https://ppqs.gov.in/divisions/cibrc',
    published: true
  },
  {
    name: 'Yellow Sticky Traps (IPM Insect Monitoring Pack)',
    manufacturer: 'Pest Control India (PCI)',
    activeIngredient: 'Non-toxic UV-resistant adhesive trap',
    formulation: 'Physical IPM Trap (Pack of 20)',
    approvedCrops: ['Soybean', 'Cotton', 'Tomato', 'Onion'],
    approvedTargets: ['Whitefly', 'Aphids', 'Thrips', 'Leaf Miner'],
    verifiedUsage:
      'Install 8–10 traps per acre about 1 foot above crop canopy height to monitor and trap flying whiteflies and aphids early.',
    precautions:
      'Chemical-free physical monitoring tool. Replace traps once surface is covered with insects or dust.',
    toxicityLabel: 'Green (Slightly Toxic)',
    verificationEvidence: 'ICAR IPM Recommended Practice • Verified Demo Catalog',
    sellerName: 'Krishi Kendra Cooperative (Verified Partner)',
    sellerLocation: 'Indore, Madhya Pradesh',
    purchaseLink: 'https://icar.org.in',
    published: true
  }
];

export async function ensureSeededProducts() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(SEEDED_PRODUCTS);
  }
}

export async function listVerifiedProducts({ crop, target, search }) {
  await ensureSeededProducts();

  const filter = { published: true };
  const rx = (v) => new RegExp(v.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

  if (crop && crop !== 'All') {
    filter.approvedCrops = rx(crop);
  }
  if (target && target !== 'All') {
    filter.approvedTargets = rx(target);
  }
  if (search && search.trim()) {
    const s = rx(search);
    filter.$or = [
      { name: s },
      { activeIngredient: s },
      { approvedCrops: s },
      { approvedTargets: s }
    ];
  }

  const products = await Product.find(filter).sort({ name: 1 }).limit(50);
  return products.map((p) => p.toSafeDTO());
}

export async function getProductById(productId) {
  await ensureSeededProducts();
  if (!mongoose.isValidObjectId(productId)) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
  }
  const product = await Product.findOne({ _id: productId, published: true });
  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
  }
  return product.toSafeDTO();
}
