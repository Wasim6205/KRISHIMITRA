import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../lib/api';
import { AppShell } from '../components/layout/AppShell';
import { CropPhotoPicker } from '../components/ui/CropPhotoPicker';
import { ProtectedImage } from '../components/ui/ProtectedImage';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Sheet } from '../components/ui/sheet';

export function BiddingPage({
  accountOpen,
  setAccountOpen,
  servicesOpen,
  setServicesOpen
}) {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isFarmer = user.role === 'farmer';

  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLotDetail, setSelectedLotDetail] = useState(null);
  const [bids, setBids] = useState([]);
  const [error, setError] = useState('');

  // Farmer: Publish Lot Sheet
  const [publishOpen, setPublishOpen] = useState(false);
  const [crop, setCrop] = useState('Wheat');
  const [variety, setVariety] = useState('');
  const [quantity, setQuantity] = useState('10');
  const [unit, setUnit] = useState('Quintal');
  const [stateName, setStateName] = useState('Madhya Pradesh');
  const [district, setDistrict] = useState('Sehore');
  const [qualityDescription, setQualityDescription] = useState('');
  const [closingHours, setClosingHours] = useState('48');
  const [images, setImages] = useState([]);
  const [publishing, setPublishing] = useState(false);

  // Farmer: Accept Confirmation Dialog
  const [confirmBid, setConfirmBid] = useState(null);
  const [accepting, setAccepting] = useState(false);

  // Buyer: Place Bid Form
  const [bidPrice, setBidPrice] = useState('');
  const [bidTerms, setBidTerms] = useState('');
  const [placingBid, setPlacingBid] = useState(false);

  const loadLots = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const scope = isFarmer ? 'mine' : 'open';
      const res = await apiRequest(`/crop-lots?scope=${scope}`);
      setLots(res.data.lots || []);
    } catch (err) {
      setError(err.message || 'Could not load crop lots.');
    } finally {
      setLoading(false);
    }
  }, [isFarmer]);

  useEffect(() => {
    if (isFarmer) {
      apiRequest('/farmer/profile')
        .then((res) => {
          const p = res.data.profile;
          if (p) {
            if (p.crops?.[0]) setCrop(p.crops[0]);
            if (p.state) setStateName(p.state);
            if (p.district) setDistrict(p.district);
          }
        })
        .catch(() => {});
    }
    loadLots();
  }, [isFarmer, loadLots]);

  const openLot = async (lotId) => {
    setError('');
    try {
      const [detailRes, bidsRes] = await Promise.all([
        apiRequest(`/crop-lots/${lotId}`),
        apiRequest(`/crop-lots/${lotId}/bids`).catch(() => ({ data: { bids: [] } }))
      ]);
      setSelectedLotDetail(detailRes.data);
      setBids(bidsRes.data.bids || []);
    } catch (err) {
      setError(err.message || 'Could not load lot details.');
    }
  };

  const handlePublishLot = async (e) => {
    e.preventDefault();
    setError('');
    setPublishing(true);
    try {
      const hours = Math.max(Number(closingHours) || 24, 1);
      const closingAt = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
      const res = await apiRequest('/crop-lots', {
        method: 'POST',
        body: {
          crop: crop.trim(),
          variety: variety.trim(),
          quantity: Number(quantity),
          unit,
          state: stateName.trim(),
          district: district.trim(),
          qualityDescription: qualityDescription.trim(),
          imageIds: images.map((i) => i.id),
          closingAt
        }
      });
      setPublishOpen(false);
      setQualityDescription('');
      setImages([]);
      await loadLots();
      await openLot(res.data.lot.id);
    } catch (err) {
      setError(err.message || 'Could not publish lot.');
    } finally {
      setPublishing(false);
    }
  };

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    if (!selectedLotDetail) return;
    setError('');
    setPlacingBid(true);
    try {
      await apiRequest(`/crop-lots/${selectedLotDetail.lot.id}/bids`, {
        method: 'POST',
        body: {
          pricePerUnit: Number(bidPrice),
          terms: bidTerms.trim()
        }
      });
      setBidPrice('');
      setBidTerms('');
      await openLot(selectedLotDetail.lot.id);
    } catch (err) {
      setError(err.message || 'Could not submit bid.');
    } finally {
      setPlacingBid(false);
    }
  };

  const handleConfirmAccept = async () => {
    if (!selectedLotDetail || !confirmBid) return;
    setAccepting(true);
    setError('');
    try {
      await apiRequest(`/crop-lots/${selectedLotDetail.lot.id}/accept`, {
        method: 'POST',
        body: { bidId: confirmBid.id }
      });
      setConfirmBid(null);
      await loadLots();
      await openLot(selectedLotDetail.lot.id);
    } catch (err) {
      setError(err.message || 'Could not confirm deal.');
    } finally {
      setAccepting(false);
    }
  };

  return (
    <AppShell
      accountOpen={accountOpen}
      setAccountOpen={setAccountOpen}
      servicesOpen={servicesOpen}
      setServicesOpen={setServicesOpen}
    >
      <div className="space-y-4">
        {selectedLotDetail ? (
          /* Stitch _7 Lot Master + Mandi Benchmark + Side-by-Side Bids Comparison */
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setSelectedLotDetail(null)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-secondary hover:underline"
            >
              <MaterialIcon name="arrow_back" className="text-[18px]" />
              <span>{lang === 'hi' ? 'सभी फसल लॉट' : 'Back to Crop Lots'}</span>
            </button>

            {error && (
              <div className="rounded-xl bg-error-container p-3.5 text-sm text-on-error-container">
                {error}
              </div>
            )}

            <section className="rounded-xl bg-surface-container-lowest shadow-sm overflow-hidden">
              <div className="p-4 sm:p-5 flex gap-3.5 items-start">
                {selectedLotDetail.lot.imageUrls?.[0] && (
                  <ProtectedImage
                    src={selectedLotDetail.lot.imageUrls[0]}
                    className="h-20 w-20 shrink-0 border border-outline-variant/40"
                  />
                )}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-label text-xs font-bold uppercase text-secondary">
                      {selectedLotDetail.lot.crop} {selectedLotDetail.lot.variety && `• ${selectedLotDetail.lot.variety}`}
                    </span>
                    <Badge
                      variant={
                        selectedLotDetail.lot.status === 'deal_confirmed' ? 'default' : 'harvest'
                      }
                    >
                      {selectedLotDetail.lot.status === 'deal_confirmed'
                        ? lang === 'hi'
                          ? 'सौदा तय'
                          : 'Deal Confirmed'
                        : lang === 'hi'
                          ? 'बोली खुली'
                          : 'Open'}
                    </Badge>
                  </div>
                  <h1 className="text-[20px] font-bold text-primary">
                    {selectedLotDetail.lot.quantity} {selectedLotDetail.lot.unit} {selectedLotDetail.lot.crop}
                  </h1>
                  <p className="text-xs text-on-surface-variant">
                    {selectedLotDetail.lot.district}, {selectedLotDetail.lot.state} • Closes{' '}
                    {new Date(selectedLotDetail.lot.closingAt).toLocaleString()}
                  </p>
                  {selectedLotDetail.lot.qualityDescription && (
                    <p className="text-sm text-on-surface pt-1">
                      Quality: {selectedLotDetail.lot.qualityDescription}
                    </p>
                  )}
                </div>
              </div>

              {/* Mandi Reference Ribbon */}
              {selectedLotDetail.mandiReference && (
                <div className="bg-surface-container-low px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-on-surface">
                    <MaterialIcon name="analytics" className="text-secondary text-[16px]" />
                    <span>
                      Mandi Reference ({selectedLotDetail.mandiReference.market}): ₹
                      {selectedLotDetail.mandiReference.modalPrice}{' '}
                      {selectedLotDetail.mandiReference.unit}
                    </span>
                  </span>
                  <Badge variant={selectedLotDetail.mandiReference.isSample ? 'harvest' : 'default'}>
                    {selectedLotDetail.mandiReference.isSample ? 'SAMPLE REF' : 'OFFICIAL'}
                  </Badge>
                </div>
              )}
            </section>

            {/* Confirmed Deal Banner */}
            {selectedLotDetail.deal && (
              <section className="rounded-xl bg-secondary-container p-4 text-on-secondary-fixed space-y-1.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-base">
                    {lang === 'hi' ? 'सौदा तय (Deal Confirmed)' : 'Deal Confirmed'}
                  </p>
                  <Badge>Locked Record</Badge>
                </div>
                <p className="text-sm">
                  <strong>Buyer:</strong> {selectedLotDetail.deal.buyerName} •{' '}
                  <strong>Rate:</strong> ₹{selectedLotDetail.deal.ratePerUnit}/{selectedLotDetail.deal.unit} •{' '}
                  <strong>Total:</strong> ₹{selectedLotDetail.deal.totalAmount}
                </p>
                {selectedLotDetail.deal.terms && (
                  <p className="text-xs">Terms: {selectedLotDetail.deal.terms}</p>
                )}
              </section>
            )}

            {/* Buyer Bid Submission Form */}
            {user.role === 'buyer' && selectedLotDetail.lot.status === 'open' && (
              <form
                onSubmit={handlePlaceBid}
                className="rounded-xl bg-surface-container-lowest p-4 shadow-sm space-y-3"
              >
                <h2 className="text-base font-bold text-primary">
                  {lang === 'hi' ? 'अपनी निजी बोली लगाएं' : 'Submit Your Private Bid'}
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold text-on-surface">
                      Rate per {selectedLotDetail.lot.unit} (₹) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      value={bidPrice}
                      onChange={(e) => setBidPrice(e.target.value)}
                      placeholder="e.g. 2550"
                      className="mt-1 h-12 w-full rounded-xl border border-outline-variant px-3 text-sm"
                    />
                  </div>
                  <div className="rounded-xl bg-surface-container-low p-3 flex flex-col justify-center">
                    <span className="text-xs text-on-surface-variant">Estimated Lot Total</span>
                    <span className="text-lg font-bold text-primary">
                      ₹
                      {bidPrice && Number(bidPrice) > 0
                        ? (Number(bidPrice) * selectedLotDetail.lot.quantity).toLocaleString('en-IN')
                        : '0'}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-on-surface">
                    Payment & Pickup Terms
                  </label>
                  <input
                    type="text"
                    value={bidTerms}
                    onChange={(e) => setBidTerms(e.target.value)}
                    placeholder="e.g. Same-day UPI payment, farm-gate pickup"
                    className="mt-1 h-12 w-full rounded-xl border border-outline-variant px-3 text-sm"
                  />
                </div>
                <Button type="submit" disabled={placingBid} className="w-full sm:w-auto">
                  {placingBid ? 'Submitting Bid...' : 'Place Private Bid'}
                </Button>
              </form>
            )}

            {/* Bids List (Owner compares all; Buyer sees own private bids) */}
            <section className="space-y-2.5">
              <h2 className="text-base font-bold text-primary">
                {isFarmer
                  ? lang === 'hi'
                    ? `प्राप्त व्यापारी बोलियां (${bids.length})`
                    : `Received Buyer Bids (${bids.length})`
                  : 'Your Submitted Bids on This Lot'}
              </h2>

              {bids.length === 0 ? (
                <div className="rounded-xl bg-surface-container-lowest p-5 text-sm text-on-surface-variant shadow-sm">
                  {isFarmer
                    ? 'No buyer bids received yet. Verified buyers can bid until the closing deadline.'
                    : 'You have not placed a bid on this lot yet.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {bids.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-xl bg-surface-container-lowest p-4 shadow-sm space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-base font-bold text-primary">{b.buyerName}</p>
                          <p className="text-xs text-on-surface-variant">
                            {new Date(b.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <Badge
                          variant={
                            b.status === 'accepted'
                              ? 'default'
                              : b.status === 'not_selected'
                                ? 'muted'
                                : 'harvest'
                          }
                        >
                          {b.status === 'accepted'
                            ? 'Accepted'
                            : b.status === 'not_selected'
                              ? 'Not Selected'
                              : 'Active'}
                        </Badge>
                      </div>

                      <div className="rounded-lg bg-surface-container-low p-3 flex items-center justify-between">
                        <div>
                          <span className="text-xs text-on-surface-variant block">Per {selectedLotDetail.lot.unit}</span>
                          <span className="text-xl font-bold text-primary">₹{b.pricePerUnit}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-on-surface-variant block">
                            Total ({selectedLotDetail.lot.quantity} {selectedLotDetail.lot.unit})
                          </span>
                          <span className="text-lg font-bold text-primary">
                            ₹{b.totalAmount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>

                      {b.terms && (
                        <p className="text-xs text-on-surface-variant">
                          <strong>Terms:</strong> {b.terms}
                        </p>
                      )}

                      {isFarmer && selectedLotDetail.lot.status === 'open' && b.status === 'active' && (
                        <Button className="w-full" onClick={() => setConfirmBid(b)}>
                          <MaterialIcon name="gavel" className="text-[18px]" />
                          <span>
                            {lang === 'hi'
                              ? `यह बोली स्वीकार करें (₹${b.totalAmount.toLocaleString('en-IN')})`
                              : `Choose This Bid (₹${b.totalAmount.toLocaleString('en-IN')})`}
                          </span>
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* Lots List */
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h1 className="text-[22px] font-bold text-primary">
                  {isFarmer
                    ? lang === 'hi'
                      ? 'मेरी फसल बेचें (फसल बोली)'
                      : 'Sell My Crop (Crop Bidding)'
                    : lang === 'hi'
                      ? 'खुले फसल लॉट देखें'
                      : 'Open Crop Lots'}
                </h1>
                <p className="text-xs text-on-surface-variant">
                  {isFarmer
                    ? 'You choose any active buyer offer manually — deals never auto-close.'
                    : 'Submit private per-unit offers with clear terms directly to farmers.'}
                </p>
              </div>

              {isFarmer && (
                <Button size="sm" onClick={() => setPublishOpen(true)}>
                  <MaterialIcon name="add" className="text-[18px]" />
                  <span>{lang === 'hi' ? 'नया लॉट डालें' : 'Publish Lot'}</span>
                </Button>
              )}
            </div>

            {error && (
              <div className="rounded-xl bg-error-container p-3.5 text-sm text-on-error-container">
                {error}
              </div>
            )}

            {loading ? (
              <div className="h-40 animate-pulse rounded-xl bg-surface-container-lowest" />
            ) : lots.length === 0 ? (
              <div className="rounded-xl bg-surface-container-lowest p-6 text-center space-y-3 shadow-sm">
                <p className="text-sm text-on-surface-variant">
                  {isFarmer
                    ? 'You have not published any crop lots yet.'
                    : 'No open crop lots available right now.'}
                </p>
                {isFarmer && (
                  <Button onClick={() => setPublishOpen(true)}>Publish Your First Crop Lot</Button>
                )}
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {lots.map((lot) => (
                  <button
                    key={lot.id}
                    type="button"
                    onClick={() => openLot(lot.id)}
                    className="rounded-xl bg-surface-container-lowest p-4 shadow-sm text-left hover:bg-surface-container-low transition-colors space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-primary text-base">
                        {lot.quantity} {lot.unit} {lot.crop}
                      </span>
                      <Badge variant={lot.status === 'deal_confirmed' ? 'default' : 'harvest'}>
                        {lot.status === 'deal_confirmed' ? 'Deal Confirmed' : 'Open'}
                      </Badge>
                    </div>
                    <p className="text-xs text-on-surface-variant">
                      {lot.district}, {lot.state} {lot.variety && `• ${lot.variety}`}
                    </p>
                    {lot.mandiReference && (
                      <p className="text-xs font-semibold text-secondary">
                        Mandi Ref: ₹{lot.mandiReference.modalPrice}/{lot.unit} (
                        {lot.mandiReference.isSample ? 'Sample' : 'Official'})
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Publish Crop Lot Sheet */}
      <Sheet
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        title={lang === 'hi' ? 'फसल लॉट प्रकाशित करें' : 'Publish Crop Lot'}
      >
        <form onSubmit={handlePublishLot} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-bold">Crop *</label>
              <input
                type="text"
                required
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-outline-variant px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold">Variety</label>
              <input
                type="text"
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                placeholder="e.g. Lokwan"
                className="mt-1 h-11 w-full rounded-xl border border-outline-variant px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-bold">Quantity *</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-outline-variant px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold">Unit *</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-outline-variant bg-white px-3 text-sm"
              >
                <option value="Quintal">Quintal</option>
                <option value="Kg">Kg</option>
                <option value="Ton">Ton</option>
                <option value="Crate">Crate</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-bold">State *</label>
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-outline-variant px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold">District *</label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-outline-variant px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold">Quality Description</label>
            <input
              type="text"
              value={qualityDescription}
              onChange={(e) => setQualityDescription(e.target.value)}
              placeholder="e.g. Clean dry grain, moisture ~10%"
              className="mt-1 h-11 w-full rounded-xl border border-outline-variant px-3 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold">Open for (hours)</label>
            <input
              type="number"
              min="1"
              max="720"
              value={closingHours}
              onChange={(e) => setClosingHours(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-outline-variant px-3 text-sm"
            />
          </div>

          <CropPhotoPicker images={images} onChange={setImages} label="Add Lot Photo (Optional)" />

          <Button type="submit" className="w-full" disabled={publishing}>
            {publishing ? 'Publishing...' : 'Publish Crop Lot'}
          </Button>
        </form>
      </Sheet>

      {/* Explicit Confirmation Modal Before Locking Deal */}
      <Sheet
        open={Boolean(confirmBid)}
        onClose={() => setConfirmBid(null)}
        title={lang === 'hi' ? 'सौदे की अंतिम पुष्टि' : 'Confirm Deal Selection'}
      >
        {confirmBid && selectedLotDetail && (
          <div className="space-y-4">
            <div className="rounded-xl bg-surface-container-low p-4 space-y-1.5 text-sm">
              <p>
                <strong>Buyer:</strong> {confirmBid.buyerName}
              </p>
              <p>
                <strong>Quantity:</strong> {selectedLotDetail.lot.quantity}{' '}
                {selectedLotDetail.lot.unit} {selectedLotDetail.lot.crop}
              </p>
              <p>
                <strong>Rate:</strong> ₹{confirmBid.pricePerUnit} / {selectedLotDetail.lot.unit}
              </p>
              <p className="text-lg font-bold text-primary pt-1">
                Total Deal Amount: ₹{confirmBid.totalAmount.toLocaleString('en-IN')}
              </p>
            </div>
            <p className="text-xs text-on-surface-variant">
              Once confirmed, this crop lot closes and other bids are marked not selected.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setConfirmBid(null)}>
                Cancel
              </Button>
              <Button className="flex-1" disabled={accepting} onClick={handleConfirmAccept}>
                {accepting ? 'Confirming...' : 'Confirm Deal'}
              </Button>
            </div>
          </div>
        )}
      </Sheet>
    </AppShell>
  );
}
