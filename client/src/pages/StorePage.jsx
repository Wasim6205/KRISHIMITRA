import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../lib/api';
import { AppShell } from '../components/layout/AppShell';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { Badge } from '../components/ui/badge';

const CROP_FILTERS = ['All', 'Wheat', 'Tomato', 'Onion', 'Rice (Paddy)', 'Cotton', 'Soybean'];

export function StorePage({ accountOpen, setAccountOpen, servicesOpen, setServicesOpen }) {
  const { lang } = useLanguage();
  const [products, setProducts] = useState([]);
  const [crop, setCrop] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (crop !== 'All') params.set('crop', crop);
    if (search.trim()) params.set('search', search.trim());
    apiRequest(`/products?${params.toString()}`)
      .then((res) => {
        if (active) setProducts(res.data.products || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [crop, search]);

  return (
    <AppShell
      accountOpen={accountOpen}
      setAccountOpen={setAccountOpen}
      servicesOpen={servicesOpen}
      setServicesOpen={setServicesOpen}
    >
      <div className="space-y-4">
        <div>
          <h1 className="text-[22px] font-bold text-primary">
            {lang === 'hi' ? 'फसल सुरक्षा स्टोर' : 'Crop Protection Store'}
          </h1>
          <p className="text-sm text-on-surface-variant">
            {lang === 'hi'
              ? 'फसल और रोग के अनुसार सत्यापित उत्पाद, सक्रिय घटक व सुरक्षा सावधानियाँ'
              : 'Discover products matched to verified crop & target combinations with safety labels'}
          </p>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product, active ingredient, or pest/disease..."
          className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 text-[15px]"
        />

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CROP_FILTERS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCrop(c)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold ${
                crop === c
                  ? 'bg-primary-container text-on-primary'
                  : 'bg-surface-container text-on-surface-variant'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="h-40 animate-pulse rounded-xl bg-surface-container-lowest" />
        ) : products.length === 0 ? (
          <div className="rounded-xl bg-surface-container-lowest p-6 text-center text-sm text-on-surface-variant">
            No verified products found for this filter.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {products.map((p) => (
              <div
                key={p.id}
                className="rounded-xl bg-surface-container-lowest shadow-sm overflow-hidden flex flex-col justify-between"
              >
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-secondary">{p.manufacturer}</p>
                      <h2 className="text-[17px] font-bold text-primary leading-snug">{p.name}</h2>
                    </div>
                    <Badge variant="harvest">{p.toxicityLabel}</Badge>
                  </div>

                  <div className="rounded-lg bg-surface-container-low p-3 text-xs space-y-1">
                    <p>
                      <strong>Active Ingredient:</strong> {p.activeIngredient} ({p.formulation})
                    </p>
                    <p>
                      <strong>Approved Crops:</strong> {p.approvedCrops.join(', ')}
                    </p>
                    <p>
                      <strong>Approved Targets:</strong> {p.approvedTargets.join(', ')}
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs text-on-surface-variant">
                    <p>
                      <strong className="text-on-surface">Verified Usage:</strong> {p.verifiedUsage}
                    </p>
                    <p>
                      <strong className="text-error">Safety Precautions:</strong> {p.precautions}
                    </p>
                  </div>
                </div>

                <div className="bg-surface-container px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-on-surface">{p.sellerName}</p>
                    <p className="text-on-surface-variant">{p.sellerLocation} • {p.verificationEvidence}</p>
                  </div>
                  <a
                    href={p.purchaseLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-primary-container px-3 py-2 font-semibold text-on-primary"
                  >
                    <span>Verified Reference</span>
                    <MaterialIcon name="open_in_new" className="text-[14px]" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
