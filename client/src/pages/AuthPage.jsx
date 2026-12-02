import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldAlert,
  Sprout,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { detectIdentifierType, loginFormSchema, registerFormSchema } from '../lib/validators';
import { ApiError } from '../lib/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';

function getPasswordChecks(pw = '') {
  return {
    length: pw.length >= 8,
    letter: /[A-Za-z]/.test(pw),
    number: /\d/.test(pw)
  };
}

export function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'login' ? 'login' : 'register';
  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showDemoHelper, setShowDemoHelper] = useState(false);

  const { register: registerUser, login, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'login' || paramMode === 'register') {
      setMode(paramMode);
    }
  }, [searchParams]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const registerForm = useForm({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: '',
      identifier: '',
      password: '',
      preferredLanguage: 'en'
    },
    mode: 'onChange'
  });

  const loginForm = useForm({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      identifier: '',
      password: ''
    }
  });

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setServerError('');
    setSearchParams({ mode: nextMode });
  };

  const activeIdentifier =
    mode === 'register'
      ? registerForm.watch('identifier')
      : loginForm.watch('identifier');

  const detectedType = useMemo(
    () => detectIdentifierType(activeIdentifier),
    [activeIdentifier]
  );

  const regPassword = registerForm.watch('password') || '';
  const pwChecks = useMemo(() => getPasswordChecks(regPassword), [regPassword]);
  const pwScore = [pwChecks.length, pwChecks.letter, pwChecks.number].filter(Boolean).length;

  const onRegisterSubmit = async (values) => {
    setServerError('');
    try {
      await registerUser(values);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          Object.entries(err.fields).forEach(([field, message]) => {
            if (field in values) {
              registerForm.setError(field, { message });
            }
          });
        }
        setServerError(err.message);
      } else {
        setServerError('Unable to reach server. Please make sure the API server is running.');
      }
    }
  };

  const onLoginSubmit = async (values) => {
    setServerError('');
    try {
      await login(values);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError('Unable to reach server. Please make sure the API server is running.');
      }
    }
  };

  const fillDemoAccount = (identifier) => {
    switchMode('login');
    loginForm.setValue('identifier', identifier, { shouldValidate: true });
    loginForm.setValue('password', 'KrishiDemo@2026', { shouldValidate: true });
  };

  return (
    <div className="agri-grid-bg min-h-[calc(100vh-4rem)] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-lg">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="overflow-hidden border-krishi-200 shadow-xl">
            {/* Animated Mode Switcher */}
            <div className="border-b border-border bg-krishi-50/70 p-3">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-white p-1.5 shadow-inner">
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`rounded-lg py-2.5 text-sm font-bold transition-all ${
                    mode === 'register'
                      ? 'bg-krishi-700 text-white shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t.getStarted}
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`rounded-lg py-2.5 text-sm font-bold transition-all ${
                    mode === 'login'
                      ? 'bg-krishi-700 text-white shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t.signIn}
                </button>
              </div>
            </div>

            <CardHeader className="pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-krishi-100 text-krishi-700">
                  <Sprout className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle>
                    {mode === 'register' ? t.registerTitle : t.loginTitle}
                  </CardTitle>
                  <CardDescription>
                    {mode === 'register' ? t.registerSubtitle : t.loginSubtitle}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              {serverError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              <AnimatePresence mode="wait">
                {mode === 'register' ? (
                  <motion.form
                    key="register-form"
                    initial={prefersReducedMotion ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                    className="space-y-4"
                    noValidate
                  >
                    {/* Full Name */}
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-name">{t.fullName}</Label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
                        <Input
                          id="reg-name"
                          placeholder="e.g. Ramesh Verma"
                          className="pl-11"
                          {...registerForm.register('name')}
                        />
                      </div>
                      {registerForm.formState.errors.name && (
                        <p className="text-xs font-medium text-red-600">
                          {registerForm.formState.errors.name.message}
                        </p>
                      )}
                    </div>

                    {/* Identifier (Phone or Email) */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="reg-identifier">{t.identifierLabel}</Label>
                        {detectedType === 'phone' && (
                          <Badge className="text-[11px]">
                            <Phone className="h-3 w-3" /> Valid 10-digit Mobile
                          </Badge>
                        )}
                        {detectedType === 'email' && (
                          <Badge className="text-[11px]">
                            <Mail className="h-3 w-3" /> Valid Email
                          </Badge>
                        )}
                      </div>
                      <div className="relative">
                        {detectedType === 'email' || detectedType === 'typing-email' ? (
                          <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-krishi-700" />
                        ) : (
                          <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
                        )}
                        <Input
                          id="reg-identifier"
                          placeholder={t.identifierPlaceholder}
                          className="pl-11"
                          {...registerForm.register('identifier')}
                        />
                      </div>
                      {registerForm.formState.errors.identifier && (
                        <p className="text-xs font-medium text-red-600">
                          {registerForm.formState.errors.identifier.message}
                        </p>
                      )}
                    </div>

                    {/* Password with strength meter */}
                    <div className="space-y-2">
                      <Label htmlFor="reg-password">{t.passwordLabel}</Label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
                        <Input
                          id="reg-password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="At least 8 chars, 1 letter & 1 number"
                          className="pl-11 pr-12"
                          {...registerForm.register('password')}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>

                      {/* Live interactive strength indicator */}
                      <div className="space-y-1.5">
                        <div className="grid grid-cols-3 gap-1.5">
                          {[1, 2, 3].map((level) => (
                            <div
                              key={level}
                              className={`h-1.5 rounded-full transition-colors ${
                                pwScore >= level
                                  ? pwScore === 3
                                    ? 'bg-krishi-600'
                                    : 'bg-amber-500'
                                  : 'bg-muted'
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-2 text-[11px]">
                          <span
                            className={`inline-flex items-center gap-1 ${
                              pwChecks.length ? 'font-semibold text-krishi-700' : 'text-muted-foreground'
                            }`}
                          >
                            <Check className="h-3 w-3" /> 8+ chars
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 ${
                              pwChecks.letter ? 'font-semibold text-krishi-700' : 'text-muted-foreground'
                            }`}
                          >
                            <Check className="h-3 w-3" /> Letter
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 ${
                              pwChecks.number ? 'font-semibold text-krishi-700' : 'text-muted-foreground'
                            }`}
                          >
                            <Check className="h-3 w-3" /> Number
                          </span>
                        </div>
                      </div>

                      {registerForm.formState.errors.password && (
                        <p className="text-xs font-medium text-red-600">
                          {registerForm.formState.errors.password.message}
                        </p>
                      )}
                    </div>

                    {/* Preferred Language Large Touch Cards */}
                    <div className="space-y-1.5">
                      <Label>{t.languagePrefLabel}</Label>
                      <div className="grid grid-cols-2 gap-2.5">
                        {[
                          { value: 'en', title: 'English', sub: 'Simple clear English' },
                          { value: 'hi', title: 'हिंदी-friendly', sub: 'सरल हिंदी + English' }
                        ].map((opt) => {
                          const selected = registerForm.watch('preferredLanguage') === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                registerForm.setValue('preferredLanguage', opt.value)
                              }
                              className={`rounded-xl border p-3 text-left transition-all ${
                                selected
                                  ? 'border-krishi-700 bg-krishi-50 ring-2 ring-krishi-600/20'
                                  : 'border-border bg-white hover:bg-krishi-50/40'
                              }`}
                            >
                              <span className="block text-sm font-bold text-foreground">
                                {opt.title}
                              </span>
                              <span className="block text-[11px] text-muted-foreground">
                                {opt.sub}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <p className="rounded-xl bg-krishi-50/80 px-3 py-2 text-xs text-krishi-800">
                      Public registration always creates a protected <strong>Farmer</strong> account.
                    </p>

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full"
                      disabled={registerForm.formState.isSubmitting}
                    >
                      {registerForm.formState.isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Creating account...</span>
                        </>
                      ) : (
                        <span>{t.getStarted}</span>
                      )}
                    </Button>
                  </motion.form>
                ) : (
                  <motion.form
                    key="login-form"
                    initial={prefersReducedMotion ? false : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                    className="space-y-4"
                    noValidate
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="login-identifier">{t.identifierLabel}</Label>
                        {detectedType === 'phone' && (
                          <Badge className="text-[11px]">
                            <Phone className="h-3 w-3" /> Mobile
                          </Badge>
                        )}
                        {detectedType === 'email' && (
                          <Badge className="text-[11px]">
                            <Mail className="h-3 w-3" /> Email
                          </Badge>
                        )}
                      </div>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
                        <Input
                          id="login-identifier"
                          placeholder={t.identifierPlaceholder}
                          className="pl-11"
                          {...loginForm.register('identifier')}
                        />
                      </div>
                      {loginForm.formState.errors.identifier && (
                        <p className="text-xs font-medium text-red-600">
                          {loginForm.formState.errors.identifier.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="login-password">{t.passwordLabel}</Label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
                        <Input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Enter your password"
                          className="pl-11 pr-12"
                          {...loginForm.register('password')}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {loginForm.formState.errors.password && (
                        <p className="text-xs font-medium text-red-600">
                          {loginForm.formState.errors.password.message}
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full"
                      disabled={loginForm.formState.isSubmitting}
                    >
                      {loginForm.formState.isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Signing in...</span>
                        </>
                      ) : (
                        <span>{t.signIn}</span>
                      )}
                    </Button>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Collapsible Dev Seed Quick-Fill Helper */}
              <div className="border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setShowDemoHelper((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-xl bg-muted/60 px-3.5 py-2.5 text-xs font-semibold text-muted-foreground hover:bg-muted"
                >
                  <span className="flex items-center gap-1.5">
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-700" />
                    Dev Seed Quick-Fill (after running npm run seed:dev)
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${showDemoHelper ? 'rotate-180' : ''}`}
                  />
                </button>

                {showDemoHelper && (
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => fillDemoAccount('9876543210')}
                      className="rounded-xl border border-krishi-200 bg-krishi-50 p-2 text-center text-xs font-semibold text-krishi-800 hover:bg-krishi-100"
                    >
                      Farmer Demo
                    </button>
                    <button
                      type="button"
                      onClick={() => fillDemoAccount('mentor@krishimitra.demo')}
                      className="rounded-xl border border-amber-200 bg-amber-50 p-2 text-center text-xs font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      Mentor Demo
                    </button>
                    <button
                      type="button"
                      onClick={() => fillDemoAccount('admin@krishimitra.demo')}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-center text-xs font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      Admin Demo
                    </button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
