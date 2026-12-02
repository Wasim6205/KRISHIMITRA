import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../lib/api';
import { AppShell } from '../components/layout/AppShell';
import { CropPhotoPicker } from '../components/ui/CropPhotoPicker';
import { ProtectedImage } from '../components/ui/ProtectedImage';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';

const QUICK_CROPS = ['Soybean', 'Wheat', 'Tomato', 'Onion', 'Rice (Paddy)', 'Cotton'];
const SYMPTOM_CHIPS = [
  'Yellow spots or stripes on leaves',
  'Curling or shrinking leaves',
  'Dark brown rings on lower leaves',
  'Whiteflies or thrips visible',
  'Wilting or stem rot'
];

export function CropDoctorPage({
  accountOpen,
  setAccountOpen,
  servicesOpen,
  setServicesOpen
}) {
  const { lang } = useLanguage();

  const [crop, setCrop] = useState('Soybean');
  const [selectedChips, setSelectedChips] = useState([]);
  const [description, setDescription] = useState('');
  const [images, setImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [cases, setCases] = useState([]);
  const [activeDetail, setActiveDetail] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  const loadCases = async () => {
    try {
      const res = await apiRequest('/crop-cases');
      setCases(res.data.cases || []);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    apiRequest('/farmer/profile')
      .then((res) => {
        if (res.data.profile?.crops?.[0]) {
          setCrop(res.data.profile.crops[0]);
        }
      })
      .catch(() => {});
    loadCases();
  }, []);

  const toggleChip = (chip) => {
    setSelectedChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  };

  const handleDiagnose = async (e) => {
    e.preventDefault();
    setError('');
    const fullDesc = [...selectedChips, description.trim()].filter(Boolean).join('. ');
    if (fullDesc.length < 8) {
      setError(
        lang === 'hi'
          ? 'कृपया लक्षण चुनें या समस्या का संक्षिप्त विवरण लिखें।'
          : 'Please select a symptom chip or describe the crop issue (8+ characters).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const createRes = await apiRequest('/crop-cases', {
        method: 'POST',
        body: {
          crop,
          description: fullDesc,
          imageIds: images.map((i) => i.id)
        }
      });

      const caseId = createRes.data.cropCase.id;
      await apiRequest(`/crop-cases/${caseId}/assessments`, { method: 'POST' });
      const detailRes = await apiRequest(`/crop-cases/${caseId}`);
      setActiveDetail(detailRes.data);
      setDescription('');
      setSelectedChips([]);
      setImages([]);
      await loadCases();
    } catch (err) {
      setError(err.message || 'Could not complete assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const openCase = async (id) => {
    const res = await apiRequest(`/crop-cases/${id}`);
    setActiveDetail(res.data);
  };

  const sendFollowUp = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeDetail) return;
    setSendingChat(true);
    try {
      const res = await apiRequest(`/crop-cases/${activeDetail.cropCase.id}/messages`, {
        method: 'POST',
        body: { text: chatInput.trim() }
      });
      setActiveDetail((prev) => ({
        ...prev,
        messages: [...(prev.messages || []), ...(res.data.messages || [])]
      }));
      setChatInput('');
    } finally {
      setSendingChat(false);
    }
  };

  const latestAssessment = activeDetail?.assessments?.[0] || null;

  return (
    <AppShell
      accountOpen={accountOpen}
      setAccountOpen={setAccountOpen}
      servicesOpen={servicesOpen}
      setServicesOpen={setServicesOpen}
    >
      <div className="space-y-5">
        {!activeDetail ? (
          <>
            {/* Stitch _3 Header + Stepper */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h1 className="text-[20px] font-bold text-primary">
                    {lang === 'hi' ? 'AI फसल डॉक्टर' : 'AI Crop Doctor'}
                  </h1>
                  <p className="text-xs text-on-surface-variant">
                    {lang === 'hi'
                      ? 'रोग व कीट की शुरुआती पहचान व सुरक्षा सलाह'
                      : 'Preliminary crop symptom check & follow-up chat'}
                  </p>
                </div>
                <Badge>
                  <MaterialIcon name="smart_toy" className="text-[14px]" />
                  <span>{lang === 'hi' ? 'AI सक्रिय' : 'AI Ready'}</span>
                </Badge>
              </div>
            </div>

            <form onSubmit={handleDiagnose} className="space-y-4">
              {error && (
                <div role="alert" className="rounded-xl bg-error-container p-3.5 text-sm text-on-error-container">
                  {error}
                </div>
              )}

              {/* Crop Selection Chips */}
              <div className="space-y-2">
                <p className="text-sm font-bold text-on-surface">
                  {lang === 'hi' ? 'फसल चुनें' : 'Select Crop'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_CROPS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCrop(item)}
                      className={`min-h-[40px] rounded-full px-3.5 text-sm font-semibold transition-colors ${
                        crop === item
                          ? 'bg-secondary-container text-on-secondary-fixed'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo Viewfinder Card */}
              <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm space-y-3">
                <p className="text-sm font-bold text-primary">
                  {lang === 'hi' ? 'पत्ती या पौधे की साफ़ फोटो जोड़ें' : 'Add Leaf or Plant Photo'}
                </p>
                <CropPhotoPicker
                  images={images}
                  onChange={setImages}
                  label={lang === 'hi' ? 'फोटो चुनें / खींचें' : 'Upload Crop Photo'}
                />
                <div className="rounded-lg bg-surface-container-low p-3 text-xs text-on-surface-variant flex items-start gap-2">
                  <MaterialIcon name="lightbulb" className="text-secondary text-[18px] shrink-0" />
                  <span>
                    {lang === 'hi'
                      ? 'धूप में साफ फोटो लें, केवल प्रभावित पत्ती या तना फ्रेम में रखें।'
                      : 'Take a clear daylight close-up focusing on the affected leaf or stem.'}
                  </span>
                </div>
              </div>

              {/* Symptom Chips */}
              <div className="space-y-2">
                <p className="text-sm font-bold text-primary">
                  {lang === 'hi' ? 'लक्षण चुनें' : 'Select Observed Symptoms'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {SYMPTOM_CHIPS.map((chip) => {
                    const active = selectedChips.includes(chip);
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => toggleChip(chip)}
                        className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all shadow-xs ${
                          active
                            ? 'bg-secondary-container text-on-secondary-fixed'
                            : 'bg-surface-container-lowest text-on-surface'
                        }`}
                      >
                        <MaterialIcon
                          name={active ? 'check_circle' : 'grain'}
                          className="text-[16px]"
                        />
                        <span>{chip}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Description Textarea */}
              <div className="space-y-1.5">
                <label htmlFor="crop-desc" className="text-sm font-bold text-on-surface">
                  {lang === 'hi' ? 'अन्य विवरण (खाद / सिंचाई / कब से है)' : 'Describe the issue'}
                </label>
                <textarea
                  id="crop-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Yellow spots spreading on lower leaves since 3 days..."
                  className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest p-3 text-sm"
                />
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                <span>
                  {submitting
                    ? lang === 'hi'
                      ? 'जांच हो रही है...'
                      : 'Analyzing...'
                    : lang === 'hi'
                      ? 'प्राथमिक AI जांच देखें'
                      : 'Get Preliminary Assessment'}
                </span>
                <MaterialIcon name="arrow_forward" className="text-[18px]" />
              </Button>
            </form>

            {/* Previous Cases */}
            {cases.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <h2 className="text-base font-bold text-primary">
                  {lang === 'hi' ? 'पिछली जांच' : 'Your Recent Crop Cases'}
                </h2>
                <div className="space-y-2">
                  {cases.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => openCase(c.id)}
                      className="w-full rounded-xl bg-surface-container-lowest p-3.5 shadow-sm flex items-center justify-between text-left hover:bg-surface-container-low"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-sm font-bold text-primary">{c.crop}</p>
                        <p className="text-xs text-on-surface-variant truncate">{c.description}</p>
                      </div>
                      <Badge variant="outline">{c.status}</Badge>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          /* Stitch _4 Result & Follow-up Chat View */
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActiveDetail(null)}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-secondary hover:underline"
              >
                <MaterialIcon name="arrow_back" className="text-[18px]" />
                <span>{lang === 'hi' ? 'नया केस' : 'Back to Crop Doctor'}</span>
              </button>
              <Badge>{activeDetail.cropCase.crop}</Badge>
            </div>

            {/* Preliminary Safety Notice */}
            {latestAssessment && (
              <div className="rounded-lg bg-surface-container-low p-3 flex items-start gap-2 text-xs text-on-surface-variant">
                <MaterialIcon name="verified_user" filled className="text-secondary text-[18px] shrink-0" />
                <div>
                  <p className="font-bold text-primary">
                    Preliminary Guidance ({latestAssessment.provider} • {latestAssessment.safetyStatus})
                  </p>
                  <p className="mt-0.5">{latestAssessment.uncertaintyNote}</p>
                </div>
              </div>
            )}

            {/* Case Summary + Photos */}
            <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm space-y-3">
              {activeDetail.cropCase.imageUrls?.length > 0 && (
                <div className="flex gap-2 overflow-x-auto">
                  {activeDetail.cropCase.imageUrls.map((url) => (
                    <ProtectedImage key={url} src={url} className="h-24 w-24 shrink-0" />
                  ))}
                </div>
              )}
              <p className="text-sm text-on-surface">{activeDetail.cropCase.description}</p>

              {latestAssessment && (
                <div className="space-y-3 pt-2 border-t border-surface-container">
                  {latestAssessment.symptoms?.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold uppercase text-secondary">
                        {lang === 'hi' ? 'देखे गए लक्षण' : 'Observed Symptoms & Signs'}
                      </p>
                      <ul className="list-disc pl-5 text-sm text-on-surface space-y-1">
                        {latestAssessment.symptoms.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase text-secondary">
                      {lang === 'hi' ? 'संभावित कारण' : 'Possible Crop-Specific Causes'}
                    </p>
                    <ul className="list-disc pl-5 text-sm text-on-surface space-y-1">
                      {latestAssessment.possibleCauses.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Stitch _4 Dark Green Immediate First Actions Card */}
            {latestAssessment?.immediateActions?.length > 0 && (
              <div className="rounded-xl bg-primary-container p-4 text-on-primary shadow-md space-y-2.5">
                <div className="flex items-center gap-2">
                  <MaterialIcon name="priority_high" className="text-secondary-fixed" />
                  <h2 className="text-base font-bold">
                    {lang === 'hi' ? 'पहला जरूरी व्यावहारिक कदम' : 'Immediate Practical Steps'}
                  </h2>
                </div>
                <ul className="space-y-2 text-sm">
                  {latestAssessment.immediateActions.map((step, i) => (
                    <li key={step} className="flex items-start gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Preventive Care & Verified Crop Protection Options */}
            {(latestAssessment?.prevention?.length > 0 || latestAssessment?.relevantOptions?.length > 0) && (
              <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm space-y-3">
                {latestAssessment.prevention?.length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-primary">
                      {lang === 'hi' ? 'रोकथाम व खेत की देखभाल' : 'Preventive Measures & Field Care'}
                    </h3>
                    <ul className="list-disc pl-5 text-sm text-on-surface space-y-1">
                      {latestAssessment.prevention.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {latestAssessment.relevantOptions?.length > 0 && (
                  <div className="rounded-lg bg-surface-container-low p-3 space-y-1.5">
                    <p className="text-xs font-bold uppercase text-secondary">
                      {lang === 'hi' ? 'सत्यापित उत्पाद विकल्प' : 'Relevant Crop Protection Options'}
                    </p>
                    <ul className="list-disc pl-5 text-xs text-on-surface space-y-1">
                      {latestAssessment.relevantOptions.map((opt) => (
                        <li key={opt}>{opt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Precautions & Sources */}
            {latestAssessment && (
              <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-primary">
                  {lang === 'hi' ? 'सुरक्षा सावधानियां' : 'Safety Precautions'}
                </h3>
                <ul className="list-disc pl-5 text-xs text-on-surface-variant space-y-1">
                  {latestAssessment.precautions.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>

                {latestAssessment.sources?.length > 0 && (
                  <div className="rounded-lg bg-surface-container p-2.5 text-xs text-on-surface-variant">
                    <strong>Sources:</strong>{' '}
                    {latestAssessment.sources.map((s, idx) => (
                      <React.Fragment key={s.label}>
                        {idx > 0 && ' • '}
                        {s.url ? (
                          <a
                            href={s.url}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-secondary underline"
                          >
                            {s.label}
                          </a>
                        ) : (
                          <span>{s.label}</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}

                <div className="pt-1 flex flex-wrap gap-2">
                  <Link to="/questions" className="flex-1">
                    <Button variant="secondary" className="w-full">
                      <MaterialIcon name="forum" className="text-[18px]" />
                      <span>Escalate to Agriculture Mentor</span>
                    </Button>
                  </Link>
                  <Link to={`/store?crop=${encodeURIComponent(activeDetail.cropCase.crop)}`} className="flex-1">
                    <Button variant="outline" className="w-full">
                      <span>Browse Verified Store</span>
                    </Button>
                  </Link>
                </div>
              </div>
            )}

            {/* Follow-up Chat */}
            <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-primary">
                {lang === 'hi' ? 'विस्तृत फॉलो-अप चैट' : 'Detailed Follow-up Chat'}
              </h3>

              <div className="flex flex-wrap gap-1.5">
                {[
                  `How do I confirm the exact cause on ${activeDetail.cropCase.crop} leaves today?`,
                  `What preventive care stops spread to nearby ${activeDetail.cropCase.crop} rows?`
                ].map((quickPrompt) => (
                  <button
                    key={quickPrompt}
                    type="button"
                    onClick={() => setChatInput(quickPrompt)}
                    className="rounded-full border border-outline-variant/60 bg-surface-container-low px-3 py-1 text-xs font-medium text-primary hover:bg-secondary-container transition-colors text-left"
                  >
                    + {quickPrompt}
                  </button>
                ))}
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto">
                {(activeDetail.messages || []).map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl p-3 text-sm ${
                      msg.authorType === 'farmer'
                        ? 'ml-6 bg-secondary-container text-on-secondary-fixed'
                        : 'mr-6 bg-surface-container-low text-on-surface'
                    }`}
                  >
                    <p className="text-[10px] font-bold uppercase opacity-70 mb-0.5">
                      {msg.authorType === 'farmer' ? 'You' : 'KrishiMitra Assistant'}
                    </p>
                    <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={sendFollowUp} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask a follow-up question..."
                  className="h-12 flex-1 rounded-xl border border-outline-variant bg-surface-container-low px-3.5 text-sm"
                />
                <Button type="submit" disabled={sendingChat || !chatInput.trim()}>
                  <MaterialIcon name="send" className="text-[18px]" />
                </Button>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
