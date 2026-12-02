import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Gavel,
  Lock,
  MapPin,
  MessageSquareHeart,
  ShieldCheck,
  ShieldX,
  ShoppingBag,
  Sparkles,
  Sprout,
  Stethoscope,
  TrendingUp,
  UserCheck,
  Video,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../lib/api';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

const WORKSPACE_MODULES = [
  {
    id: 'profile',
    title: 'Crop & District Profile',
    hiTitle: 'फसल और जिला प्रोफ़ाइल',
    slice: 'Slice 2 • LIVE',
    livePath: '/profile',
    icon: MapPin,
    summary: 'Save your state, district, preferred language, and cultivated crops to personalize guidance, mandi prices, and crop lot listings.',
    roles: ['farmer']
  },
  {
    id: 'knowledge',
    title: 'Farming Knowledge Hub',
    hiTitle: 'कृषि ज्ञान केंद्र',
    slice: 'Slice 3',
    icon: BookOpen,
    summary: 'Search reviewed, trustworthy crop-care, soil fertility, water management, and seasonal farming articles.',
    roles: ['farmer', 'mentor', 'admin']
  },
  {
    id: 'questions',
    title: 'Farmer Questions & Mentor Support',
    hiTitle: 'किसान प्रश्न और विशेषज्ञ सहायता',
    slice: 'Slices 4 & 5',
    icon: MessageSquareHeart,
    summary: 'Submit crop questions with optional photos and track Pending, Under Review, More Info Required, and Answered states.',
    roles: ['farmer', 'mentor', 'admin']
  },
  {
    id: 'mandi',
    title: 'All-India Mandi Bhav',
    hiTitle: 'अखिल भारतीय मंडी भाव',
    slice: 'Slice 6 (Sample)',
    icon: TrendingUp,
    summary: 'Compare crop varieties and markets with transparent min, modal, and max prices, units, dates, and sample vs official labels.',
    roles: ['farmer', 'mentor', 'admin']
  },
  {
    id: 'doctor',
    title: 'AI Crop Doctor & Chat',
    hiTitle: 'AI क्रॉप डॉक्टर और चैट',
    slice: 'Slice 7',
    icon: Stethoscope,
    summary: 'Upload leaf/plant photos for preliminary symptom insights, precautions, follow-up chat, and expert escalation.',
    roles: ['farmer']
  },
  {
    id: 'bidding',
    title: 'Crop Bidding (फसल बोली)',
    hiTitle: 'फसल बोली — मेरी फसल बेचें',
    slice: 'Slice 8',
    icon: Gavel,
    summary: 'Publish your crop lot with district & photo, compare private buyer bids side-by-side against Mandi reference, and manually confirm your Deal.',
    roles: ['farmer', 'buyer']
  },
  {
    id: 'video',
    title: 'Expert Video Consultation',
    hiTitle: 'विशेषज्ञ वीडियो परामर्श',
    slice: 'Slice 9',
    icon: Video,
    summary: 'Book a private video session with a verified Agriculture Mentor from any unresolved question with explicit context sharing & post-call advice.',
    roles: ['farmer', 'mentor']
  },
  {
    id: 'store',
    title: 'Crop Protection Store',
    hiTitle: 'फसल सुरक्षा स्टोर',
    slice: 'Slice 11',
    icon: ShoppingBag,
    summary: 'Explore verified crop/target product suitability, active ingredients, safety precautions, and verified seller links.',
    roles: ['farmer', 'admin']
  }
];

