import {
  BookOpen,
  Gavel,
  MapPin,
  MessageSquareHeart,
  ShoppingBag,
  Stethoscope,
  TrendingUp,
  Video
} from 'lucide-react';

/**
 * Services catalog with explicit availability status.
 * Only services with `available: true` have live routes;
 * upcoming items never masquerade as active buttons.
 */
export const SERVICES_CATALOG = [
  {
    id: 'profile',
    enTitle: 'Crop & District Profile',
    hiTitle: 'फसल और ज़िला प्रोफ़ाइल',
    enDesc: 'Choose your district and crops for tailored guidance.',
    hiDesc: 'सही सलाह और भाव के लिए अपना ज़िला और फसल चुनें।',
    icon: MapPin,
    path: '/profile',
    available: true,
    roles: ['farmer']
  },
  {
    id: 'mandi',
    enTitle: 'Mandi Bhav',
    hiTitle: 'मंडी भाव',
    enDesc: 'Market prices by crop, variety, market, and date.',
    hiDesc: 'फसल, किस्म और मंडी के अनुसार ताज़ा व नमूना भाव।',
    icon: TrendingUp,
    available: false,
    roles: ['farmer', 'mentor', 'admin']
  },
  {
    id: 'questions',
    enTitle: 'Ask a Mentor',
    hiTitle: 'मेंटर से सवाल पूछें',
    enDesc: 'Submit crop photos & questions for mentor advice.',
    hiDesc: 'फसल की फोटो भेजें और कृषि विशेषज्ञ से सलाह पाएं।',
    icon: MessageSquareHeart,
    available: false,
    roles: ['farmer', 'mentor', 'admin']
  },
  {
    id: 'knowledge',
    enTitle: 'Farming Knowledge',
    hiTitle: 'खेती जानकारी',
    enDesc: 'Reviewed articles on soil, water, and crop care.',
    hiDesc: 'मिट्टी, सिंचाई और फसल देखभाल के भरोसेमंद लेख।',
    icon: BookOpen,
    available: false,
    roles: ['farmer', 'mentor', 'admin']
  },
  {
    id: 'doctor',
    enTitle: 'AI Crop Doctor',
    hiTitle: 'AI फसल डॉक्टर',
    enDesc: 'Upload a leaf photo for preliminary symptom checks.',
    hiDesc: 'पत्ती की फोटो से शुरुआती लक्षण और सावधानियाँ जानें।',
    icon: Stethoscope,
    available: false,
    roles: ['farmer']
  },
  {
    id: 'bidding',
    enTitle: 'Sell Crop (Bidding)',
    hiTitle: 'फसल बोली (बेचें)',
    enDesc: 'List your crop lot and compare private buyer offers.',
    hiDesc: 'अपनी फसल लॉट डालें और खरीदारों की बोली तुलना करें।',
    icon: Gavel,
    available: false,
    roles: ['farmer', 'buyer']
  },
  {
    id: 'video',
    enTitle: 'Expert Video Call',
    hiTitle: 'विशेषज्ञ वीडियो कॉल',
    enDesc: 'Book a private video consultation from a question.',
    hiDesc: 'अनसुलझे सवाल पर विशेषज्ञ से वीडियो परामर्श बुक करें।',
    icon: Video,
    available: false,
    roles: ['farmer', 'mentor']
  },
  {
    id: 'store',
    enTitle: 'Crop Protection Store',
    hiTitle: 'फसल सुरक्षा उत्पाद',
    enDesc: 'Verified products, active ingredients, and safety steps.',
    hiDesc: 'सत्यापित उत्पाद, सुरक्षा जानकारी और खरीद लिंक।',
    icon: ShoppingBag,
    available: false,
    roles: ['farmer', 'admin']
  }
];
