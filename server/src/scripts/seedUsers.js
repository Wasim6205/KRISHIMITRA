import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import env from '../config/env.js';
import AiAssessment from '../models/AiAssessment.js';
import Bid from '../models/Bid.js';
import CaseMessage from '../models/CaseMessage.js';
import Consultation from '../models/Consultation.js';
import CropCase from '../models/CropCase.js';
import CropLot from '../models/CropLot.js';
import FarmerProfile from '../models/FarmerProfile.js';
import FarmerQuestion from '../models/FarmerQuestion.js';
import KnowledgeArticle from '../models/KnowledgeArticle.js';
import MandiPriceRecord from '../models/MandiPriceRecord.js';
import MentorProfile from '../models/MentorProfile.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { SEEDED_ARTICLES } from '../services/article.service.js';
import { SEEDED_MANDI_RECORDS } from '../services/mandi.service.js';
import { SEEDED_PRODUCTS } from '../services/product.service.js';

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'KrishiDemo@2026';

const DEMO_USERS = [
  {
    name: 'Ramesh Verma',
    identifier: '9876543210',
    identifierType: 'phone',
    role: 'farmer',
    accountStatus: 'active',
    preferredLanguage: 'hi'
  },
  {
    name: 'Suresh Patidar',
    identifier: '9826112233',
    identifierType: 'phone',
    role: 'farmer',
    accountStatus: 'active',
    preferredLanguage: 'hi'
  },
  {
    name: 'Dr. Ananya Deshmukh',
    identifier: 'mentor@krishimitra.demo',
    identifierType: 'email',
    role: 'mentor',
    accountStatus: 'active',
    preferredLanguage: 'en'
  },
  {
    name: 'Dr. Virendra Sharma',
    identifier: 'virendra.mentor@krishimitra.demo',
    identifierType: 'email',
    role: 'mentor',
    accountStatus: 'active',
    preferredLanguage: 'hi'
  },
  {
    name: 'Platform Admin',
    identifier: 'admin@krishimitra.demo',
    identifierType: 'email',
    role: 'admin',
    accountStatus: 'active',
    preferredLanguage: 'en'
  },
  {
    name: 'Mahesh Agro Traders',
    identifier: 'buyer@krishimitra.demo',
    identifierType: 'email',
    role: 'buyer',
    accountStatus: 'active',
    preferredLanguage: 'en'
  },
  {
    name: 'Malwa Grain & Oil Mills',
    identifier: 'malwa@buyer.demo',
    identifierType: 'email',
    role: 'buyer',
    accountStatus: 'active',
    preferredLanguage: 'hi'
  }
];

function upcomingSlots() {
  const base = Date.now();
  const hr = 60 * 60 * 1000;
  return [
    { slotId: 'slot-today-1', startTime: new Date(base + 2 * hr), endTime: new Date(base + 2.5 * hr), isBooked: false },
    { slotId: 'slot-today-2', startTime: new Date(base + 4 * hr), endTime: new Date(base + 4.5 * hr), isBooked: false },
    { slotId: 'slot-tomorrow-1', startTime: new Date(base + 24 * hr), endTime: new Date(base + 24.5 * hr), isBooked: false },
    { slotId: 'slot-tomorrow-2', startTime: new Date(base + 26 * hr), endTime: new Date(base + 26.5 * hr), isBooked: false }
  ];
}

