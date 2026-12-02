import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  IndianRupee,
  Leaf,
  MessageSquareHeart,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Users
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

const CROP_DOCTOR_DEMOS = {
  wheat: {
    label: 'Wheat • गेहूँ',
    symptom: 'Orange-yellow powdery stripes along upper leaf blades',
    preliminary: 'Possible Yellow Rust (Puccinia striiformis) — preliminary visual indicator only',
    nextStep: 'Inspect lower leaves, avoid excess nitrogen top-dressing, and consult your block Agriculture Mentor for confirmed spray guidance.',
    escalation: 'Medium-High risk if spreading rapidly across >20% plot'
  },
  tomato: {
    label: 'Tomato • टमाटर',
    symptom: 'Dark concentric rings on older lower leaves with yellowing halo',
    preliminary: 'Possible Early Blight — requires field moisture & stem check',
    nextStep: 'Remove severely spotted basal leaves, avoid overhead evening irrigation, and share a clear close-up photo with a mentor.',
    escalation: 'Escalate if stem lesions or fruit rot appear'
  },
  onion: {
    label: 'Onion • प्याज़',
    symptom: 'Silvery-white streaks and curled leaf tips during dry spell',
    preliminary: 'Possible Thrips feeding damage or Purple Blotch onset',
    nextStep: 'Check leaf axils with a hand lens; maintain field sanitation and request verified crop-protection options.',
    escalation: 'Verify insect count before choosing any product'
  }
};

const MANDI_SAMPLE_ROWS = [
  {
    crop: 'Onion',
    variety: 'Red Nashik',
    market: 'Lasalgaon, Nashik (MH)',
    min: 1450,
    modal: 1820,
    max: 2100,
    date: 'Sample • Demo Record'
  },
  {
    crop: 'Wheat',
    variety: 'Lokwan',
    market: 'Sehore Mandi (MP)',
    min: 2380,
    modal: 2510,
    max: 2640,
    date: 'Sample • Demo Record'
  },
  {
    crop: 'Soybean',
    variety: 'Yellow JS-335',
    market: 'Indore Mandi (MP)',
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
    hi: 'प्रतीक्षारत',
    detail: 'Farmer submits crop question + optional leaf photo. Saved securely under their private account.'
  },
  {
    id: 'review',
    title: 'Under Review',
    hi: 'समीक्षा में',
    detail: 'Assigned Agriculture Mentor inspects symptoms and may request a closer photo or irrigation history.'
  },
  {
    id: 'answered',
    title: 'Answered',
    hi: 'उत्तर प्राप्त',
    detail: 'Qualified guidance, safe practices, and prevention steps appear clearly in the farmer’s history.'
  }
];

const KNOWLEDGE_SNIPPETS = [
  { title: 'Drip Irrigation Scheduling for Vegetable Plots', category: 'Water Management', crop: 'Tomato' },
  { title: 'Soil Organic Carbon & Green Manuring Basics', category: 'Soil Fertility', crop: 'Wheat' },
  { title: 'Safe Handling & Label Reading for Crop Protection', category: 'Safety', crop: 'All Crops' }
];

