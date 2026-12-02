import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ChevronDown, Eye, EyeOff, Loader2, Mail, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { detectIdentifierType, loginFormSchema, registerFormSchema } from '../lib/validators';
import { ApiError } from '../lib/api';
import { Button } from '../components/ui/button';
import { Field, FieldError, FieldLabel } from '../components/ui/field';
import { Input } from '../components/ui/input';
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
  const { lang, t } = useLanguage();
  const navigate = useNavigate();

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
      preferredLanguage: lang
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
        setServerError(
          lang === 'hi'
            ? 'सर्वर से संपर्क नहीं हो सका। कृपया कुछ देर बाद प्रयास करें।'
            : 'Unable to reach server. Please make sure the API server is running.'
        );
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
        setServerError(
          lang === 'hi'
            ? 'सर्वर से संपर्क नहीं हो सका। कृपया कुछ देर बाद प्रयास करें।'
            : 'Unable to reach server. Please make sure the API server is running.'
        );
      }
    }
  };

  const fillDemoAccount = (identifier) => {
    switchMode('login');
    loginForm.setValue('identifier', identifier, { shouldValidate: true });
    loginForm.setValue('password', 'KrishiDemo@2026', { shouldValidate: true });
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#FAF9F5] px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-md">
        <div className="rounded-2xl border border-border bg-white p-5 sm:p-6 space-y-5">
          {/* Mode Switch */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#FAF9F5] p-1 border border-border">
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`min-h-[44px] rounded-lg px-2 text-sm font-bold transition-colors ${
                mode === 'register'
                  ? 'bg-[#15583F] text-white'
                  : 'text-muted-foreground hover:text-[#18251E]'
              }`}
            >
              {t.getStarted}
            </button>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`min-h-[44px] rounded-lg px-2 text-sm font-bold transition-colors ${
                mode === 'login'
                  ? 'bg-[#15583F] text-white'
                  : 'text-muted-foreground hover:text-[#18251E]'
              }`}
            >
              {t.signIn}
            </button>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-bold text-[#18251E]">
              {mode === 'register' ? t.registerTitle : t.loginTitle}
            </h1>
            <p className="text-sm text-muted-foreground">
              {mode === 'register' ? t.registerSubtitle : t.loginSubtitle}
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-800"
            >
              {serverError}
            </div>
          )}

          {mode === 'register' ? (
            <form
              onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
              className="space-y-4"
              noValidate
            >
              <Field>
                <FieldLabel htmlFor="reg-name" required>
                  {t.fullName}
                </FieldLabel>
                <Input
                  id="reg-name"
                  placeholder={lang === 'hi' ? 'जैसे रमेश वर्मा' : 'e.g. Ramesh Verma'}
                  aria-invalid={Boolean(registerForm.formState.errors.name)}
                  {...registerForm.register('name')}
                />
                <FieldError message={registerForm.formState.errors.name?.message} />
              </Field>

              <Field>
                <div className="flex items-center justify-between gap-2">
                  <FieldLabel htmlFor="reg-identifier" required>
                    {t.identifierLabel}
                  </FieldLabel>
                  {detectedType === 'phone' && (
                    <Badge variant="outline" className="text-[11px]">
                      <Phone className="h-3 w-3 text-[#15583F]" /> Valid 10-digit Mobile
                    </Badge>
                  )}
                  {detectedType === 'email' && (
                    <Badge variant="outline" className="text-[11px]">
                      <Mail className="h-3 w-3 text-[#15583F]" /> Valid Email
                    </Badge>
                  )}
                </div>
                <Input
                  id="reg-identifier"
                  placeholder={t.identifierPlaceholder}
                  aria-invalid={Boolean(registerForm.formState.errors.identifier)}
                  {...registerForm.register('identifier')}
                />
                <FieldError message={registerForm.formState.errors.identifier?.message} />
              </Field>

              <Field>
                <FieldLabel htmlFor="reg-password" required>
                  {t.passwordLabel}
                </FieldLabel>
                <div className="relative">
                  <Input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder={
                      lang === 'hi'
                        ? 'कम से कम 8 अक्षर, 1 अक्षर व 1 अंक'
                        : 'At least 8 chars, 1 letter & 1 number'
                    }
                    className="pr-12"
                    aria-invalid={Boolean(registerForm.formState.errors.password)}
                    {...registerForm.register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2 flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-[#FAF9F5]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <div className="flex flex-wrap gap-3 pt-1 text-xs">
                  <span
                    className={`inline-flex items-center gap-1 ${
                      pwChecks.length ? 'font-semibold text-[#15583F]' : 'text-muted-foreground'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" /> 8+ chars
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      pwChecks.letter ? 'font-semibold text-[#15583F]' : 'text-muted-foreground'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" /> Letter
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      pwChecks.number ? 'font-semibold text-[#15583F]' : 'text-muted-foreground'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" /> Number
                  </span>
                </div>

                <FieldError message={registerForm.formState.errors.password?.message} />
              </Field>

              <Field>
                <FieldLabel>{t.languagePrefLabel}</FieldLabel>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { value: 'en', title: 'English' },
                    { value: 'hi', title: 'हिन्दी' }
                  ].map((opt) => {
                    const selected = registerForm.watch('preferredLanguage') === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => registerForm.setValue('preferredLanguage', opt.value)}
                        className={`min-h-[48px] rounded-xl border text-sm font-bold transition-colors ${
                          selected
                            ? 'border-[#15583F] bg-[#E3EEE7] text-[#15583F]'
                            : 'border-border bg-white text-[#18251E]'
                        }`}
                      >
                        {opt.title}
                      </button>
                    );
                  })}
                </div>
              </Field>

              <Button
                type="submit"
                className="w-full"
                disabled={registerForm.formState.isSubmitting}
              >
                {registerForm.formState.isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{lang === 'hi' ? 'खाता बन रहा है...' : 'Creating account...'}</span>
                  </>
                ) : (
                  <span>{t.getStarted}</span>
                )}
              </Button>
            </form>
          ) : (
            <form
              onSubmit={loginForm.handleSubmit(onLoginSubmit)}
              className="space-y-4"
              noValidate
            >
              <Field>
                <FieldLabel htmlFor="login-identifier" required>
                  {t.identifierLabel}
                </FieldLabel>
                <Input
                  id="login-identifier"
                  placeholder={t.identifierPlaceholder}
                  aria-invalid={Boolean(loginForm.formState.errors.identifier)}
                  {...loginForm.register('identifier')}
                />
                <FieldError message={loginForm.formState.errors.identifier?.message} />
              </Field>

              <Field>
                <FieldLabel htmlFor="login-password" required>
                  {t.passwordLabel}
                </FieldLabel>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder={lang === 'hi' ? 'अपना पासवर्ड दर्ज करें' : 'Enter your password'}
                    className="pr-12"
                    aria-invalid={Boolean(loginForm.formState.errors.password)}
                    {...loginForm.register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2 flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-[#FAF9F5]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <FieldError message={loginForm.formState.errors.password?.message} />
              </Field>

              <Button
                type="submit"
                className="w-full"
                disabled={loginForm.formState.isSubmitting}
              >
                {loginForm.formState.isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{lang === 'hi' ? 'लॉग इन हो रहा है...' : 'Signing in...'}</span>
                  </>
                ) : (
                  <span>{t.signIn}</span>
                )}
              </Button>
            </form>
          )}

          {/* Unobtrusive Seed Demo Account Quick-Fill */}
          <div className="border-t border-border pt-3">
            <button
              type="button"
              onClick={() => setShowDemoHelper((prev) => !prev)}
              className="flex w-full items-center justify-between py-1 text-xs font-semibold text-muted-foreground hover:text-[#18251E]"
            >
              <span>{lang === 'hi' ? 'डेमो खाता भरें' : 'Use demo account'}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showDemoHelper ? 'rotate-180' : ''}`}
              />
            </button>

            {showDemoHelper && (
              <div className="mt-2 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemoAccount('9876543210')}
                  className="min-h-[38px] rounded-lg border border-border bg-[#FAF9F5] px-2 text-xs font-semibold text-[#18251E] hover:bg-[#F3F7F4]"
                >
                  Farmer
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('mentor@krishimitra.demo')}
                  className="min-h-[38px] rounded-lg border border-border bg-[#FAF9F5] px-2 text-xs font-semibold text-[#18251E] hover:bg-[#F3F7F4]"
                >
                  Mentor
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('admin@krishimitra.demo')}
                  className="min-h-[38px] rounded-lg border border-border bg-[#FAF9F5] px-2 text-xs font-semibold text-[#18251E] hover:bg-[#F3F7F4]"
                >
                  Admin
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
