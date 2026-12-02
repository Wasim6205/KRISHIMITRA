import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { MaterialIcon } from '../ui/MaterialIcon';
import { Button } from '../ui/button';

const PAGE_LABELS = {
  '/dashboard': { en: 'Home', hi: 'होम' },
  '/mandi': { en: 'Mandi Bhav', hi: 'मंडी भाव' },
  '/questions': { en: 'My Questions', hi: 'मेरे सवाल' },
  '/crop-doctor': { en: 'AI Crop Doctor', hi: 'AI फसल डॉक्टर' },
  '/bidding': { en: 'Crop Bidding', hi: 'फसल बोली' },
  '/knowledge': { en: 'Knowledge Hub', hi: 'खेती जानकारी' },
  '/store': { en: 'Crop Store', hi: 'फसल सुरक्षा' },
  '/profile': { en: 'Farm Profile', hi: 'मेरी फसल' },
  '/admin': { en: 'Admin Console', hi: 'एडमिन' }
};

export function Navbar({ onOpenAccount }) {
  const { user, isAuthenticated } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const location = useLocation();

  const matched = Object.entries(PAGE_LABELS).find(([prefix]) =>
    location.pathname.startsWith(prefix)
  );
  const subLabel = matched
    ? matched[1][lang]
    : lang === 'hi'
      ? 'किसान सहायक'
      : 'Farmer Hub';

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'KM';

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          to={isAuthenticated ? '/dashboard' : '/'}
          className="flex items-center gap-2.5 min-w-0"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary shadow-sm">
            <MaterialIcon name="eco" filled className="text-[20px]" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[17px] font-bold text-primary leading-tight truncate">
              {lang === 'hi' ? 'कृषिमित्र' : 'KrishiMitra'}
            </span>
            <span className="font-label text-[11px] font-semibold text-on-surface-variant leading-tight truncate">
              {subLabel}
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2 shrink-0" aria-label="Header actions">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Toggle language"
            className="min-h-[42px] px-3 flex items-center justify-center gap-1 rounded-full bg-surface-container text-on-surface font-label text-[13px] font-medium hover:bg-surface-container-high transition-colors active:scale-95"
          >
            <MaterialIcon name="translate" className="text-[17px] text-secondary" />
            <span>{lang === 'hi' ? 'EN | हिन्दी' : 'हिन्दी | EN'}</span>
          </button>

          {isAuthenticated && user ? (
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={t.accountMenuTitle}
              className="flex items-center gap-2 rounded-full bg-surface-container-lowest py-1 pl-1 pr-2.5 shadow-sm ring-1 ring-outline-variant/40 hover:bg-surface-container-low transition-colors"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-container text-on-secondary-fixed text-xs font-bold">
                {initials}
              </div>
              <div className="hidden sm:flex flex-col items-start text-left">
                <span className="font-label text-[12px] font-semibold text-on-surface leading-tight max-w-[110px] truncate">
                  {user.name}
                </span>
                <span className="font-label text-[10px] text-secondary uppercase leading-tight">
                  {user.role}
                </span>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link to="/auth?mode=login">
                <Button variant="ghost" size="sm">
                  {t.signIn}
                </Button>
              </Link>
              <Link to="/auth?mode=register" className="hidden sm:inline-flex">
                <Button size="sm">{t.getStarted}</Button>
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