export function LandingPage() {
  const { lang, t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const prefersReducedMotion = useReducedMotion();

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
    { id: 'doctor', label: 'AI Crop Doctor', icon: Stethoscope },
    { id: 'mandi', label: 'Mandi Bhav', icon: TrendingUp },
    { id: 'mentor', label: 'Mentor Q&A', icon: MessageSquareHeart },
    { id: 'hub', label: 'Knowledge Hub', icon: BookOpen }
  ];

  return (
    <div className="agri-grid-bg min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pt-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6 space-y-6"
          >
            <Badge className="px-3.5 py-1.5 text-xs shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-krishi-700" />
              <span>{t.heroBadge}</span>
            </Badge>

            <h1 className="text-3xl font-extrabold tracking-tight text-krishi-900 sm:text-5xl sm:leading-[1.12]">
              {t.heroTitle}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {isAuthenticated ? (
                <Link to="/dashboard">
                  <Button size="lg" className="gap-2 shadow-md">
                    <span>Open My Workspace</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/auth?mode=register">
                    <Button size="lg" className="gap-2 shadow-md">
                      <span>{t.getStarted}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/auth?mode=login">
                    <Button size="lg" variant="outline">
                      {t.signIn}
                    </Button>
                  </Link>
                </>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl border border-border/80 bg-white/90 p-3 shadow-sm">
                <p className="text-xs font-semibold text-muted-foreground">
                  {lang === 'hi' ? 'सरल भाषा' : 'Simple UI'}
                </p>
                <p className="mt-0.5 text-sm font-bold text-krishi-900">Mobile-First</p>
              </div>
              <div className="rounded-xl border border-border/80 bg-white/90 p-3 shadow-sm">
                <p className="text-xs font-semibold text-muted-foreground">
                  {lang === 'hi' ? 'भरोसेमंद सलाह' : 'Safety First'}
                </p>
                <p className="mt-0.5 text-sm font-bold text-krishi-900">Mentor Verified</p>
              </div>
              <div className="rounded-xl border border-border/80 bg-white/90 p-3 shadow-sm">
                <p className="text-xs font-semibold text-muted-foreground">
                  {lang === 'hi' ? 'पारदर्शी डेटा' : 'Clear Labels'}
                </p>
                <p className="mt-0.5 text-sm font-bold text-krishi-900">Sample vs Live</p>
              </div>
            </div>
          </motion.div>

          {/* Interactive Preview Workbench */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <Card className="overflow-hidden border-krishi-200/90 bg-white/95 shadow-xl">
              <div className="border-b border-border bg-krishi-50/80 px-4 py-3 sm:px-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-krishi-800">
                    Interactive Platform Preview
                  </span>
                  <Badge variant="harvest" className="text-[11px]">
                    Click tabs to explore
                  </Badge>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {previewTabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = activePreview === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePreview(tab.id)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-xs font-semibold transition-all ${
                          active
                            ? 'bg-krishi-700 text-white shadow-sm'
                            : 'bg-white text-muted-foreground hover:bg-krishi-100/70 hover:text-krishi-900'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <CardContent className="min-h-[300px] p-5">
                <AnimatePresence mode="wait">
                  {activePreview === 'doctor' && (
                    <motion.div
                      key="doctor"
                      initial={prefersReducedMotion ? false : { opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-muted-foreground">
                          Select a crop to preview preliminary assessment flow:
                        </p>
                        <Badge variant="muted">Roadmap Slice 7 Preview</Badge>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {Object.entries(CROP_DOCTOR_DEMOS).map(([key, item]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setSelectedCrop(key)}
                            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                              selectedCrop === key
                                ? 'border-krishi-700 bg-krishi-700 text-white shadow-sm'
                                : 'border-border bg-krishi-50/50 text-foreground hover:bg-krishi-100'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>

                      <div className="rounded-xl border border-krishi-200 bg-krishi-50/60 p-4 space-y-2.5">
                        <div className="flex items-start gap-2">
                          <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-krishi-700" />
                          <div>
                            <p className="text-xs font-bold uppercase text-krishi-800">
                              Observed Symptom
                            </p>
                            <p className="text-sm text-foreground">{cropDemo.symptom}</p>
                          </div>
                        </div>
                        <div className="rounded-lg bg-white p-3 border border-border/80">
                          <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Preliminary Assessment (Never 100% Certain)
                          </p>
                          <p className="mt-1 text-sm font-medium text-foreground">
                            {cropDemo.preliminary}
                          </p>
                          <p className="mt-1.5 text-xs text-muted-foreground">
                            {cropDemo.nextStep}
                          </p>
                        </div>
                        <p className="text-[11px] font-medium text-krishi-800">
                          Escalation rule: {cropDemo.escalation}
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {activePreview === 'mandi' && (
                    <motion.div
                      key="mandi"
                      initial={prefersReducedMotion ? false : { opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {['All', 'Onion', 'Wheat', 'Soybean'].map((crop) => (
                            <button
                              key={crop}
                              type="button"
                              onClick={() => setSelectedMandiCrop(crop)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                selectedMandiCrop === crop
                                  ? 'bg-krishi-700 text-white'
                                  : 'bg-muted text-foreground hover:bg-krishi-100'
                              }`}
                            >
                              {crop}
                            </button>
                          ))}
                        </div>
                        <Badge variant="harvest">SAMPLE DATA (₹/Quintal)</Badge>
                      </div>

                      <div className="space-y-2.5">
                        {filteredMandi.map((row) => (
                          <div
                            key={`${row.crop}-${row.market}`}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-krishi-50/40 p-3"
                          >
                            <div>
                              <p className="text-sm font-bold text-foreground">
                                {row.crop} — <span className="font-medium">{row.variety}</span>
                              </p>
                              <p className="text-xs text-muted-foreground">{row.market}</p>
                            </div>
                            <div className="text-right">
                              <p className="inline-flex items-center text-sm font-extrabold text-krishi-800">
                                <IndianRupee className="h-3.5 w-3.5" />
                                {row.modal} Modal
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                Min ₹{row.min} • Max ₹{row.max} • {row.date}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activePreview === 'mentor' && (
                    <motion.div
                      key="mentor"
                      initial={prefersReducedMotion ? false : { opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <p className="text-xs font-semibold text-muted-foreground">
                        Click a stage to see how Mentor Question Support tracks your query:
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {MENTOR_STEPS.map((step, idx) => (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => setMentorStepIndex(idx)}
                            className={`rounded-xl border p-3 text-left transition-all ${
                              mentorStepIndex === idx
                                ? 'border-krishi-700 bg-krishi-700 text-white shadow-sm'
                                : 'border-border bg-white hover:bg-krishi-50'
                            }`}
                          >
                            <span className="block text-[11px] opacity-80">Step {idx + 1}</span>
                            <span className="mt-0.5 block text-xs font-bold">{step.title}</span>
                            <span className="block text-[11px] opacity-85">{step.hi}</span>
                          </button>
                        ))}
                      </div>

                      <div className="rounded-xl border border-krishi-200 bg-krishi-50/60 p-4">
                        <div className="flex items-center gap-2 text-sm font-bold text-krishi-900">
                          <CheckCircle2 className="h-4 w-4 text-krishi-700" />
                          <span>{MENTOR_STEPS[mentorStepIndex].title}</span>
                        </div>
                        <p className="mt-2 text-sm text-foreground">
                          {MENTOR_STEPS[mentorStepIndex].detail}
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {activePreview === 'hub' && (
                    <motion.div
                      key="hub"
                      initial={prefersReducedMotion ? false : { opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                        <input
                          type="text"
                          value={knowledgeQuery}
                          onChange={(e) => setKnowledgeQuery(e.target.value)}
                          placeholder="Search crop care, water, soil..."
                          className="h-10 w-full rounded-xl border border-input bg-white pl-10 pr-3 text-sm"
                        />
                      </div>

                      <div className="space-y-2.5">
                        {filteredKnowledge.length === 0 ? (
                          <p className="rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">
                            No matching preview topics. Try &ldquo;soil&rdquo; or &ldquo;water&rdquo;.
                          </p>
                        ) : (
                          filteredKnowledge.map((item) => (
                            <div
                              key={item.title}
                              className="rounded-xl border border-border bg-white p-3 transition-colors hover:border-krishi-400"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <Badge>{item.category}</Badge>
                                <span className="text-[11px] font-semibold text-muted-foreground">
                                  Crop: {item.crop}
                                </span>
                              </div>
                              <p className="mt-1.5 text-sm font-bold text-foreground">
                                {item.title}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Role Architecture Strip */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="transition-shadow hover:shadow-md">
            <CardHeader>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-krishi-100 text-krishi-700">
                <Leaf className="h-5 w-5" />
              </div>
              <CardTitle className="pt-2">For Farmers (किसान)</CardTitle>
              <CardDescription>
                Register with your mobile number or email, manage crops & district, ask mentors, check mandi prices, and use AI Crop Doctor.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="transition-shadow hover:shadow-md">
            <CardHeader>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Users className="h-5 w-5" />
              </div>
              <CardTitle className="pt-2">Agriculture Mentors</CardTitle>
              <CardDescription>
                Qualified experts review assigned farmer queries, inspect uploaded crop images, request extra details, and update resolution statuses.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="transition-shadow hover:shadow-md">
            <CardHeader>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <CardTitle className="pt-2">Protected Role Boundaries</CardTitle>
              <CardDescription>
                Role access is strictly enforced on the Express backend. Public sign-up always creates a Farmer account; Mentor & Admin roles are provisioned securely.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>
    </div>
  );
}