export function DashboardPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [roleChecks, setRoleChecks] = useState(null);
  const [checkingRoles, setCheckingRoles] = useState(false);
  const [selectedModule, setSelectedModule] = useState(null);
  const [farmerProfileState, setFarmerProfileState] = useState({
    loading: user.role === 'farmer',
    profile: null,
    isComplete: false
  });

  useEffect(() => {
    if (user.role !== 'farmer') return;
    let active = true;
    apiRequest('/farmer/profile')
      .then((res) => {
        if (!active) return;
        setFarmerProfileState({
          loading: false,
          profile: res.data.profile,
          isComplete: res.data.isComplete
        });
      })
      .catch(() => {
        if (!active) return;
        setFarmerProfileState({ loading: false, profile: null, isComplete: false });
      });
    return () => {
      active = false;
    };
  }, [user.role]);

  const runLiveRoleVerification = async () => {
    setCheckingRoles(true);
    const endpoints = [
      { key: 'farmer', label: 'Farmer Endpoint', path: '/auth/roles/farmer-check' },
      { key: 'mentor', label: 'Mentor Endpoint', path: '/auth/roles/mentor-check' },
      { key: 'admin', label: 'Admin Endpoint', path: '/auth/roles/admin-check' }
    ];

    const results = await Promise.all(
      endpoints.map(async (ep) => {
        try {
          await apiRequest(ep.path);
          return { ...ep, allowed: true, status: 200 };
        } catch (err) {
          return { ...ep, allowed: false, status: err.status || 403, message: err.message };
        }
      })
    );

    setRoleChecks(results);
    setCheckingRoles(false);
  };

  const roleBanner = {
    farmer: {
      title: lang === 'hi' ? 'किसान कार्यक्षेत्र (Farmer Workspace)' : 'Farmer Workspace',
      desc:
        lang === 'hi'
          ? 'आपका खाता सक्रिय है। अपनी फसल और जिला प्रोफ़ाइल अपडेट करें ताकि सलाह और मंडी भाव आपके अनुसार दिखें।'
          : 'Your farmer workspace is active. Keep your crop and district profile updated to personalize guidance, mandi prices, and future crop lot listings.',
      badge: 'Farmer Role Active'
    },
    mentor: {
      title: 'Agriculture Mentor Workspace',
      desc: 'Qualified guidance role active. Platform administration remains separated from agricultural advising.',
      badge: 'Mentor Role Active'
    },
    admin: {
      title: 'Platform Admin Workspace',
      desc: 'Operational management role active. Note: Admin privileges alone do not grant agricultural mentor advisory access.',
      badge: 'Admin Role Active'
    }
  }[user.role];

  return (
    <div className="agri-grid-bg min-h-[calc(100vh-4rem)] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Welcome Header */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="overflow-hidden border-krishi-200 bg-gradient-to-br from-krishi-800 via-krishi-700 to-emerald-700 text-white shadow-lg">
            <CardContent className="p-6 sm:p-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="border-white/20 bg-white/15 text-white">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Slices 1 & 2 Active</span>
                    </Badge>
                    <Badge className="border-amber-300/30 bg-amber-400/20 text-amber-100">
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>{roleBanner.badge}</span>
                    </Badge>
                  </div>
                  <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Namaste, {user.name}
                  </h1>
                  <p className="max-w-2xl text-sm text-emerald-50/90 sm:text-base">
                    {roleBanner.desc}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm min-w-[230px]">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100/80">
                    Account Summary
                  </p>
                  <div className="mt-2 space-y-1 text-sm">
                    <p>
                      <span className="text-emerald-100/80">ID:</span>{' '}
                      <strong className="font-semibold">{user.identifier}</strong>
                    </p>
                    <p>
                      <span className="text-emerald-100/80">Role:</span>{' '}
                      <strong className="uppercase">{user.role}</strong>
                    </p>
                    <p>
                      <span className="text-emerald-100/80">Language:</span>{' '}
                      <strong>{user.preferredLanguage === 'hi' ? 'हिंदी-friendly' : 'English'}</strong>
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Farmer Crop & District Profile Live Summary Card */}
        {user.role === 'farmer' && (
          <Card className="border-krishi-300/80 bg-white shadow-sm">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-krishi-100 text-krishi-700">
                  <Sprout className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="flex flex-wrap items-center gap-2">
                    <span>{lang === 'hi' ? 'मेरी फसल और जिला प्रोफ़ाइल' : 'My Crop & District Profile'}</span>
                    <Badge variant={farmerProfileState.isComplete ? 'default' : 'harvest'}>
                      {farmerProfileState.isComplete ? 'Saved' : 'Setup Needed'}
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    {farmerProfileState.loading
                      ? 'Loading your saved farm location and crops...'
                      : farmerProfileState.isComplete && farmerProfileState.profile
                        ? `${farmerProfileState.profile.district}, ${farmerProfileState.profile.state}`
                        : 'Select your state, district, and crops to personalize KrishiMitra.'}
                  </CardDescription>
                </div>
              </div>

              <Link to="/profile">
                <Button className="gap-2">
                  <span>{farmerProfileState.isComplete ? 'Edit Farm Profile' : 'Set Crop & District'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>

            {farmerProfileState.profile && (
              <CardContent className="pt-0">
                <div className="flex flex-wrap items-center gap-2">
                  {farmerProfileState.profile.crops.map((crop) => (
                    <Badge key={crop} variant="outline" className="bg-krishi-50/70 px-3 py-1 text-krishi-900">
                      <Sprout className="h-3 w-3 text-krishi-700" />
                      <span>{crop}</span>
                    </Badge>
                  ))}
                  {farmerProfileState.profile.farmSizeAcres && (
                    <Badge variant="muted">
                      {farmerProfileState.profile.farmSizeAcres} Acres
                    </Badge>
                  )}
                </div>
              </CardContent>
            )}
          </Card>
        )}

        {/* Interactive Backend Role Guard Verifier */}
        <Card className="border-krishi-200/80">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-krishi-700" />
                <span>Live Backend Role Authorization Check</span>
              </CardTitle>
              <CardDescription>
                Test your active JWT session directly against Express role-guarded API endpoints.
              </CardDescription>
            </div>
            <Button onClick={runLiveRoleVerification} disabled={checkingRoles}>
              {checkingRoles ? 'Checking...' : 'Verify My Role Access'}
            </Button>
          </CardHeader>

          {roleChecks && (
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-3">
                {roleChecks.map((item) => (
                  <div
                    key={item.key}
                    className={`flex items-center justify-between rounded-xl border p-3.5 ${
                      item.allowed
                        ? 'border-krishi-200 bg-krishi-50 text-krishi-900'
                        : 'border-red-200 bg-red-50/70 text-red-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {item.allowed ? (
                        <CheckCircle2 className="h-5 w-5 text-krishi-700" />
                      ) : (
                        <ShieldX className="h-5 w-5 text-red-600" />
                      )}
                      <div>
                        <p className="text-sm font-bold">{item.label}</p>
                        <p className="text-xs opacity-80">HTTP {item.status}</p>
                      </div>
                    </div>
                    <Badge variant={item.allowed ? 'default' : 'destructive'}>
                      {item.allowed ? 'Allowed' : 'Denied'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          )}
        </Card>

        {/* Interactive Feature Roadmap Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-krishi-900">
              <ClipboardList className="h-5 w-5 text-krishi-700" />
              <span>KrishiMitra Modules (Click any module to open or inspect)</span>
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WORKSPACE_MODULES.map((mod) => {
              const Icon = mod.icon;
              const accessibleToRole = mod.roles.includes(user.role);
              const isLiveForUser = Boolean(mod.livePath && accessibleToRole);
              return (
                <motion.button
                  key={mod.id}
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                  onClick={() => (isLiveForUser ? navigate(mod.livePath) : setSelectedModule(mod))}
                  className="group rounded-2xl border border-border bg-white p-5 text-left shadow-sm transition-all hover:border-krishi-400 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-krishi-100 text-krishi-700 transition-colors group-hover:bg-krishi-700 group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant={isLiveForUser ? 'default' : 'muted'}>{mod.slice}</Badge>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-foreground">
                    {lang === 'hi' ? mod.hiTitle : mod.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {mod.summary}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs font-semibold">
                    <span className="text-krishi-700">
                      {isLiveForUser ? 'Open live screen →' : 'Inspect module details →'}
                    </span>
                    {!accessibleToRole && (
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Lock className="h-3 w-3" /> Role-scoped
                      </span>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Module Detail Modal */}
      <AnimatePresence>
        {selectedModule && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
            onClick={() => setSelectedModule(null)}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="module-modal-title"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-krishi-100 text-krishi-700">
                    <selectedModule.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <Badge variant="harvest">{selectedModule.slice}</Badge>
                    <h3 id="module-modal-title" className="mt-1 text-lg font-bold text-foreground">
                      {lang === 'hi' ? selectedModule.hiTitle : selectedModule.title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedModule(null)}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {selectedModule.summary}
              </p>

              <div className="mt-5 rounded-xl bg-krishi-50 p-3.5 text-xs text-krishi-900">
                <strong>Delivery Status:</strong> Tracked in the KrishiMitra roadmap with full validation, role-based authorization, and automated tests.
              </div>

              <div className="mt-5 flex justify-end">
                <Button onClick={() => setSelectedModule(null)}>Got it</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
