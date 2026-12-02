import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../lib/api';
import { AppShell } from '../components/layout/AppShell';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';

export function DashboardPage({
  accountOpen,
  setAccountOpen,
  servicesOpen,
  setServicesOpen
}) {
  const { user } = useAuth();
  const { lang, t } = useLanguage();

  const [profileState, setProfileState] = useState({
    loading: user.role === 'farmer',
    profile: null,
    isComplete: false
  });
  const [recentMandi, setRecentMandi] = useState([]);
  const [recentQuestions, setRecentQuestions] = useState([]);
  const [myOpenLots, setMyOpenLots] = useState([]);

  useEffect(() => {
    let active = true;
    if (user.role === 'farmer') {
      apiRequest('/farmer/profile')
        .then((res) => {
          if (active) {
            setProfileState({
              loading: false,
              profile: res.data.profile,
              isComplete: res.data.isComplete
            });
          }
        })
        .catch(() => {
          if (active) setProfileState({ loading: false, profile: null, isComplete: false });
        });

      apiRequest('/crop-lots?scope=mine')
        .then((res) => {
          if (active) setMyOpenLots((res.data.lots || []).filter((l) => l.status === 'open'));
        })
        .catch(() => {});
    }

    apiRequest('/mandi-prices?includeLive=true&limit=3')
      .then((res) => {
        if (active) setRecentMandi((res.data.prices || []).slice(0, 3));
      })
      .catch(() => {});

    if (user.role === 'farmer' || user.role === 'mentor') {
      apiRequest('/questions')
        .then((res) => {
          if (active) setRecentQuestions((res.data.questions || []).slice(0, 2));
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [user.role]);

  const rightRail =
    user.role === 'farmer' && profileState.isComplete && profileState.profile ? (
      <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm space-y-3">
        <p className="font-label text-xs font-bold uppercase tracking-wide text-on-surface-variant">
          {t.savedFarmTitle}
        </p>
        <div className="flex items-center gap-2 text-sm font-bold text-primary">
          <MaterialIcon name="location_on" filled className="text-[18px] text-secondary" />
          <span>
            {profileState.profile.district}, {profileState.profile.state}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {profileState.profile.crops.map((crop) => (
            <span
              key={crop}
              className="rounded-full bg-surface-container-low px-2.5 py-1 font-label text-xs font-semibold text-on-surface"
            >
              {crop}
            </span>
          ))}
        </div>
      </div>
    ) : null;

  return (
    <AppShell
      rightRail={rightRail}
      accountOpen={accountOpen}
      setAccountOpen={setAccountOpen}
      servicesOpen={servicesOpen}
      setServicesOpen={setServicesOpen}
    >
      <div className="space-y-4">
        {/* 1. Greeting & Active Farm Card (Matches Stitch _1 / _2) */}
        <section className="rounded-xl bg-surface-container-lowest p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-fixed">
                <MaterialIcon name="agriculture" className="text-[20px]" />
              </div>
              <div className="min-w-0">
                <h1 className="text-[18px] font-bold text-primary truncate">
                  {t.greetingPrefix}, {user.name}
                </h1>
                {user.role === 'farmer' && profileState.profile ? (
                  <p className="text-[13px] text-on-surface-variant truncate">
                    {profileState.profile.district}, {profileState.profile.state}
                  </p>
                ) : (
                  <p className="text-[13px] text-on-surface-variant capitalize">
                    {user.role}
                  </p>
                )}
              </div>
            </div>

            {user.role === 'farmer' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-fixed px-2.5 py-1 font-label text-[11px] font-semibold text-on-secondary-fixed shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                {profileState.isComplete
                  ? lang === 'hi'
                    ? 'सक्रिय खेत'
                    : 'Active Farm'
                  : lang === 'hi'
                    ? 'सेटअप बाकी'
                    : 'Setup'}
              </span>
            )}
          </div>

          {user.role === 'farmer' && !profileState.loading && (
            profileState.isComplete && profileState.profile ? (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-low p-2.5">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span className="font-label text-xs text-on-surface-variant">
                    {lang === 'hi' ? 'फसलें:' : 'Crops:'}
                  </span>
                  {profileState.profile.crops.map((crop) => (
                    <span
                      key={crop}
                      className="rounded-full bg-surface-container-lowest px-2.5 py-0.5 font-label text-xs font-semibold text-on-surface shadow-xs"
                    >
                      {crop}
                    </span>
                  ))}
                </div>
                <Link
                  to="/profile"
                  className="shrink-0 font-label text-xs font-bold text-secondary hover:underline px-1"
                >
                  {lang === 'hi' ? 'बदलें' : 'Edit'}
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3 rounded-lg bg-surface-container-low p-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-on-surface-variant">{t.setupProfilePrompt}</p>
                <Link to="/profile" className="shrink-0">
                  <Button size="sm" className="w-full sm:w-auto">
                    <span>{t.setupProfileCta}</span>
                    <MaterialIcon name="arrow_forward" className="text-[16px]" />
                  </Button>
                </Link>
              </div>
            )
          )}
        </section>

        {/* 2. Role Primary Quick Actions */}
        {user.role === 'farmer' && (
          <section className="grid grid-cols-2 gap-3">
            <Link
              to="/crop-doctor"
              className="rounded-xl bg-surface-container-lowest p-4 shadow-sm flex flex-col justify-between min-h-[140px] hover:bg-surface-container-low transition-colors active:scale-[0.99]"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary-fixed text-on-secondary-fixed">
                  <MaterialIcon name="photo_camera" filled className="text-[22px]" />
                </div>
                <span className="rounded bg-secondary px-1.5 py-0.5 font-label text-[10px] font-bold text-on-secondary">
                  AI जांच
                </span>
              </div>
              <div className="pt-3">
                <p className="text-[16px] font-bold leading-snug text-primary">
                  {lang === 'hi' ? 'फसल की फोटो जांचें' : 'AI Crop Doctor'}
                </p>
                <p className="text-[12px] text-on-surface-variant">
                  {lang === 'hi' ? 'रोग व कीट पहचानें' : 'Check leaf & plant issues'}
                </p>
              </div>
            </Link>

            <Link
              to="/questions"
              className="rounded-xl bg-surface-container-lowest p-4 shadow-sm flex flex-col justify-between min-h-[140px] hover:bg-surface-container-low transition-colors active:scale-[0.99]"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-container text-primary">
                  <MaterialIcon name="help" filled className="text-[22px]" />
                </div>
                <span className="rounded bg-surface-variant px-1.5 py-0.5 font-label text-[10px] font-bold text-on-surface-variant">
                  {lang === 'hi' ? 'मुफ़्त' : 'FREE'}
                </span>
              </div>
              <div className="pt-3">
                <p className="text-[16px] font-bold leading-snug text-on-surface">
                  {lang === 'hi' ? 'नया सवाल पूछें' : 'Ask a Mentor'}
                </p>
                <p className="text-[12px] text-on-surface-variant">
                  {lang === 'hi' ? 'विशेषज्ञों से सलाह लें' : 'Expert Q&A + Video call'}
                </p>
              </div>
            </Link>
          </section>
        )}

        {user.role === 'buyer' && (
          <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm space-y-3">
            <h2 className="text-[18px] font-bold text-primary">
              {lang === 'hi' ? 'किसान फसल लॉट देखें' : 'Browse Open Crop Lots'}
            </h2>
            <p className="text-sm text-on-surface-variant">
              {lang === 'hi'
                ? 'सीधे किसानों की फसल गुणवत्ता देखकर निजी बोली लगाएं और अपने सौदे ट्रैक करें।'
                : 'Inspect farmer-published crop lots, submit private bids, and track confirmed deals.'}
            </p>
            <Link to="/bidding" className="inline-block">
              <Button>
                <MaterialIcon name="gavel" className="text-[18px]" />
                <span>{lang === 'hi' ? 'फसल बोली खोलें' : 'Open Crop Bidding'}</span>
              </Button>
            </Link>
          </section>
        )}

        {user.role === 'mentor' && (
          <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm space-y-3">
            <h2 className="text-[18px] font-bold text-primary">
              {lang === 'hi' ? 'असाइन किए गए किसान सवाल' : 'Assigned Farmer Questions'}
            </h2>
            <p className="text-sm text-on-surface-variant">
              {recentQuestions.length > 0
                ? `${recentQuestions.length} ${lang === 'hi' ? 'सवाल आपकी समीक्षा में हैं।' : 'question(s) currently in your queue.'}`
                : lang === 'hi'
                  ? 'अभी कोई नया सवाल असाइन नहीं है। सवाल व वीडियो बुकिंग यहाँ दिखेंगे।'
                  : 'No assigned questions right now. Assigned queries and video consultations appear in your queue.'}
            </p>
            <Link to="/questions" className="inline-block">
              <Button>
                <MaterialIcon name="forum" className="text-[18px]" />
                <span>{lang === 'hi' ? 'सवाल कतार खोलें' : 'Open Mentor Queue'}</span>
              </Button>
            </Link>
          </section>
        )}

        {user.role === 'admin' && (
          <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm space-y-3">
            <h2 className="text-[18px] font-bold text-primary">
              {lang === 'hi' ? 'प्लेटफ़ॉर्म प्रबंधन' : 'Platform Operations'}
            </h2>
            <p className="text-sm text-on-surface-variant">
              Assign Agriculture Mentors to farmer questions, manage accounts, and publish articles or mandi records.
            </p>
            <Link to="/admin" className="inline-block">
              <Button>
                <MaterialIcon name="admin_panel_settings" className="text-[18px]" />
                <span>Open Admin Console</span>
              </Button>
            </Link>
          </section>
        )}

        {/* 3. Real Recent Question Banner (Only shown when actual questions exist) */}
        {user.role === 'farmer' && recentQuestions.length > 0 && (
          <section className="rounded-xl bg-surface-container-lowest p-4 shadow-sm relative overflow-hidden">
            <div className="absolute inset-y-0 left-0 w-1.5 bg-on-tertiary-container" />
            <div className="pl-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="harvest">{recentQuestions[0].status}</Badge>
                <span className="text-xs text-on-surface-variant">{recentQuestions[0].crop}</span>
              </div>
              <p className="text-[16px] font-bold text-on-surface">{recentQuestions[0].title}</p>
              <Link
                to={`/questions/${recentQuestions[0].id}`}
                className="inline-flex items-center gap-1 text-sm font-bold text-secondary hover:underline"
              >
                <span>{lang === 'hi' ? 'सवाल व जवाब देखें' : 'Open Question'}</span>
                <MaterialIcon name="arrow_forward" className="text-[16px]" />
              </Link>
            </div>
          </section>
        )}

        {/* 4. Mandi Bhav Preview (Matches Stitch _1 Mandi section) */}
        <section className="rounded-xl bg-surface-container-lowest shadow-sm overflow-hidden">
          <div className="p-4 pb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <MaterialIcon name="storefront" className="text-secondary text-[20px]" />
              <h2 className="text-[17px] font-bold text-on-surface">
                {lang === 'hi' ? 'मंडी भाव झलक' : 'Mandi Bhav Preview'}
              </h2>
            </div>
            <Badge variant="harvest">SAMPLE DATA</Badge>
          </div>

          <div className="px-4 pb-3 space-y-2">
            {recentMandi.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between rounded-lg bg-surface-container-low p-3"
              >
                <div className="min-w-0 pr-2">
                  <p className="text-[15px] font-bold text-on-surface truncate">
                    {row.crop}{' '}
                    <span className="text-xs font-normal text-on-surface-variant">
                      ({row.variety})
                    </span>
                  </p>
                  <p className="text-xs text-on-surface-variant truncate">{row.market}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[16px] font-bold text-primary">₹{row.modalPrice}</p>
                  <p className="text-[11px] text-on-surface-variant">{row.unit}</p>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/mandi"
            className="flex min-h-[48px] items-center justify-between bg-surface-container px-4 py-2.5 font-label text-[14px] font-semibold text-secondary hover:bg-surface-container-high transition-colors"
          >
            <span>{lang === 'hi' ? 'सभी मंडियों के भाव देखें' : 'Explore All Mandi Prices'}</span>
            <MaterialIcon name="arrow_forward" className="text-[18px]" />
          </Link>
        </section>

        {/* 5. Active Crop Lot Bidding Alert (only shown when farmer has open lots) */}
        {user.role === 'farmer' && myOpenLots.length > 0 && (
          <section className="rounded-xl bg-surface-container-lowest p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-fixed text-on-secondary-fixed">
                  <MaterialIcon name="payments" className="text-[20px]" />
                </div>
                <div>
                  <span className="font-label text-[11px] font-bold uppercase text-secondary">
                    {lang === 'hi' ? 'खरीदार बोली अलर्ट' : 'Active Crop Lot'}
                  </span>
                  <h2 className="text-[16px] font-bold text-on-surface">
                    {myOpenLots[0].quantity} {myOpenLots[0].unit} {myOpenLots[0].crop}
                  </h2>
                </div>
              </div>
              <Badge>{myOpenLots.length} Open</Badge>
            </div>
            <Link to="/bidding" className="block">
              <Button className="w-full">
                <MaterialIcon name="gavel" className="text-[18px]" />
                <span>
                  {lang === 'hi' ? 'बोलियां देखें और निर्णय लें' : 'Compare Bids & Decide'}
                </span>
              </Button>
            </Link>
          </section>
        )}

        {/* 6. Quick Explore Cards for Farmer */}
        {user.role === 'farmer' && (
          <section className="grid gap-3 sm:grid-cols-3">
            <Link
              to="/bidding"
              className="rounded-xl bg-surface-container-lowest p-4 shadow-sm flex items-center gap-3 hover:bg-surface-container-low transition-colors"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tertiary-fixed text-on-tertiary-fixed">
                <MaterialIcon name="gavel" className="text-[20px]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-on-surface">
                  {lang === 'hi' ? 'मेरी फसल बेचें' : 'Sell Crop (Bidding)'}
                </p>
                <p className="text-xs text-on-surface-variant truncate">
                  {lang === 'hi' ? 'खरीदार बोलियां तुलना करें' : 'Compare buyer offers'}
                </p>
              </div>
            </Link>

            <Link
              to="/knowledge"
              className="rounded-xl bg-surface-container-lowest p-4 shadow-sm flex items-center gap-3 hover:bg-surface-container-low transition-colors"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary-fixed text-on-secondary-fixed">
                <MaterialIcon name="menu_book" className="text-[20px]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-on-surface">
                  {lang === 'hi' ? 'खेती ज्ञान केंद्र' : 'Knowledge Hub'}
                </p>
                <p className="text-xs text-on-surface-variant truncate">
                  {lang === 'hi' ? 'सत्यापित कृषि लेख' : 'Reviewed crop guides'}
                </p>
              </div>
            </Link>

            <Link
              to="/store"
              className="rounded-xl bg-surface-container-lowest p-4 shadow-sm flex items-center gap-3 hover:bg-surface-container-low transition-colors"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container text-primary">
                <MaterialIcon name="medication" className="text-[20px]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-on-surface">
                  {lang === 'hi' ? 'फसल सुरक्षा स्टोर' : 'Crop Protection Store'}
                </p>
                <p className="text-xs text-on-surface-variant truncate">
                  {lang === 'hi' ? 'दवा व सुरक्षा जानकारी' : 'Verified products & safety'}
                </p>
              </div>
            </Link>
          </section>
        )}
      </div>
    </AppShell>
  );
}
