import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle2, Loader2, Plus, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import {
  INDIAN_STATES_DISTRICTS,
  IRRIGATION_OPTIONS,
  POPULAR_CROPS
} from '../lib/indiaAgriCatalog';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/button';
import { Field, FieldError, FieldLabel } from '../components/ui/field';
import { Input } from '../components/ui/input';

export function FarmerProfilePage({
  accountOpen,
  setAccountOpen,
  servicesOpen,
  setServicesOpen
}) {
  const { lang, setLang, t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');

  const [stateName, setStateName] = useState('Madhya Pradesh');
  const [district, setDistrict] = useState('');
  const [villageOrBlock, setVillageOrBlock] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('en');
  const [crops, setCrops] = useState([]);
  const [customCrop, setCustomCrop] = useState('');
  const [farmSizeAcres, setFarmSizeAcres] = useState('');
  const [irrigationType, setIrrigationType] = useState('');

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest('/farmer/profile');
        if (!active) return;
        const { profile, preferredLanguage: userLang } = res.data;
        if (profile) {
          setStateName(profile.state);
          setDistrict(profile.district);
          setVillageOrBlock(profile.villageOrBlock || '');
          setPreferredLanguage(profile.preferredLanguage || 'en');
          setCrops(profile.crops || []);
          setFarmSizeAcres(profile.farmSizeAcres != null ? String(profile.farmSizeAcres) : '');
          setIrrigationType(profile.irrigationType || '');
        } else {
          setPreferredLanguage(userLang || 'en');
        }
      } catch (err) {
        if (!active) return;
        setError(
          err.message ||
            (lang === 'hi'
              ? 'प्रोफ़ाइल लोड नहीं हो सकी। कृपया दोबारा प्रयास करें।'
              : 'Could not load your farm profile. Please try again.')
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [lang]);

  const districtSuggestions = useMemo(
    () => INDIAN_STATES_DISTRICTS[stateName] || [],
    [stateName]
  );

  const toggleCrop = (cropName) => {
    setSuccessMsg('');
    setFieldErrors((prev) => ({ ...prev, crops: undefined }));
    setCrops((prev) => {
      const exists = prev.some((c) => c.toLowerCase() === cropName.toLowerCase());
      if (exists) {
        return prev.filter((c) => c.toLowerCase() !== cropName.toLowerCase());
      }
      if (prev.length >= 15) return prev;
      return [...prev, cropName];
    });
  };

  const addCustomCrop = () => {
    const trimmed = customCrop.trim();
    if (trimmed.length < 2) return;
    if (!crops.some((c) => c.toLowerCase() === trimmed.toLowerCase()) && crops.length < 15) {
      setCrops((prev) => [...prev, trimmed]);
      setFieldErrors((prev) => ({ ...prev, crops: undefined }));
    }
    setCustomCrop('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSuccessMsg('');

    const nextErrors = {};
    if (!stateName.trim() || stateName.trim().length < 2) {
      nextErrors.state =
        lang === 'hi' ? 'अपना राज्य चुनें' : 'Select or enter your state';
    }
    if (!district.trim() || district.trim().length < 2) {
      nextErrors.district =
        lang === 'hi' ? 'अपना ज़िला चुनें या लिखें' : 'Select or enter your district';
    }
    if (crops.length === 0) {
      nextErrors.crops =
        lang === 'hi' ? 'कम से कम 1 फसल चुनें' : 'Select at least 1 crop you cultivate';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      const parsedSize = farmSizeAcres.trim() ? Number(farmSizeAcres.trim()) : null;
      const res = await apiRequest('/farmer/profile', {
        method: 'PATCH',
        body: {
          state: stateName.trim(),
          district: district.trim(),
          villageOrBlock: villageOrBlock.trim(),
          preferredLanguage,
          crops,
          farmSizeAcres: Number.isFinite(parsedSize) && parsedSize > 0 ? parsedSize : null,
          irrigationType
        }
      });

      const saved = res.data.profile;
      setCrops(saved.crops);
      setLang(saved.preferredLanguage);
      setSuccessMsg(
        lang === 'hi'
          ? 'आपकी फसल और जिला प्रोफ़ाइल सहेज ली गई है।'
          : 'Your crop and district profile has been saved.'
      );
    } catch (err) {
      if (err.fields) setFieldErrors(err.fields);
      setError(
        err.message ||
          (lang === 'hi' ? 'प्रोफ़ाइल सहेजी नहीं जा सकी।' : 'Failed to save profile.')
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      accountOpen={accountOpen}
      setAccountOpen={setAccountOpen}
      servicesOpen={servicesOpen}
      setServicesOpen={setServicesOpen}
    >
      <div className="max-w-2xl space-y-5">
        <div className="flex items-center justify-between">
          <Link
            to="/dashboard"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#15583F] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.backHome}</span>
          </Link>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[#18251E]">
            {lang === 'hi' ? 'मेरी फसल और ज़िला प्रोफ़ाइल' : 'My Crop & District Profile'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {lang === 'hi'
              ? 'अपना राज्य, ज़िला और फसलें चुनें ताकि सलाह और भाव आपके खेत के अनुसार हों।'
              : 'Select your state, district, and crops to personalize advice and mandi prices.'}
          </p>
        </div>

        {loading ? (
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-white p-6">
            <Loader2 className="h-5 w-5 animate-spin text-[#15583F]" />
            <span className="text-sm font-medium text-muted-foreground">
              {lang === 'hi' ? 'प्रोफ़ाइल लोड हो रही है...' : 'Loading profile...'}
            </span>
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="space-y-6 rounded-xl bg-surface-container-lowest p-5 sm:p-6 shadow-sm"
            noValidate
          >
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-800"
              >
                {error}
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C5DEC9] bg-[#F3F7F4] p-3.5 text-sm font-semibold text-[#15583F]"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{successMsg}</span>
                </span>
                <Link to="/dashboard" className="underline">
                  {t.backHome}
                </Link>
              </div>
            )}

            {/* State & District */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="profile-state" required>
                  {lang === 'hi' ? 'राज्य (State)' : 'State'}
                </FieldLabel>
                <select
                  id="profile-state"
                  value={stateName}
                  onChange={(e) => {
                    setStateName(e.target.value);
                    setDistrict('');
                    setFieldErrors((p) => ({ ...p, state: undefined }));
                  }}
                  className="flex h-12 w-full rounded-xl border border-input bg-white px-4 text-base text-[#18251E]"
                >
                  {Object.keys(INDIAN_STATES_DISTRICTS).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <FieldError message={fieldErrors.state} />
              </Field>

              <Field>
                <FieldLabel htmlFor="profile-district" required>
                  {lang === 'hi' ? 'ज़िला (District)' : 'District'}
                </FieldLabel>
                <Input
                  id="profile-district"
                  list="district-suggestions"
                  placeholder={lang === 'hi' ? 'ज़िला चुनें या लिखें' : 'Select or type district'}
                  value={district}
                  onChange={(e) => {
                    setDistrict(e.target.value);
                    setFieldErrors((p) => ({ ...p, district: undefined }));
                  }}
                  aria-invalid={Boolean(fieldErrors.district)}
                />
                <datalist id="district-suggestions">
                  {districtSuggestions.map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
                <FieldError message={fieldErrors.district} />
              </Field>
            </div>

            {districtSuggestions.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground">
                  {lang === 'hi' ? `${stateName} के प्रमुख ज़िले:` : `Quick select in ${stateName}:`}
                </p>
                <div className="flex flex-wrap gap-2">
                  {districtSuggestions.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setDistrict(d);
                        setFieldErrors((p) => ({ ...p, district: undefined }));
                      }}
                      className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                        district === d
                          ? 'border-[#15583F] bg-[#15583F] text-white'
                          : 'border-border bg-[#FAF9F5] text-[#18251E] hover:bg-[#F3F7F4]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Crops */}
            <Field>
              <div className="flex items-center justify-between">
                <FieldLabel required>
                  {lang === 'hi' ? 'आपकी फसलें' : 'Crops You Cultivate'}
                </FieldLabel>
                <span className="text-xs font-semibold text-muted-foreground">
                  {crops.length} / 15
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {POPULAR_CROPS.map((crop) => {
                  const active = crops.some(
                    (c) => c.toLowerCase() === crop.name.toLowerCase()
                  );
                  return (
                    <button
                      key={crop.name}
                      type="button"
                      onClick={() => toggleCrop(crop.name)}
                      className={`flex min-h-[52px] items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#15583F] bg-[#15583F] text-white'
                          : 'border-border bg-white text-[#18251E] hover:bg-[#FAF9F5]'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block truncate text-sm font-bold">
                          {lang === 'hi' ? crop.hi : crop.name}
                        </span>
                        <span
                          className={`block truncate text-xs ${
                            active ? 'text-white/80' : 'text-muted-foreground'
                          }`}
                        >
                          {lang === 'hi' ? crop.name : crop.hi}
                        </span>
                      </div>
                      {active && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 pt-1">
                <Input
                  placeholder={
                    lang === 'hi'
                      ? 'अन्य फसल जोड़ें (जैसे हल्दी, केला)'
                      : 'Add another crop (e.g. Turmeric)'
                  }
                  value={customCrop}
                  onChange={(e) => setCustomCrop(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomCrop();
                    }
                  }}
                />
                <Button type="button" variant="outline" onClick={addCustomCrop}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'जोड़ें' : 'Add'}</span>
                </Button>
              </div>

              {crops.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {crops.map((crop) => (
                    <span
                      key={crop}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-[#FAF9F5] px-3 py-1.5 text-sm font-semibold text-[#18251E]"
                    >
                      <span>{crop}</span>
                      <button
                        type="button"
                        onClick={() => toggleCrop(crop)}
                        aria-label={`Remove ${crop}`}
                        className="rounded p-0.5 text-muted-foreground hover:text-red-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <FieldError message={fieldErrors.crops} />
            </Field>

            {/* Optional Farm Details */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="profile-village">
                  {lang === 'hi' ? 'गाँव / ब्लॉक (वैकल्पिक)' : 'Village / Block (Optional)'}
                </FieldLabel>
                <Input
                  id="profile-village"
                  placeholder={lang === 'hi' ? 'जैसे आष्टा ब्लॉक' : 'e.g. Ashta Block'}
                  value={villageOrBlock}
                  onChange={(e) => setVillageOrBlock(e.target.value)}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="profile-acres">
                  {lang === 'hi' ? 'खेत का क्षेत्रफल (एकड़)' : 'Farm Size in Acres (Optional)'}
                </FieldLabel>
                <Input
                  id="profile-acres"
                  type="number"
                  step="0.1"
                  min="0.1"
                  placeholder="4.5"
                  value={farmSizeAcres}
                  onChange={(e) => setFarmSizeAcres(e.target.value)}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="profile-irrigation">
                  {lang === 'hi' ? 'सिंचाई का स्रोत (वैकल्पिक)' : 'Irrigation Source (Optional)'}
                </FieldLabel>
                <select
                  id="profile-irrigation"
                  value={irrigationType}
                  onChange={(e) => setIrrigationType(e.target.value)}
                  className="flex h-12 w-full rounded-xl border border-input bg-white px-4 text-base text-[#18251E]"
                >
                  <option value="">
                    {lang === 'hi' ? 'चुनें (वैकल्पिक)' : 'Select source'}
                  </option>
                  {IRRIGATION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {lang === 'hi' ? opt.hi : opt.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field>
                <FieldLabel>{t.languagePrefLabel}</FieldLabel>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'en', label: 'English' },
                    { value: 'hi', label: 'हिन्दी' }
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPreferredLanguage(opt.value)}
                      className={`min-h-[48px] rounded-xl border text-sm font-bold transition-colors ${
                        preferredLanguage === opt.value
                          ? 'border-[#15583F] bg-[#E3EEE7] text-[#15583F]'
                          : 'border-border bg-white text-[#18251E]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </Field>
            </div>

            <div className="pt-2">
              <Button type="submit" className="w-full sm:w-auto" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{lang === 'hi' ? 'सहेज रहे हैं...' : 'Saving...'}</span>
                  </>
                ) : (
                  <span>{t.saveProfileBtn}</span>
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}
