import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, Sprout, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../ui/button';

export function Navbar({ onOpenAccount }) {
  const { user, isAuthenticated } = useAuth();
  const { toggleLanguage, t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6">
        <Link
          to={isAuthenticated ? '/dashboard' : '/'}
          className="flex items-center gap-2 min-w-0"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#15583F] text-white">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="truncate text-lg font-bold tracking-tight text-[#18251E]">
            {t.brandName}
          </span>
        </Link>

        <nav className="flex items-center gap-2" aria-label="Header actions">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Toggle language"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border bg-[#FAF9F5] px-3 text-sm font-semibold text-[#18251E] hover:bg-[#F3F7F4]"
          >
            <Globe className="h-4 w-4 text-[#15583F]" aria-hidden="true" />
            <span>{t.switchLang}</span>
          </button>

          {isAuthenticated && user ? (
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={t.accountMenuTitle}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-border bg-white px-3 text-sm font-semibold text-[#18251E] hover:bg-[#F3F7F4]"
            >
              <User className="h-4 w-4 text-[#15583F]" aria-hidden="true" />
              <span className="hidden max-w-[120px] truncate sm:inline">{user.name}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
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
