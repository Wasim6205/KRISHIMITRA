import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Globe, LayoutDashboard, LogOut, MapPin, ShieldCheck, Sprout, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

const ROLE_LABELS = {
  farmer: { en: 'Farmer', hi: 'किसान', variant: 'default' },
  mentor: { en: 'Agri Mentor', hi: 'कृषि विशेषज्ञ', variant: 'harvest' },
  admin: { en: 'Admin', hi: 'एडमिन', variant: 'outline' }
};

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth?mode=login');
  };

  const roleMeta = user ? ROLE_LABELS[user.role] || ROLE_LABELS.farmer : null;

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-krishi-700 text-white shadow-sm transition-transform group-hover:scale-105">
            <Sprout className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-krishi-900">
              KrishiMitra
            </span>
            <span className="hidden text-[11px] font-medium text-muted-foreground sm:block">
              {t.brandTagline}
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3" aria-label="Primary navigation">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Toggle language"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-krishi-50/70 px-3 text-xs font-semibold text-krishi-800 transition-colors hover:bg-krishi-100"
          >
            <Globe className="h-4 w-4 text-krishi-700" />
            <span>{t.switchLang}</span>
          </button>

          {isAuthenticated && user ? (
            <>
              <Badge variant={roleMeta.variant} className="hidden sm:inline-flex py-1 px-3">
                {user.role === 'admin' ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <UserCheck className="h-3.5 w-3.5" />
                )}
                <span>{lang === 'hi' ? roleMeta.hi : roleMeta.en}</span>
              </Badge>

              {user.role === 'farmer' && location.pathname !== '/profile' && (
                <Link to="/profile">
                  <Button size="sm" variant="ghost" className="h-10">
                    <MapPin className="h-4 w-4 text-krishi-700" />
                    <span className="hidden sm:inline">
                      {lang === 'hi' ? 'फसल प्रोफ़ाइल' : 'Farm Profile'}
                    </span>
                  </Button>
                </Link>
              )}

              {location.pathname !== '/dashboard' && (
                <Link to="/dashboard">
                  <Button size="sm" variant="secondary" className="h-10">
                    <LayoutDashboard className="h-4 w-4" />
                    <span className="hidden sm:inline">{t.dashboard}</span>
                  </Button>
                </Link>
              )}

              <Button
                size="sm"
                variant="outline"
                onClick={handleLogout}
                className="h-10"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">{t.logout}</span>
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/auth?mode=login">
                <Button variant="ghost" size="sm" className="h-10">
                  {t.signIn}
                </Button>
              </Link>
              <Link to="/auth?mode=register">
                <Button size="sm" className="h-10">
                  {t.getStarted}
                </Button>
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