async function runSeed() {
  if (env.nodeEnv === 'production' && !env.enableDevSeed) {
    throw new Error('Refusing to run dev seed in production without ENABLE_DEV_SEED=true.');
  }

  await connectDB(env.mongodbUri);
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // 1. Users
  const usersByIdentifier = {};
  for (const entry of DEMO_USERS) {
    const doc = await User.findOneAndUpdate(
      { identifier: entry.identifier },
      { $setOnInsert: { ...entry, passwordHash } },
      { upsert: true, new: true }
    );
    usersByIdentifier[entry.identifier] = doc;
  }

  const ramesh = usersByIdentifier['9876543210'];
  const suresh = usersByIdentifier['9826112233'];
  const mentorAnanya = usersByIdentifier['mentor@krishimitra.demo'];
  const mentorVirendra = usersByIdentifier['virendra.mentor@krishimitra.demo'];
  const buyerMahesh = usersByIdentifier['buyer@krishimitra.demo'];
  const buyerMalwa = usersByIdentifier['malwa@buyer.demo'];

  // 2. Farmer Profiles
  await FarmerProfile.findOneAndUpdate(
    { userId: ramesh._id },
    {
      $setOnInsert: {
        userId: ramesh._id,
        state: 'Madhya Pradesh',
        district: 'Sehore',
        villageOrBlock: 'Barkheda Kalan, Ashta',
        preferredLanguage: 'hi',
        crops: ['Wheat', 'Soybean', 'Onion', 'Chickpea (Chana)'],
        farmSizeAcres: 5.5,
        irrigationType: 'borewell'
      }
    },
    { upsert: true, new: true }
  );

  await FarmerProfile.findOneAndUpdate(
    { userId: suresh._id },
    {
      $setOnInsert: {
        userId: suresh._id,
        state: 'Madhya Pradesh',
        district: 'Indore',
        villageOrBlock: 'Sanwer',
        preferredLanguage: 'hi',
        crops: ['Onion', 'Tomato', 'Soybean'],
        farmSizeAcres: 8.0,
        irrigationType: 'drip'
      }
    },
    { upsert: true, new: true }
  );

  // 3. Verified Expert Mentor Profiles
  await MentorProfile.findOneAndUpdate(
    { userId: mentorAnanya._id },
    {
      $setOnInsert: {
        userId: mentorAnanya._id,
        mentorName: mentorAnanya.name,
        verifiedForConsultation: true,
        qualifications: 'M.Sc. Agronomy • ICAR-KVK Sehore Advisory Panel (12+ yrs)',
        expertiseCrops: ['Wheat', 'Soybean', 'Onion', 'Chickpea (Chana)'],
        languages: ['en', 'hi'],
        feeAmount: 149,
        currency: 'INR',
        cancellationPolicy: 'Free cancellation up to 2 hours before slot start. Automatic slot release if payment fails.',
        availableSlots: upcomingSlots()
      }
    },
    { upsert: true, new: true }
  );

  await MentorProfile.findOneAndUpdate(
    { userId: mentorVirendra._id },
    {
      $setOnInsert: {
        userId: mentorVirendra._id,
        mentorName: mentorVirendra.name,
        verifiedForConsultation: true,
        qualifications: 'Ph.D. Plant Pathology • ICAR-IISR Indore (16+ yrs)',
        expertiseCrops: ['Soybean', 'Tomato', 'Cotton', 'Wheat'],
        languages: ['hi', 'en'],
        feeAmount: 199,
        currency: 'INR',
        cancellationPolicy: 'Free cancellation up to 2 hours before slot start.',
        availableSlots: upcomingSlots()
      }
    },
    { upsert: true, new: true }
  );

  // 4. Knowledge Articles, Sample Mandi Records, Verified Products (idempotent upsert)
  const artIndexes = await KnowledgeArticle.collection.indexes().catch(() => []);
  for (const idx of artIndexes) {
    if (idx.key && Object.values(idx.key).includes('text') && idx.language_override !== 'searchLanguage') {
      await KnowledgeArticle.collection.dropIndex(idx.name);
    }
  }
  await KnowledgeArticle.syncIndexes();
  for (const art of SEEDED_ARTICLES) {
    await KnowledgeArticle.findOneAndUpdate(
      { slug: art.slug },
      { $setOnInsert: art },
      { upsert: true }
    );
  }

  for (const mandi of SEEDED_MANDI_RECORDS) {
    await MandiPriceRecord.findOneAndUpdate(
      { sourceRecordId: mandi.sourceRecordId },
      { $setOnInsert: mandi },
      { upsert: true }
    );
  }

  const prodIndexes = await Product.collection.indexes().catch(() => []);
  for (const idx of prodIndexes) {
    if (idx.key && idx.key.approvedCrops && idx.key.approvedTargets) {
      await Product.collection.dropIndex(idx.name);
    }
  }
  await Product.syncIndexes();
  for (const prod of SEEDED_PRODUCTS) {
    await Product.findOneAndUpdate(
      { name: prod.name },
      { $setOnInsert: prod },
      { upsert: true }
    );
  }

  // 5. Farmer Questions (all 4 workflow statuses)
  const existingQCount = await FarmerQuestion.countDocuments({ farmerId: ramesh._id });
  let reviewQuestion = null;
  if (existingQCount === 0) {
    const q1 = await FarmerQuestion.create({
      farmerId: ramesh._id,
      farmerName: ramesh.name,
      assignedMentorId: mentorAnanya._id,
      assignedMentorName: mentorAnanya.name,
      crop: 'Soybean',
      district: 'Sehore',
      title: 'Yellow mosaic mottling on soybean leaves — should I apply urea?',
      description:
        'Upper young leaves in 2 acres of JS 20-34 soybean are showing yellow-green patches and slight curling after 3 sunny days.',
      status: 'Answered',
      responses: [
        {
          authorId: mentorAnanya._id,
          authorName: mentorAnanya.name,
          authorRole: 'mentor',
          kind: 'mentor_reply',
          text: 'Do NOT apply urea right now — extra nitrogen attracts whiteflies which spread Yellow Mosaic Virus faster. Carefully uproot heavily infected plants in a bag and install 8-10 yellow sticky traps per acre.'
        }
      ]
    });

    reviewQuestion = await FarmerQuestion.create({
      farmerId: ramesh._id,
      farmerName: ramesh.name,
      assignedMentorId: mentorAnanya._id,
      assignedMentorName: mentorAnanya.name,
      crop: 'Wheat',
      district: 'Sehore',
      title: 'Orange-yellow stripes appearing on Lokwan wheat upper leaves',
      description:
        'After cool morning dew this week, 10% of the field near the bund shows dusty yellow lines on leaf blades. Need urgent confirmation before irrigating.',
      status: 'Under Review'
    });

    await FarmerQuestion.create({
      farmerId: ramesh._id,
      farmerName: ramesh.name,
      assignedMentorId: mentorAnanya._id,
      assignedMentorName: mentorAnanya.name,
      crop: 'Chickpea (Chana)',
      district: 'Sehore',
      title: 'Blackening near chana roots and sudden afternoon wilting',
      description:
        'A few patches of Desi Chana are drooping in the afternoon and roots look dark near soil line.',
      status: 'More Information Required',
      responses: [
        {
          authorId: mentorAnanya._id,
          authorName: mentorAnanya.name,
          authorRole: 'mentor',
          kind: 'mentor_reply',
          text: 'Please upload a clear daylight photo of a split root/stem cross-section and confirm how many days ago you irrigated.'
        }
      ]
    });

    await FarmerQuestion.create({
      farmerId: suresh._id,
      farmerName: suresh.name,
      crop: 'Onion',
      district: 'Indore',
      title: 'Silvery streaks and curled leaf tips in Red Nashik onion',
      description:
        'Seeing silvery white patches on onion leaves during dry weather over the past 4 days.',
      status: 'Pending'
    });

    // Seed 1 confirmed Video Consultation linked to reviewQuestion
    const existingConsCount = await Consultation.countDocuments({ farmerId: ramesh._id });
    if (existingConsCount === 0 && reviewQuestion) {
      const slotStart = new Date(Date.now() + 90 * 60 * 1000);
      await Consultation.create({
        questionId: reviewQuestion._id,
        farmerId: ramesh._id,
        farmerName: ramesh.name,
        mentorId: mentorAnanya._id,
        mentorName: mentorAnanya.name,
        slotId: 'slot-demo-confirmed',
        slotStart,
        slotEnd: new Date(slotStart.getTime() + 30 * 60 * 1000),
        feeAmount: 149,
        currency: 'INR',
        sharedContextConsent: {
          includeQuestion: true,
          includePhotos: true,
          includePriorResponses: true,
          consentedAt: new Date()
        },
        paymentRef: 'DEMO-CONFIRMED-CALL',
        paymentIdempotencyKey: 'seed-demo-consultation-1',
        paymentStatus: 'paid',
        bookingStatus: 'confirmed',
        reservationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      });
    }
    void q1;
  }

  // 6. AI Crop Doctor Cases
  const existingCases = await CropCase.countDocuments({ farmerId: ramesh._id });
  if (existingCases === 0) {
    const case1 = await CropCase.create({
      farmerId: ramesh._id,
      crop: 'Soybean',
      location: { state: 'Madhya Pradesh', district: 'Sehore' },
      description: 'Yellow mosaic spots and whiteflies spotted on JS 20-34 leaves after 2 days of humid weather.',
      status: 'assessed'
    });

    const a1 = await AiAssessment.create({
      caseId: case1._id,
      provider: 'krishimitra-rule-triage',
      modelVersion: 'v1.0-safe-fallback',
      symptoms: ['Yellow-green mosaic patches and curling reported on soybean leaves'],
      possibleCauses: [
        'Possible Soybean Yellow Mosaic Virus (YMV) transmitted by whiteflies',
        'Early sucking-pest stress (rule out nutrient chlorosis on older leaves)'
      ],
      immediateActions: [
        'Rogue and bury 3–4 heavily yellowed plants outside the plot to slow vector spread.',
        'Install 8–10 yellow sticky traps per acre 1 foot above canopy height.'
      ],
      prevention: ['Prefer YMV-tolerant varieties next Kharif', 'Avoid excess urea top-dressing'],
      relevantOptions: ['Yellow Sticky Traps (IPM) and Neem Oil 1500 PPM in Crop Protection Store'],
      precautions: [
        'Do not spray unverified chemical mixtures without consulting an Agriculture Mentor.',
        'Spray botanicals only after 4 PM to protect pollinators.'
      ],
      sources: [{ label: 'ICAR-IISR Indore Soybean Advisory', url: 'https://iisrindore.icar.gov.in' }],
      safetyStatus: 'preliminary',
      uncertaintyNote:
        'Preliminary educational triage only — confirm with an Agriculture Mentor before any chemical treatment.'
    });

    await CaseMessage.create([
      {
        caseId: case1._id,
        authorType: 'assistant',
        text: a1.uncertaintyNote,
        assessmentId: a1._id,
        sources: a1.sources
      },
      {
        caseId: case1._id,
        authorType: 'farmer',
        text: 'Can I apply extra urea right now to make leaves green again?'
      },
      {
        caseId: case1._id,
        authorType: 'assistant',
        text: 'Avoid adding extra urea right now — tender lush leaves attract more whiteflies. Stick to yellow sticky traps and field sanitation, and consult an Agriculture Mentor if more plants show yellowing.',
        sources: a1.sources
      }
    ]);
  }

  // 7. Crop Bidding Lots & Competing Bids
  const existingLots = await CropLot.countDocuments({ farmerId: ramesh._id });
  if (existingLots === 0) {
    const soyLot = await CropLot.create({
      farmerId: ramesh._id,
      farmerName: ramesh.name,
      crop: 'Soybean',
      variety: 'Yellow JS 20-34',
      quantity: 50,
      unit: 'Quintal',
      state: 'Madhya Pradesh',
      district: 'Sehore',
      qualityDescription: 'Machine-cleaned Grade-A dry grain, moisture 9.5%, packed in 50 kg bags.',
      closingAt: new Date(Date.now() + 36 * 60 * 60 * 1000),
      status: 'open'
    });

    await Bid.create([
      {
        lotId: soyLot._id,
        buyerId: buyerMahesh._id,
        buyerName: buyerMahesh.name,
        pricePerUnit: 4620,
        totalAmount: 231000,
        terms: 'Same-day UPI/RTGS after farm-gate weighing; buyer covers loading & transport.',
        status: 'active'
      },
      {
        lotId: soyLot._id,
        buyerId: buyerMalwa._id,
        buyerName: buyerMalwa.name,
        pricePerUnit: 4690,
        totalAmount: 234500,
        terms: 'Payment within 3 days after quality check; farmer delivers to Indore mill gate.',
        status: 'active'
      }
    ]);

    const wheatLot = await CropLot.create({
      farmerId: ramesh._id,
      farmerName: ramesh.name,
      crop: 'Wheat',
      variety: 'Lokwan',
      quantity: 35,
      unit: 'Quintal',
      state: 'Madhya Pradesh',
      district: 'Sehore',
      qualityDescription: 'Bold golden grain, sun-dried and sieved, stored in dry warehouse.',
      closingAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
      status: 'open'
    });

    await Bid.create({
      lotId: wheatLot._id,
      buyerId: buyerMalwa._id,
      buyerName: buyerMalwa.name,
      pricePerUnit: 2560,
      totalAmount: 89600,
      terms: 'NEFT within 24 hours; pickup from Ashta highway point.',
      status: 'active'
    });

    await CropLot.create({
      farmerId: suresh._id,
      farmerName: suresh.name,
      crop: 'Onion',
      variety: 'Red Nashik',
      quantity: 80,
      unit: 'Quintal',
      state: 'Madhya Pradesh',
      district: 'Indore',
      qualityDescription: 'Properly shade-cured medium-large bulbs, zero sprouting.',
      closingAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
      status: 'open'
    });
  }

  console.log('Seeded full realistic KrishiMitra presentation dataset into MongoDB Atlas safely.');
  await disconnectDB();
}

runSeed().catch(async (err) => {
  console.error('Seed error:', err.message);
  await disconnectDB();
  process.exit(1);
});
