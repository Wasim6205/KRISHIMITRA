import {
  BookOpen,
  Gavel,
  MapPin,
  MessageSquareHeart,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  TrendingUp
} from 'lucide-react';

export const SERVICES_CATALOG = [
  {
    id: 'mandi',
    enTitle: 'Mandi Bhav',
    hiTitle: 'मंडी भाव',
    enDesc: 'Compare crop rates across markets with source & date labels.',
    hiDesc: 'फसल, किस्म और मंडी के अनुसार ताज़ा व नमूना भाव।',
    icon: TrendingUp,
    path: '/mandi',
    available: true,
    roles: ['farmer', 'mentor', 'buyer', 'admin']
  },
  {
    id: 'questions',
    enTitle: 'Ask a Mentor & Video Call',
    hiTitle: 'मेंटर सलाह और वीडियो कॉल',
    enDesc: 'Submit crop photos & questions or book an expert video call.',
    hiDesc: 'सवाल पूछें, फोटो भेजें या विशेषज्ञ वीडियो कॉल बुक करें।',
    icon: MessageSquareHeart,
    path: '/questions',
    available: true,
    roles: ['farmer', 'mentor']
  },
  {
    id: 'doctor',
    enTitle: 'AI Crop Doctor',
    hiTitle: 'AI फसल डॉक्टर',
    enDesc: 'Upload a leaf photo for preliminary symptom triage & follow-up chat.',
    hiDesc: 'पत्ती की फोटो से शुरुआती लक्षण और सावधानियाँ जानें।',
    icon: Stethoscope,
    path: '/crop-doctor',
    available: true,
    roles: ['farmer']
  },
  {
    id: 'bidding',
    enTitle: 'Crop Bidding (फसल बोली)',
    hiTitle: 'फसल बोली',
    enDesc: 'Publish crop lots and compare private buyer bids safely.',
    hiDesc: 'फसल लॉट डालें और खरीदारों की बोली की तुलना करें।',
    icon: Gavel,
    path: '/bidding',
    available: true,
    roles: ['farmer', 'buyer']
  },
  {
    id: 'knowledge',
    enTitle: 'Farming Knowledge',
    hiTitle: 'खेती जानकारी',
    enDesc: 'Reviewed articles on soil, water, pest prevention, and crop care.',
    hiDesc: 'मिट्टी, सिंचाई और फसल देखभाल के भरोसेमंद लेख।',
    icon: BookOpen,
    path: '/knowledge',
    available: true,
    roles: ['farmer', 'mentor', 'buyer', 'admin']
  },
  {
    id: 'store',
    enTitle: 'Crop Protection Store',
    hiTitle: 'फसल सुरक्षा उत्पाद',
    enDesc: 'Verified crop/target products, safety info, and purchase links.',
    hiDesc: 'सत्यापित उत्पाद, सुरक्षा जानकारी और खरीद लिंक।',
    icon: ShoppingBag,
    path: '/store',
    available: true,
    roles: ['farmer', 'mentor', 'admin']
  },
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
    id: 'admin',
    enTitle: 'Admin Management',
    hiTitle: 'एडमिन प्रबंधन',
    enDesc: 'Assign mentors to questions, manage accounts, and publish records.',
    hiDesc: 'मेंटर असाइन करें, खाते और सामग्री प्रबंधित करें।',
    icon: ShieldCheck,
    path: '/admin',
    available: true,
    roles: ['admin']
  }
];
