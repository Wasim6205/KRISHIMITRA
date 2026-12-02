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
