import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, LayoutGrid, LogOut, MapPin, ShieldCheck, User, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { SERVICES_CATALOG } from '../../lib/servicesCatalog';
import { Sheet } from '../ui/sheet';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

const ROLE_LABELS = {
  farmer: { en: 'Farmer', hi: 'किसान' },
  mentor: { en: 'Agriculture Mentor', hi: 'कृषि विशेषज्ञ' },
  admin: { en: 'Platform Admin', hi: 'एडमिन' }
};

export function AppShell({
  children,
  rightRail = null,
  accountOpen,
  setAccountOpen,
  servicesOpen,
  setServicesOpen
}) {
  const { user, logout } = useAuth();
  const { lang, t, toggleLanguage } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const isFarmer = user?.role === 'farmer';
  const roleLabel = ROLE_LABELS[user?.role]?.[lang] || user?.role;

  const visibleServices = SERVICES_CATALOG.filter((s) => s.roles.includes(user?.role));

  const handleLogout = () => {
    setAccountOpen(false);
    logout();
    navigate('/auth?mode=login');
  };

  const navItems = [
    {
      id: 'home',
      label: t.navHome,
      icon: Home,
      active: location.pathname === '/dashboard',
      onClick: () => navigate('/dashboard')
    },
    ...(isFarmer
      ? [
          {
            id: 'profile',
            label: t.navProfile,
            icon: MapPin,
            active: location.pathname === '/profile',
            onClick: () => navigate('/profile')
          }
        ]
      : []),
    {
      id: 'services',
      label: t.navServices,
      icon: LayoutGrid,
      active: servicesOpen,
      onClick: () => setServicesOpen(true)
    },
    {
      id: 'account',
      label: t.navAccount,
      icon: User,
      active: accountOpen,
      onClick: () => setAccountOpen(true)
    }
  ];

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#FAF9F5]">
      <div className="mx-auto flex max-w-6xl gap-6 px-4 pb-24 pt-5 sm:px-6 lg:pb-10 lg:pt-8">
        {/* Desktop Left Navigation */}
        <aside className="hidden w-56 shrink-0 lg:block" aria-label="Workspace navigation">
          <div className="sticky top-24 space-y-1.5 rounded-2xl border border-border bg-white p-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                    item.active
                      ? 'bg-[#15583F] text-white'
                      : 'text-[#18251E] hover:bg-[#F3F7F4]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Focused Column */}
        <div className="min-w-0 flex-1">{children}</div>

        {/* Desktop Context Rail */}
        {rightRail && (
          <aside className="hidden w-72 shrink-0 xl:block" aria-label="Context panel">
            <div className="sticky top-24 space-y-4">{rightRail}</div>
          </aside>
        )}
      </div>

      {/* Mobile Bottom Navigation Bar (Max 4 items, permanent labels, safe height) */}
      <nav
        aria-label="Bottom navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 backdrop-blur-sm lg:hidden"
      >
        <div
          className="mx-auto grid max-w-md"
          style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-current={item.active ? 'page' : undefined}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                  item.active ? 'text-[#15583F]' : 'text-[#526058] hover:text-[#18251E]'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${item.active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* More Services Sheet */}
      <Sheet
        open={servicesOpen}
        onClose={() => setServicesOpen(false)}
        title={t.moreServicesTitle}
      >
        <div className="space-y-2.5">
          {visibleServices.map((srv) => {
            const Icon = srv.icon;
            const title = lang === 'hi' ? srv.hiTitle : srv.enTitle;
            const desc = lang === 'hi' ? srv.hiDesc : srv.enDesc;
            if (srv.available && srv.path) {
              return (
                <Link
                  key={srv.id}
                  to={srv.path}
                  onClick={() => setServicesOpen(false)}
                  className="flex items-start gap-3 rounded-xl border border-border bg-white p-3.5 hover:bg-[#F3F7F4]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E3EEE7] text-[#15583F]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#18251E]">{title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
                  </div>
                </Link>
              );
            }
            return (
              <div
                key={srv.id}
                className="flex items-start gap-3 rounded-xl border border-border/70 bg-[#FAF9F5] p-3.5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-muted-foreground border border-border">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#18251E]">{title}</p>
                    <Badge variant="muted" className="shrink-0 text-[11px]">
                      {t.upcomingLabel}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Sheet>

      {/* Account Sheet */}
      <Sheet
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        title={t.accountMenuTitle}
      >
        {user && (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-[#FAF9F5] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-base font-bold text-[#18251E]">{user.name}</p>
                <Badge variant="outline">
                  {user.role === 'admin' ? (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  ) : (
                    <UserCheck className="h-3.5 w-3.5" />
                  )}
                  <span>{roleLabel}</span>
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{user.identifier}</p>
            </div>

            <Button variant="outline" className="w-full justify-between" onClick={toggleLanguage}>
              <span>{lang === 'hi' ? 'भाषा बदलें' : 'Switch Language'}</span>
              <span className="font-bold text-[#15583F]">{t.switchLang}</span>
            </Button>

            <Button variant="destructive" className="w-full" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              <span>{t.logout}</span>
            </Button>
          </div>
        )}
      </Sheet>
    </div>
  );
}
