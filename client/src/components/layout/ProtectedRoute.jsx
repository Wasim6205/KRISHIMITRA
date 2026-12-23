import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../ui/button';

export function ProtectedRoute({ children, allowedRoles }) {
  const { status, isAuthenticated, user, refreshSession } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="h-8 w-8 animate-spin text-krishi-700" />
        <p className="text-sm font-medium text-muted-foreground">
          Verifying your KrishiMitra session...
        </p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
        <div role="alert" className="max-w-md space-y-2">
          <h1 className="text-xl font-bold text-primary">{t.sessionUnavailableTitle}</h1>
          <p className="text-sm text-on-surface-variant">{t.sessionUnavailableMessage}</p>
        </div>
        <Button onClick={refreshSession}>{t.retrySession}</Button>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/auth?mode=login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
