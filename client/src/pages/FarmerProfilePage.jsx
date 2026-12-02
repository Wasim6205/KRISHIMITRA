import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Droplets,
  Loader2,
  MapPin,
  Plus,
  Sprout,
  Tractor,
  X
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import {
  INDIAN_STATES_DISTRICTS,
  IRRIGATION_OPTIONS,
  POPULAR_CROPS
} from '../lib/indiaAgriCatalog';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

export function FarmerProfilePage() {
  const { lang, setLang } = useLanguage();
  const prefersReducedMotion = useReducedMotion();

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
        setError(err.message || 'Could not load your farm profile.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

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
      nextErrors.state = 'Select or enter your state';
    }
    if (!district.trim() || district.trim().length < 2) {
      nextErrors.district = 'Select or enter your district';
    }
    if (crops.length === 0) {
      nextErrors.crops = 'Select at least 1 crop you cultivate';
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
          ? 'आपकी फसल और जिला प्रोफ़ाइल सुरक्षित कर ली गई है!'
          : 'Your crop and district profile has been saved!'
      );
    } catch (err) {
      if (err.fields) setFieldErrors(err.fields);
      setError(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="h-8 w-8 animate-spin text-krishi-700" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading your Crop & District Profile...
        </p>
      </div>
    );
  }

  return (
    <div className="agri-grid-bg min-h-[calc(100vh-4rem)] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/dashboard">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Workspace</span>
            </Button>
          </Link>
          <Badge>Slice 2 • Live Farm Profile</Badge>
        </div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-krishi-200 shadow-lg">
            <CardHeader className="border-b border-border/70 bg-krishi-50/70">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-krishi-700 text-white">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl">
                    {lang === 'hi' ? 'मेरी फसल और जिला प्रोफ़ाइल' : 'My Crop & District Profile'}
                  </CardTitle>
                  <CardDescription>
                    {lang === 'hi'
                      ? 'सही मंडी भाव, फसल सलाह और फसल लॉट प्रकाशन के लिए अपना जिला और फसलें चुनें।'
                      : 'Set your state, district, and cultivated crops to personalize advice, mandi prices, and future crop lot listings.'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-6">
              <form onSubmit={handleSave} className="space-y-6" noValidate>
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {successMsg && (
                  <div
                    role="status"
                    className="flex items-center gap-2.5 rounded-xl border border-krishi-300 bg-krishi-50 p-3.5 text-sm font-semibold text-krishi-900"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-krishi-700" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {/* State & District */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-state">State (राज्य) *</Label>
                    <select
                      id="profile-state"
                      value={stateName}
                      onChange={(e) => {
                        setStateName(e.target.value);
                        setDistrict('');
                        setFieldErrors((p) => ({ ...p, state: undefined }));
                      }}
                      className="flex h-12 w-full rounded-xl border border-input bg-white px-4 text-base text-foreground shadow-sm"
                    >
                      {Object.keys(INDIAN_STATES_DISTRICTS).map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.state && (
                      <p className="text-xs font-medium text-red-600">{fieldErrors.state}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="profile-district">District (ज़िला) *</Label>
                    <Input
                      id="profile-district"
                      list="district-suggestions"
                      placeholder="Select or type your district"
                      value={district}
                      onChange={(e) => {
                        setDistrict(e.target.value);
                        setFieldErrors((p) => ({ ...p, district: undefined }));
                      }}
                    />
                    <datalist id="district-suggestions">
                      {districtSuggestions.map((d) => (
                        <option key={d} value={d} />
                      ))}
                    </datalist>
                    {fieldErrors.district && (
                      <p className="text-xs font-medium text-red-600">{fieldErrors.district}</p>
                    )}
                  </div>
                </div>

                {/* Quick District Chips */}
                {districtSuggestions.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Quick select district in {stateName}:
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
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                            district === d
                              ? 'border-krishi-700 bg-krishi-700 text-white shadow-sm'
                              : 'border-border bg-white text-foreground hover:bg-krishi-50'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interactive Crop Picker */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label className="flex items-center gap-1.5">
                      <Sprout className="h-4 w-4 text-krishi-700" />
                      <span>Crops You Cultivate (आपकी फसलें) *</span>
                    </Label>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {crops.length} / 15 selected
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                    {POPULAR_CROPS.map((crop) => {
                      const active = crops.some(
                        (c) => c.toLowerCase() === crop.name.toLowerCase()
                      );
                      return (
                        <button
                          key={crop.name}
                          type="button"
                          onClick={() => toggleCrop(crop.name)}
                          className={`flex items-center justify-between rounded-xl border p-3 text-left transition-all ${
                            active
                              ? 'border-krishi-700 bg-krishi-700 text-white shadow-sm'
                              : 'border-border bg-white hover:border-krishi-400 hover:bg-krishi-50/60'
                          }`}
                        >
                          <div>
                            <span className="block text-sm font-bold leading-tight">
                              {crop.name}
                            </span>
                            <span
                              className={`mt-0.5 block text-[11px] ${
                                active ? 'text-emerald-100' : 'text-muted-foreground'
                              }`}
                            >
                              {crop.hi} • {crop.season}
                            </span>
                          </div>
                          {active && <Check className="h-4 w-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Crop Add */}
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add another crop (e.g. Turmeric, Banana)"
                      value={customCrop}
                      onChange={(e) => setCustomCrop(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCustomCrop();
                        }
                      }}
                    />
                    <Button type="button" variant="secondary" onClick={addCustomCrop}>
                      <Plus className="h-4 w-4" />
                      <span>Add</span>
                    </Button>
                  </div>

                  {/* Selected Crop Chips */}
                  {crops.length > 0 && (
                    <div className="flex flex-wrap gap-2 rounded-xl bg-krishi-50/80 p-3">
                      {crops.map((crop) => (
                        <span
                          key={crop}
                          className="inline-flex items-center gap-1.5 rounded-full border border-krishi-300 bg-white px-3 py-1 text-xs font-bold text-krishi-900 shadow-xs"
                        >
                          <span>{crop}</span>
                          <button
                            type="button"
                            onClick={() => toggleCrop(crop)}
                            aria-label={`Remove ${crop}`}
                            className="rounded-full p-0.5 text-muted-foreground hover:bg-red-50 hover:text-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {fieldErrors.crops && (
                    <p className="text-xs font-medium text-red-600">{fieldErrors.crops}</p>
                  )}
                </div>

                {/* Optional Farm Details */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-village">Village / Block (Optional)</Label>
                    <Input
                      id="profile-village"
                      placeholder="e.g. Ashta Block"
                      value={villageOrBlock}
                      onChange={(e) => setVillageOrBlock(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="profile-acres" className="flex items-center gap-1.5">
                      <Tractor className="h-4 w-4 text-krishi-700" />
                      <span>Farm Size in Acres (Optional)</span>
                    </Label>
                    <Input
                      id="profile-acres"
                      type="number"
                      step="0.1"
                      min="0.1"
                      placeholder="e.g. 4.5"
                      value={farmSizeAcres}
                      onChange={(e) => setFarmSizeAcres(e.target.value)}
                    />
                  </div>
                </div>

                {/* Irrigation & Language */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-irrigation" className="flex items-center gap-1.5">
                      <Droplets className="h-4 w-4 text-krishi-700" />
                      <span>Primary Irrigation (Optional)</span>
                    </Label>
                    <select
                      id="profile-irrigation"
                      value={irrigationType}
                      onChange={(e) => setIrrigationType(e.target.value)}
                      className="flex h-12 w-full rounded-xl border border-input bg-white px-4 text-base text-foreground shadow-sm"
                    >
                      <option value="">Select irrigation source</option>
                      {IRRIGATION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label} ({opt.hi})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Preferred Language</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { value: 'en', label: 'English' },
                        { value: 'hi', label: 'हिंदी-friendly' }
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setPreferredLanguage(opt.value)}
                          className={`h-12 rounded-xl border text-sm font-bold transition-all ${
                            preferredLanguage === opt.value
                              ? 'border-krishi-700 bg-krishi-50 text-krishi-900 ring-2 ring-krishi-600/20'
                              : 'border-border bg-white hover:bg-krishi-50/40'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
                  <Button type="submit" size="lg" disabled={saving}>
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Saving Profile...</span>
                      </>
                    ) : (
                      <span>Save Crop & District Profile</span>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
