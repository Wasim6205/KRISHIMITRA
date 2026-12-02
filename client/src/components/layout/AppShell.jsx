import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { SERVICES_CATALOG } from '../../lib/servicesCatalog';
import { MaterialIcon } from '../ui/MaterialIcon';
import { Sheet } from '../ui/sheet';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

const ROLE_LABELS = {
  farmer: { en: 'Farmer', hi: 'किसान' },
  buyer: { en: 'Crop Buyer', hi: 'फसल खरीदार' },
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

  const role = user?.role || 'farmer';
  const roleLabel = ROLE_LABELS[role]?.[lang] || role;
  const visibleServices = SERVICES_CATALOG.filter((s) => s.roles.includes(role));

  const handleLogout = () => {
    setAccountOpen(false);
    logout();
    navigate('/auth?mode=login');
  };

  // Exact Stitch 4-tab bottom navigation tailored strictly to role & active routes
  const bottomNavItems =
    role === 'farmer'
      ? [
          {
            id: 'home',
            label: t.navHome,
            icon: 'eco',
            active: location.pathname === '/dashboard' && !servicesOpen && !accountOpen,
            onClick: () => navigate('/dashboard')
          },
          {
            id: 'mandi',
            label: t.navMandi,
            icon: 'storefront',
            active: location.pathname.startsWith('/mandi') && !servicesOpen && !accountOpen,
            onClick: () => navigate('/mandi')
          },
          {
            id: 'questions',
            label: t.navQuestions,
            icon: 'forum',
            active:
              (location.pathname.startsWith('/questions') ||
                location.pathname.startsWith('/consultations')) &&
              !servicesOpen &&
              !accountOpen,
            onClick: () => navigate('/questions')
          },
          {
            id: 'more',
            label: t.navServices,
            icon: 'grid_view',
            active: servicesOpen,
            onClick: () => setServicesOpen(true)
          }
        ]
      : role === 'buyer'
        ? [
            {
              id: 'home',
              label: t.navHome,
              icon: 'eco',
              active: location.pathname === '/dashboard' && !servicesOpen && !accountOpen,
              onClick: () => navigate('/dashboard')
            },
            {
              id: 'bidding',
              label: t.navBidding,
              icon: 'gavel',
              active: location.pathname.startsWith('/bidding'),
              onClick: () => navigate('/bidding')
            },
            {
              id: 'mandi',
              label: t.navMandi,
              icon: 'storefront',
              active: location.pathname.startsWith('/mandi'),
              onClick: () => navigate('/mandi')
            },
            {
              id: 'more',
              label: t.navServices,
              icon: 'grid_view',
              active: servicesOpen,
              onClick: () => setServicesOpen(true)
            }
          ]
        : role === 'mentor'
          ? [
              {
                id: 'home',
                label: t.navHome,
                icon: 'eco',
                active: location.pathname === '/dashboard' && !servicesOpen && !accountOpen,
                onClick: () => navigate('/dashboard')
              },
              {
                id: 'questions',
                label: lang === 'hi' ? 'सवाल कतार' : 'Queue',
                icon: 'forum',
                active:
                  location.pathname.startsWith('/questions') ||
                  location.pathname.startsWith('/consultations'),
                onClick: () => navigate('/questions')
              },
              {
                id: 'mandi',
                label: t.navMandi,
                icon: 'storefront',
                active: location.pathname.startsWith('/mandi'),
                onClick: () => navigate('/mandi')
              },
              {
                id: 'more',
                label: t.navServices,
                icon: 'grid_view',
                active: servicesOpen,
                onClick: () => setServicesOpen(true)
              }
            ]
          : [
              {
                id: 'home',
                label: t.navHome,
                icon: 'eco',
                active: location.pathname === '/dashboard' && !servicesOpen && !accountOpen,
                onClick: () => navigate('/dashboard')
              },
              {
                id: 'admin',
                label: t.navAdmin,
                icon: 'admin_panel_settings',
                active: location.pathname.startsWith('/admin'),
                onClick: () => navigate('/admin')
              },
              {
                id: 'mandi',
                label: t.navMandi,
                icon: 'storefront',
                active: location.pathname.startsWith('/mandi'),
                onClick: () => navigate('/mandi')
              },
              {
                id: 'more',
                label: t.navServices,
                icon: 'grid_view',
                active: servicesOpen,
                onClick: () => setServicesOpen(true)
              }
            ];

  return (
    <div className="min-h-screen bg-surface pt-16 pb-24 lg:pb-10">
      <div className="mx-auto flex max-w-6xl gap-6 px-4 pt-4 sm:px-6 lg:pt-6">
        {/* Desktop Left Navigation Rail */}
        <aside className="hidden w-60 shrink-0 lg:block" aria-label="Workspace navigation">
          <div className="sticky top-20 space-y-1.5 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3.5 text-[14px] font-semibold transition-colors ${
                location.pathname === '/dashboard'
                  ? 'bg-primary-container text-on-primary shadow-sm'
                  : 'text-on-surface hover:bg-surface-container-low'
              }`}
            >
              <MaterialIcon name="eco" filled={location.pathname === '/dashboard'} className="text-[20px]" />
              <span>{t.navHome}</span>
            </button>

            {visibleServices.map((srv) => {
              const active = location.pathname.startsWith(srv.path);
              const iconMap = {
                mandi: 'storefront',
                questions: 'forum',
                doctor: 'photo_camera',
                bidding: 'gavel',
                knowledge: 'menu_book',
                store: 'medication',
                profile: 'location_on',
                admin: 'admin_panel_settings'
              };
              return (
                <Link
                  key={srv.id}
                  to={srv.path}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3.5 text-[14px] font-semibold transition-colors ${
                    active
                      ? 'bg-primary-container text-on-primary shadow-sm'
                      : 'text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <MaterialIcon name={iconMap[srv.id] || 'apps'} filled={active} className="text-[20px]" />
                  <span className="truncate">{lang === 'hi' ? srv.hiTitle : srv.enTitle}</span>
                </Link>
              );
            })}

            <div className="pt-2 border-t border-outline-variant/40">
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3.5 text-[14px] font-semibold text-on-surface hover:bg-surface-container-low"
              >
                <MaterialIcon name="account_circle" className="text-[20px] text-secondary" />
                <span>{t.accountMenuTitle}</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1">{children}</div>

        {/* Desktop Context Rail */}
        {rightRail && (
          <aside className="hidden w-72 shrink-0 xl:block" aria-label="Context panel">
            <div className="sticky top-20 space-y-4">{rightRail}</div>
          </aside>
        )}
      </div>

      {/* Stitch Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Bottom navigation"
        className="fixed bottom-0 inset-x-0 z-50 bg-surface/95 backdrop-blur-xl shadow-[0_-2px_12px_rgba(0,0,0,0.06)] lg:hidden"
      >
        <div className="mx-auto flex h-16 max-w-md items-center justify-around px-1">
          {bottomNavItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              className={`flex min-w-[48px] min-h-[48px] flex-1 flex-col items-center justify-center py-1 transition-all ${
                item.active
                  ? 'text-primary font-bold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <MaterialIcon name={item.icon} filled={item.active} className="text-[24px]" />
              <span className="font-label text-[11px] mt-0.5 truncate">{item.label}</span>
            </button>
          ))}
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
            return (
              <Link
                key={srv.id}
                to={srv.path}
                onClick={() => setServicesOpen(false)}
                className="flex items-start gap-3 rounded-xl bg-surface-container-low p-3.5 hover:bg-surface-container transition-colors"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary-fixed text-on-secondary-fixed">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-bold text-on-surface">{title}</p>
                  <p className="mt-0.5 text-[13px] text-on-surface-variant">{desc}</p>
                </div>
                <MaterialIcon name="chevron_right" className="text-secondary mt-2" />
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setServicesOpen(false);
              setAccountOpen(true);
            }}
            className="flex w-full items-center justify-between rounded-xl bg-surface-container p-3.5 text-left"
          >
            <div className="flex items-center gap-3">
              <MaterialIcon name="account_circle" className="text-[22px] text-primary" />
              <span className="text-[15px] font-bold text-primary">{t.accountMenuTitle}</span>
            </div>
            <MaterialIcon name="chevron_right" className="text-secondary" />
          </button>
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
            <div className="rounded-xl bg-surface-container-low p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[17px] font-bold text-primary">{user.name}</p>
                <Badge>{roleLabel}</Badge>
              </div>
              <p className="text-sm text-on-surface-variant">{user.identifier}</p>
            </div>

            <Button variant="outline" className="w-full justify-between" onClick={toggleLanguage}>
              <span>{lang === 'hi' ? 'भाषा बदलें' : 'Switch Language'}</span>
              <span className="font-bold text-secondary">{t.switchLang}</span>
            </Button>

            <Button variant="destructive" className="w-full" onClick={handleLogout}>
              <MaterialIcon name="logout" className="text-[18px]" />
              <span>{t.logout}</span>
            </Button>
          </div>
        )}
      </Sheet>
    </div>
  );
}
