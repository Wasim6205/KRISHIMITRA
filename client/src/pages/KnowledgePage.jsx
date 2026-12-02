import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../lib/api';
import { AppShell } from '../components/layout/AppShell';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { Badge } from '../components/ui/badge';

const CATEGORIES = [
  'All',
  'Crop Care',
  'Pest Prevention',
  'Soil Fertility',
  'Water Management',
  'Sustainability'
];

export function KnowledgePage({ accountOpen, setAccountOpen, servicesOpen, setServicesOpen }) {
  const { slug } = useParams();
  const { lang } = useLanguage();

  const [articles, setArticles] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    if (slug) {
      apiRequest(`/articles/${slug}`)
        .then((res) => {
          if (active) setSelectedArticle(res.data.article);
        })
        .catch(() => {
          if (active) setSelectedArticle(null);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category);
      if (search.trim()) params.set('search', search.trim());
      apiRequest(`/articles?${params.toString()}`)
        .then((res) => {
          if (active) setArticles(res.data.articles || []);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [slug, category, search]);

  return (
    <AppShell
      accountOpen={accountOpen}
      setAccountOpen={setAccountOpen}
      servicesOpen={servicesOpen}
      setServicesOpen={setServicesOpen}
    >
      {slug ? (
        <div className="max-w-3xl space-y-4">
          <Link
            to="/knowledge"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-secondary hover:underline"
          >
            <MaterialIcon name="arrow_back" className="text-[18px]" />
            <span>{lang === 'hi' ? 'सभी लेख देखें' : 'Back to Knowledge Hub'}</span>
          </Link>

          {loading ? (
            <div className="h-48 animate-pulse rounded-xl bg-surface-container-lowest" />
          ) : !selectedArticle ? (
            <div className="rounded-xl bg-surface-container-lowest p-6 text-center text-sm text-on-surface-variant">
              Article not found.
            </div>
          ) : (
            <article className="rounded-xl bg-surface-container-lowest p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{selectedArticle.category}</Badge>
                <Badge variant="outline">{selectedArticle.crop}</Badge>
                <span className="text-xs text-on-surface-variant">{selectedArticle.region}</span>
              </div>

              <h1 className="text-[22px] font-bold text-primary leading-snug">
                {lang === 'hi' && selectedArticle.hiTitle
                  ? selectedArticle.hiTitle
                  : selectedArticle.title}
              </h1>

              <p className="text-sm font-medium text-secondary">
                Reviewed by: {selectedArticle.reviewer}
              </p>

              <div className="whitespace-pre-line text-[15px] leading-relaxed text-on-surface">
                {lang === 'hi' && selectedArticle.hiBody
                  ? selectedArticle.hiBody
                  : selectedArticle.body}
              </div>

              <div className="rounded-xl bg-surface-container-low p-4 space-y-1.5">
                <p className="text-xs font-bold uppercase text-primary">
                  {lang === 'hi' ? 'विश्वसनीय स्रोत' : 'Verified Agricultural Sources'}
                </p>
                {selectedArticle.sources.map((src) => (
                  <p key={src.label} className="text-xs text-on-surface-variant">
                    • {src.label}{' '}
                    {src.url && (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-secondary underline"
                      >
                        Visit source
                      </a>
                    )}
                  </p>
                ))}
              </div>
            </article>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <h1 className="text-[22px] font-bold text-primary">
              {lang === 'hi' ? 'खेती ज्ञान केंद्र' : 'Farming Knowledge Hub'}
            </h1>
            <p className="text-sm text-on-surface-variant">
              {lang === 'hi'
                ? 'ICAR व कृषि विशेषज्ञों द्वारा समीक्षित निःशुल्क खेती मार्गदर्शिका'
                : 'Free, reviewed crop-care, soil, water, and pest prevention guides'}
            </p>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'hi' ? 'फसल या विषय खोजें...' : 'Search wheat, drip, soil...'}
            className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 text-[15px]"
          />

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'bg-primary-container text-on-primary'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-28 animate-pulse rounded-xl bg-surface-container-lowest" />
              ))}
            </div>
          ) : articles.length === 0 ? (
            <div className="rounded-xl bg-surface-container-lowest p-6 text-center text-sm text-on-surface-variant">
              No articles match your search.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {articles.map((art) => (
                <Link
                  key={art.id}
                  to={`/knowledge/${art.slug}`}
                  className="rounded-xl bg-surface-container-lowest p-4 shadow-sm hover:bg-surface-container-low transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge>{art.category}</Badge>
                      <span className="text-xs font-semibold text-secondary">{art.crop}</span>
                    </div>
                    <h2 className="text-[17px] font-bold text-primary leading-snug">
                      {lang === 'hi' && art.hiTitle ? art.hiTitle : art.title}
                    </h2>
                    <p className="text-sm text-on-surface-variant line-clamp-2">
                      {lang === 'hi' && art.hiSummary ? art.hiSummary : art.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-secondary">
                    <span>{art.sources?.[0]?.label}</span>
                    <MaterialIcon name="arrow_forward" className="text-[16px]" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
