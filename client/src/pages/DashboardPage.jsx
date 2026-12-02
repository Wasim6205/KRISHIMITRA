import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, MapPin, Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../lib/api';
import { SERVICES_CATALOG } from '../lib/servicesCatalog';
import { AppShell } from '../components/layout/AppShell';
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

  useEffect(() => {
    if (user.role !== 'farmer') return;
    let active = true;
    apiRequest('/farmer/profile')
      .then((res) => {
        if (!active) return;
        setProfileState({
          loading: false,
          profile: res.data.profile,
          isComplete: res.data.isComplete
        });
      })
      .catch(() => {
        if (!active) return;
        setProfileState({ loading: false, profile: null, isComplete: false });
      });
    return () => {
      active = false;
    };
  }, [user.role]);

  const upcomingServices = SERVICES_CATALOG.filter(
    (s) => !s.available && s.roles.includes(user.role)
  );

  const rightRail =
    user.role === 'farmer' && profileState.isComplete && profileState.profile ? (
      <div className="rounded-2xl border border-border bg-white p-4 space-y-3">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {t.savedFarmTitle}
        </p>
        <div className="flex items-center gap-2 text-sm font-semibold text-[#18251E]">
          <MapPin className="h-4 w-4 text-[#15583F] shrink-0" aria-hidden="true" />
          <span>
            {profileState.profile.district}, {profileState.profile.state}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {profileState.profile.crops.map((crop) => (
            <span
              key={crop}
              className="rounded-lg bg-[#FAF9F5] border border-border px-2.5 py-1 text-xs font-semibold text-[#18251E]"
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
      <div className="space-y-6">
        {/* One-line greeting + farm location/crops when available */}
        <section className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-[#18251E] sm:text-3xl">
            {t.greetingPrefix}, {user.name}
          </h1>

          {user.role === 'farmer' && !profileState.loading && profileState.isComplete && profileState.profile && (
            <p className="text-sm font-medium text-muted-foreground">
              {profileState.profile.district}, {profileState.profile.state} •{' '}
              {profileState.profile.crops.join(', ')}
            </p>
          )}
        </section>

        {/* Primary Action Area for Farmer */}
        {user.role === 'farmer' && (
          <section aria-label={t.savedFarmTitle}>
            {profileState.loading ? (
              <div className="rounded-2xl border border-border bg-white p-5">
                <div className="h-5 w-40 animate-pulse rounded bg-muted" />
                <div className="mt-3 h-12 w-52 animate-pulse rounded-xl bg-muted" />
              </div>
            ) : profileState.isComplete && profileState.profile ? (
              <div className="rounded-2xl border border-border bg-white p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {t.savedFarmTitle}
                    </p>
                    <p className="text-base font-bold text-[#18251E]">
                      {profileState.profile.district}, {profileState.profile.state}
                    </p>
                  </div>
                  <Sprout className="h-5 w-5 text-[#15583F] shrink-0" aria-hidden="true" />
                </div>

                <div className="flex flex-wrap gap-2">
                  {profileState.profile.crops.map((crop) => (
                    <span
                      key={crop}
                      className="inline-flex items-center rounded-lg border border-border bg-[#FAF9F5] px-3 py-1.5 text-sm font-medium text-[#18251E]"
                    >
                      {crop}
                    </span>
                  ))}
                </div>

                <Link to="/profile" className="block sm:inline-block">
                  <Button variant="outline" className="w-full sm:w-auto">
                    <span>{t.editProfileCta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-white p-5 space-y-4">
                <p className="text-base text-[#18251E]">{t.setupProfilePrompt}</p>
                <Link to="/profile" className="block sm:inline-block">
                  <Button className="w-full sm:w-auto">
                    <span>{t.setupProfileCta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            )}
          </section>
        )}

        {/* Role-specific concise status for Mentor & Admin (no fabricated activity) */}
        {user.role === 'mentor' && (
          <section className="rounded-2xl border border-border bg-white p-5 space-y-2">
            <h2 className="text-base font-bold text-[#18251E]">
              {lang === 'hi' ? 'कृषि विशेषज्ञ कार्यक्षेत्र' : 'Agriculture Mentor Queue'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {lang === 'hi'
                ? 'अभी कोई असाइन किया गया सवाल नहीं है। सवाल मॉड्यूल जुड़ने पर किसान प्रश्न यहीं दिखेंगे।'
                : 'No assigned farmer questions yet. Assigned crop queries and video bookings will appear here.'}
            </p>
          </section>
        )}

        {user.role === 'admin' && (
          <section className="rounded-2xl border border-border bg-white p-5 space-y-2">
            <h2 className="text-base font-bold text-[#18251E]">
              {lang === 'hi' ? 'प्लेटफ़ॉर्म प्रबंधन' : 'Platform Management'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {lang === 'hi'
                ? 'प्रबंधन सूचियाँ और मॉडरेशन उपकरण संबंधित मॉड्यूल जुड़ने पर यहाँ उपलब्ध होंगे।'
                : 'Operational lists, search, and moderation controls will appear here as modules are activated.'}
            </p>
          </section>
        )}

        {/* Compact labelled "More Services" list */}
        <section className="space-y-2.5" aria-label={t.moreServicesTitle}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#18251E]">{t.moreServicesTitle}</h2>
            <button
              type="button"
              onClick={() => setServicesOpen(true)}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#15583F] hover:underline"
            >
              <span>{lang === 'hi' ? 'सभी देखें' : 'View all'}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-border rounded-2xl border border-border bg-white">
            {upcomingServices.slice(0, 4).map((srv) => {
              const Icon = srv.icon;
              return (
                <div
                  key={srv.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FAF9F5] border border-border text-[#15583F]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#18251E]">
                        {lang === 'hi' ? srv.hiTitle : srv.enTitle}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {lang === 'hi' ? srv.hiDesc : srv.enDesc}
                      </p>
                    </div>
                  </div>
                  <Badge variant="muted" className="shrink-0 text-[11px]">
                    {t.upcomingLabel}
                  </Badge>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
