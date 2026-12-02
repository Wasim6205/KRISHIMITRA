import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  IndianRupee,
  Leaf,
  MessageSquareHeart,
  Search,
  Stethoscope,
  TrendingUp
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

const CROP_DOCTOR_DEMOS = {
  wheat: {
    label: 'Wheat • गेहूँ',
    symptom: 'Orange-yellow powdery stripes along upper leaf blades',
    preliminary: 'Possible Yellow Rust — preliminary visual indicator only',
    nextStep:
      'Inspect lower leaves and consult your block Agriculture Mentor for confirmed treatment.'
  },
  tomato: {
    label: 'Tomato • टमाटर',
    symptom: 'Dark concentric rings on older lower leaves with yellowing halo',
    preliminary: 'Possible Early Blight — requires field moisture & stem check',
    nextStep:
      'Remove severely spotted basal leaves and share a clear close-up photo with a mentor.'
  },
  onion: {
    label: 'Onion • प्याज़',
    symptom: 'Silvery-white streaks and curled leaf tips during dry spell',
    preliminary: 'Possible Thrips feeding damage or Purple Blotch onset',
    nextStep: 'Check leaf axils and request verified crop-protection options.'
  }
};

const MANDI_SAMPLE_ROWS = [
  {
    crop: 'Onion',
    variety: 'Red Nashik',
    market: 'Lasalgaon, Nashik',
    min: 1450,
    modal: 1820,
    max: 2100,
    date: 'Sample • Demo Record'
  },
  {
    crop: 'Wheat',
    variety: 'Lokwan',
    market: 'Sehore Mandi',
    min: 2380,
    modal: 2510,
    max: 2640,
    date: 'Sample • Demo Record'
  },
  {
    crop: 'Soybean',
    variety: 'Yellow JS-335',
    market: 'Indore Mandi',
    min: 4200,
    modal: 4480,
    max: 4650,
    date: 'Sample • Demo Record'
  }
];

const MENTOR_STEPS = [
  {
    id: 'pending',
    title: 'Pending',
    detail: 'Farmer submits a crop question with an optional photo.'
  },
  {
    id: 'review',
    title: 'Under Review',
    detail: 'Assigned Agriculture Mentor inspects symptoms or requests a clearer photo.'
  },
  {
    id: 'answered',
    title: 'Answered',
    detail: 'Qualified guidance and prevention steps appear in the farmer’s question history.'
  }
];

const KNOWLEDGE_SNIPPETS = [
  { title: 'Drip Irrigation Scheduling for Vegetable Plots', category: 'Water', crop: 'Tomato' },
  { title: 'Soil Organic Carbon & Green Manuring Basics', category: 'Soil', crop: 'Wheat' },
  { title: 'Safe Handling & Label Reading for Crop Protection', category: 'Safety', crop: 'All' }
];

