import React, { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../lib/api';
import { INDIAN_STATES_DISTRICTS } from '../lib/indiaAgriCatalog';
import { AppShell } from '../components/layout/AppShell';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Sheet } from '../components/ui/sheet';

const QUICK_CROPS = ['All', 'Wheat', 'Soybean', 'Onion', 'Tomato', 'Rice (Paddy)', 'Cotton'];

export function MandiPage({ accountOpen, setAccountOpen, servicesOpen, setServicesOpen }) {
  const { lang } = useLanguage();

  const [prices, setPrices] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [crop, setCrop] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');
  const [districtFilter, setDistrictFilter] = useState('');
  const [sourceType, setSourceType] = useState('All');
  const [includeLive, setIncludeLive] = useState(true);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const loadPrices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (crop !== 'All') params.set('crop', crop);
      if (stateFilter !== 'All') params.set('state', stateFilter);
      if (districtFilter.trim()) params.set('district', districtFilter.trim());
      if (sourceType !== 'All') params.set('sourceType', sourceType);
      if (includeLive) params.set('includeLive', 'true');

      const res = await apiRequest(`/mandi-prices?${params.toString()}`);
      setPrices(res.data.prices || []);
      setMeta(res.meta || {});
    } catch (err) {
      setError(err.message || 'Could not load mandi prices.');
    } finally {
      setLoading(false);
    }
  }, [crop, stateFilter, districtFilter, sourceType, includeLive]);

  useEffect(() => {
    loadPrices();
  }, [loadPrices]);

  const featured = prices[0] || null;

  return (
    <AppShell
      accountOpen={accountOpen}
      setAccountOpen={setAccountOpen}
      servicesOpen={servicesOpen}
      setServicesOpen={setServicesOpen}
    >
      <div className="space-y-4">
        {/* Stitch Mandi Header */}
        <section className="flex items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[22px] font-bold text-primary">
                {lang === 'hi' ? 'मंडी दैनिक भाव' : 'All-India Mandi Bhav'}
              </h1>
              {meta.includesOfficialLive ? (
                <Badge>
                  <MaterialIcon name="verified" filled className="text-[13px]" />
                  <span>AGMARKNET Live</span>
                </Badge>
              ) : (
                <Badge variant="harvest">SAMPLE DATA</Badge>
              )}
            </div>
            <p className="text-xs text-on-surface-variant">
              {lang === 'hi'
                ? 'फसल, किस्म, न्यूनतम-अधिकतम दायरा व स्रोत स्पष्ट रूप से चिह्नित'
                : 'Transparent modal, min/max rates, unit, date, and source labels'}
            </p>
          </div>

          <button
            type="button"
            onClick={loadPrices}
            aria-label="Refresh prices"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-container-lowest text-secondary shadow-sm hover:bg-surface-container active:scale-95"
          >
            <MaterialIcon name="sync" className={`text-[20px] ${loading ? 'animate-spin' : ''}`} />
          </button>
        </section>

        {/* Location & Filter Strip */}
        <section className="rounded-xl bg-surface-container-lowest p-3 shadow-sm flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
            <MaterialIcon name="location_on" filled className="text-secondary text-[18px]" />
            <span className="rounded-md bg-surface-container px-2 py-1 text-xs font-semibold text-on-surface">
              {stateFilter === 'All' ? (lang === 'hi' ? 'सभी राज्य' : 'All States') : stateFilter}
            </span>
            {districtFilter && (
              <span className="rounded-md bg-secondary-container px-2 py-1 text-xs font-semibold text-on-secondary-container">
                {districtFilter}
              </span>
            )}
            <label className="ml-1 inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={includeLive}
                onChange={(e) => setIncludeLive(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              <span>data.gov.in Live</span>
            </label>
          </div>

          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-surface-container-high px-3 text-xs font-bold text-primary hover:bg-surface-variant"
          >
            <MaterialIcon name="tune" className="text-[16px]" />
            <span>{lang === 'hi' ? 'फ़िल्टर' : 'Filters'}</span>
          </button>
        </section>

        {/* Horizontal Crop Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {QUICK_CROPS.map((item) => {
            const active = crop === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setCrop(item)}
                className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-primary-container text-on-primary shadow-sm'
                    : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        {error && (
          <div role="alert" className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">
            {error}
          </div>
        )}

        {/* Featured Highlight Card */}
        {!loading && featured && (
          <section className="rounded-xl bg-surface-container-lowest shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-secondary" />
                    <span className="font-label text-[11px] font-bold uppercase tracking-wider text-secondary">
                      {lang === 'hi' ? 'मॉडल मंडी भाव' : 'Modal Price'} • {featured.crop}
                    </span>
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-[28px] font-bold text-primary">
                      ₹{featured.modalPrice}
                    </span>
                    <span className="text-sm text-on-surface-variant">{featured.unit}</span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    {featured.market} ({featured.district}, {featured.state})
                  </p>
                </div>

                <Badge variant={featured.isSample ? 'harvest' : 'default'}>
                  {featured.isSample ? 'SAMPLE DATA' : 'OFFICIAL LIVE'}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-surface-container-low p-3">
                  <span className="font-label text-[11px] text-on-surface-variant">
                    {lang === 'hi' ? 'दैनिक भाव दायरा' : 'Min – Max Range'}
                  </span>
                  <p className="mt-1 text-base font-bold text-on-surface">
                    {featured.minPrice != null && featured.maxPrice != null
                      ? `₹${featured.minPrice} – ₹${featured.maxPrice}`
                      : 'Range unavailable'}
                  </p>
                </div>
                <div className="rounded-lg bg-surface-container-low p-3">
                  <span className="font-label text-[11px] text-on-surface-variant">
                    {lang === 'hi' ? 'प्रजाति व ग्रेड' : 'Variety & Grade'}
                  </span>
                  <p className="mt-1 text-base font-bold text-on-surface truncate">
                    {featured.variety}
                    {featured.gradeVerified && featured.grade ? ` • ${featured.grade}` : ''}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-surface-container px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
              <span className="flex items-center gap-1.5 font-medium">
                <MaterialIcon name="gpp_good" filled className="text-secondary text-[16px]" />
                <span>{featured.sourceRef}</span>
              </span>
              <span>{new Date(featured.recordDate).toLocaleDateString('en-IN')}</span>
            </div>
          </section>
        )}

        {/* Comparison Cards (Mobile) & Table (Desktop) */}
        {loading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-20 animate-pulse rounded-xl bg-surface-container-lowest" />
            ))}
          </div>
        ) : prices.length === 0 ? (
          <div className="rounded-xl bg-surface-container-lowest p-6 text-center text-sm text-on-surface-variant shadow-sm">
            No matching mandi records found for these filters.
          </div>
        ) : (
          <>
            <div className="space-y-2.5 md:hidden">
              {prices.map((row) => (
                <div
                  key={row.id}
                  className="rounded-xl bg-surface-container-lowest p-3.5 shadow-sm space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-primary truncate">
                        {row.crop} • {row.variety}
                      </p>
                      <p className="text-xs text-on-surface-variant truncate">
                        {row.market} ({row.district}, {row.state})
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[16px] font-bold text-primary">₹{row.modalPrice}</p>
                      <p className="text-[11px] text-on-surface-variant">{row.unit}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-surface-container pt-2 text-[11px]">
                    <span className="text-on-surface-variant">
                      Min ₹{row.minPrice ?? '—'} • Max ₹{row.maxPrice ?? '—'} •{' '}
                      {new Date(row.recordDate).toLocaleDateString('en-IN')}
                    </span>
                    <Badge variant={row.isSample ? 'harvest' : 'default'}>
                      {row.isSample ? 'SAMPLE' : row.sourceType.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto rounded-xl bg-surface-container-lowest shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-container-low text-xs font-bold uppercase text-on-surface-variant">
                  <tr>
                    <th className="px-4 py-3">Crop & Variety</th>
                    <th className="px-4 py-3">Market / District</th>
                    <th className="px-4 py-3">Min – Max</th>
                    <th className="px-4 py-3">Modal ({prices[0]?.unit || '₹/Qtl'})</th>
                    <th className="px-4 py-3">Date & Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container">
                  {prices.map((row) => (
                    <tr key={row.id} className="hover:bg-surface-container-low/50">
                      <td className="px-4 py-3">
                        <p className="font-bold text-primary">{row.crop}</p>
                        <p className="text-xs text-on-surface-variant">
                          {row.variety}
                          {row.gradeVerified && row.grade ? ` • ${row.grade}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-on-surface">{row.market}</p>
                        <p className="text-xs text-on-surface-variant">
                          {row.district}, {row.state}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-on-surface-variant">
                        ₹{row.minPrice ?? '—'} – ₹{row.maxPrice ?? '—'}
                      </td>
                      <td className="px-4 py-3 font-bold text-primary">₹{row.modalPrice}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1 items-start">
                          <Badge variant={row.isSample ? 'harvest' : 'default'}>
                            {row.isSample ? 'SAMPLE' : 'OFFICIAL LIVE'}
                          </Badge>
                          <span className="text-[11px] text-on-surface-variant">
                            {new Date(row.recordDate).toLocaleDateString('en-IN')} • {row.sourceRef}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Filter Bottom Sheet */}
      <Sheet
        open={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        title={lang === 'hi' ? 'मंडी फ़िल्टर चुनें' : 'Filter Mandi Prices'}
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-on-surface">State</label>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 text-sm"
            >
              <option value="All">All States</option>
              {Object.keys(INDIAN_STATES_DISTRICTS).map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-on-surface">District</label>
            <input
              type="text"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              placeholder="e.g. Sehore, Nashik"
              className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-on-surface">Source Type</label>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
              className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 text-sm"
            >
              <option value="All">All Sources (Live + Sample)</option>
              <option value="official">Official Live (AGMARKNET)</option>
              <option value="sample">Sample Demo Only</option>
            </select>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setStateFilter('All');
                setDistrictFilter('');
                setSourceType('All');
                setCrop('All');
              }}
            >
              Reset
            </Button>
            <Button className="flex-1" onClick={() => setFilterSheetOpen(false)}>
              Apply Filters
            </Button>
          </div>
        </div>
      </Sheet>
    </AppShell>
  );
}