export function LandingPage() {
  const { lang, t } = useLanguage();
  const { isAuthenticated } = useAuth();

  const [activePreview, setActivePreview] = useState('doctor');
  const [selectedCrop, setSelectedCrop] = useState('wheat');
  const [selectedMandiCrop, setSelectedMandiCrop] = useState('All');
  const [mentorStepIndex, setMentorStepIndex] = useState(0);
  const [knowledgeQuery, setKnowledgeQuery] = useState('');

  const filteredMandi =
    selectedMandiCrop === 'All'
      ? MANDI_SAMPLE_ROWS
      : MANDI_SAMPLE_ROWS.filter((r) => r.crop === selectedMandiCrop);

  const filteredKnowledge = KNOWLEDGE_SNIPPETS.filter(
    (k) =>
      k.title.toLowerCase().includes(knowledgeQuery.toLowerCase()) ||
      k.category.toLowerCase().includes(knowledgeQuery.toLowerCase()) ||
      k.crop.toLowerCase().includes(knowledgeQuery.toLowerCase())
  );

  const cropDemo = CROP_DOCTOR_DEMOS[selectedCrop];

  const previewTabs = [
    { id: 'doctor', label: lang === 'hi' ? 'फसल डॉक्टर' : 'Crop Doctor', icon: Stethoscope },
    { id: 'mandi', label: lang === 'hi' ? 'मंडी भाव' : 'Mandi Bhav', icon: TrendingUp },
    { id: 'mentor', label: lang === 'hi' ? 'मेंटर सलाह' : 'Mentor Q&A', icon: MessageSquareHeart },
    { id: 'hub', label: lang === 'hi' ? 'खेती लेख' : 'Knowledge', icon: BookOpen }
  ];

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#FAF9F5]">
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pt-12">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-3xl font-bold tracking-tight text-[#18251E] sm:text-4xl sm:leading-tight">
              {t.heroTitle}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {isAuthenticated ? (
                <Link to="/dashboard" className="w-full sm:w-auto">
                  <Button className="w-full sm:w-auto">
                    <span>{t.openWorkspace}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/auth?mode=register" className="w-full sm:w-auto">
                    <Button className="w-full sm:w-auto">
                      <span>{t.getStarted}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                  <Link to="/auth?mode=login" className="w-full sm:w-auto">
                    <Button variant="outline" className="w-full sm:w-auto">
                      {t.signIn}
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Interactive Preview Card */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-border bg-white">
              <div className="border-b border-border bg-[#FAF9F5] p-3 sm:p-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {previewTabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = activePreview === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePreview(tab.id)}
                        className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#15583F] text-white'
                            : 'border border-border bg-white text-[#18251E] hover:bg-[#F3F7F4]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                {activePreview === 'doctor' && (
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(CROP_DOCTOR_DEMOS).map(([key, item]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedCrop(key)}
                          className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                            selectedCrop === key
                              ? 'border-[#15583F] bg-[#15583F] text-white'
                              : 'border-border bg-[#FAF9F5] text-[#18251E]'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    <div className="rounded-xl border border-border bg-[#FAF9F5] p-4 space-y-2">
                      <div className="flex items-start gap-2">
                        <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#15583F]" />
                        <p className="text-sm text-[#18251E]">{cropDemo.symptom}</p>
                      </div>
                      <p className="text-sm font-semibold text-[#18251E]">
                        {cropDemo.preliminary}
                      </p>
                      <p className="text-xs text-muted-foreground">{cropDemo.nextStep}</p>
                    </div>
                  </div>
                )}

                {activePreview === 'mandi' && (
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {['All', 'Onion', 'Wheat', 'Soybean'].map((crop) => (
                          <button
                            key={crop}
                            type="button"
                            onClick={() => setSelectedMandiCrop(crop)}
                            className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                              selectedMandiCrop === crop
                                ? 'bg-[#15583F] text-white'
                                : 'bg-[#FAF9F5] border border-border text-[#18251E]'
                            }`}
                          >
                            {crop}
                          </button>
                        ))}
                      </div>
                      <Badge variant="harvest">SAMPLE DATA (₹/Quintal)</Badge>
                    </div>

                    <div className="space-y-2">
                      {filteredMandi.map((row) => (
                        <div
                          key={`${row.crop}-${row.market}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-[#FAF9F5] p-3"
                        >
                          <div>
                            <p className="text-sm font-bold text-[#18251E]">
                              {row.crop} • {row.market}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {row.variety} • {row.date}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="inline-flex items-center text-sm font-bold text-[#15583F]">
                              <IndianRupee className="h-3.5 w-3.5" />
                              {row.modal}/qtl
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Min ₹{row.min} • Max ₹{row.max}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activePreview === 'mentor' && (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-3 gap-2">
                      {MENTOR_STEPS.map((step, idx) => (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => setMentorStepIndex(idx)}
                          className={`min-h-[48px] rounded-xl border p-2.5 text-left transition-colors ${
                            mentorStepIndex === idx
                              ? 'border-[#15583F] bg-[#15583F] text-white'
                              : 'border-border bg-white text-[#18251E]'
                          }`}
                        >
                          <span className="block text-xs font-bold">{step.title}</span>
                        </button>
                      ))}
                    </div>

                    <div className="rounded-xl border border-border bg-[#FAF9F5] p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#18251E]">
                        <CheckCircle2 className="h-4 w-4 text-[#15583F]" />
                        <span>{MENTOR_STEPS[mentorStepIndex].title}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {MENTOR_STEPS[mentorStepIndex].detail}
                      </p>
                    </div>
                  </div>
                )}

                {activePreview === 'hub' && (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                      <input
                        type="text"
                        value={knowledgeQuery}
                        onChange={(e) => setKnowledgeQuery(e.target.value)}
                        placeholder="Search crop care, water, soil..."
                        className="h-11 w-full rounded-xl border border-input bg-white pl-10 pr-3 text-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      {filteredKnowledge.map((item) => (
                        <div
                          key={item.title}
                          className="rounded-xl border border-border bg-[#FAF9F5] p-3"
                        >
                          <p className="text-xs font-semibold text-muted-foreground">
                            {item.category} • {item.crop}
                          </p>
                          <p className="mt-0.5 text-sm font-bold text-[#18251E]">{item.title}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
