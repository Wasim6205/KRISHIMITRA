import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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

const STATUS_BADGE = {
  Pending: 'harvest',
  'Under Review': 'outline',
  'More Information Required': 'destructive',
  Answered: 'default'
};

const QUICK_QUESTION_PRESETS = [
  {
    id: 'preset-wheat',
    label: 'Wheat Rust Stripes',
    crop: 'Wheat',
    district: 'Sehore',
    title: 'Yellow powdery stripes on Lokwan wheat leaves',
    description:
      'Seeing narrow yellow-orange powdery lines along upper leaves in 2 acres of 55-day Lokwan wheat after cool foggy mornings. Should I stop urea?'
  },
  {
    id: 'preset-soybean',
    label: 'Soybean Yellow Mosaic',
    crop: 'Soybean',
    district: 'Dewas',
    title: 'Yellow-green mosaic patches on JS 20-34 soybean leaves',
    description:
      'Upper young leaves are showing yellow mottling and slight curling with tiny whiteflies underneath in 35-day soybean.'
  },
  {
    id: 'preset-tomato',
    label: 'Tomato Leaf Spots',
    crop: 'Tomato',
    district: 'Nashik',
    title: 'Brown concentric rings on lower tomato leaves',
    description:
      'Lower leaves near the drip line show dark brown target-like spots with yellowing halos in 45-day crop.'
  },
  {
    id: 'preset-onion',
    label: 'Onion Silvery Streaks',
    crop: 'Onion',
    district: 'Indore',
    title: 'Silvery streaks and twisted leaf tips in Red Nashik onion',
    description:
      'Noticing whitish silvery patches and drying tips on sunny ridges of 40-day onion during dry warm weather.'
  }
];

export function QuestionsPage({
  accountOpen,
  setAccountOpen,
  servicesOpen,
  setServicesOpen
}) {
  const { id: questionId } = useParams();
  const { user } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [sampleQuestions, setSampleQuestions] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  // New question sheet
  const [newSheetOpen, setNewSheetOpen] = useState(false);
  const [crop, setCrop] = useState('Wheat');
  const [district, setDistrict] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Reply / Status
  const [replyText, setReplyText] = useState('');
  const [postingReply, setPostingReply] = useState(false);

  // Video Consultation Booking Sheet (Stitch _5)
  const [videoSheetOpen, setVideoSheetOpen] = useState(false);
  const [experts, setExperts] = useState([]);
  const [selectedExpertId, setSelectedExpertId] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [consentPhotos, setConsentPhotos] = useState(true);
  const [consentHistory, setConsentHistory] = useState(true);
  const [bookingStep, setBookingStep] = useState('select'); // 'select' | 'reserved'
  const [reservedConsultation, setReservedConsultation] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'All' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const [qRes, cRes, sRes] = await Promise.all([
        apiRequest(`/questions${params}`),
        apiRequest('/consultations').catch(() => ({ data: { consultations: [] } })),
        apiRequest('/questions/samples').catch(() => ({ data: { questions: [] } }))
      ]);
      setQuestions(qRes.data.questions || []);
      setConsultations(cRes.data.consultations || []);
      setSampleQuestions(sRes.data.questions || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  const loadDetail = useCallback(async () => {
    if (!questionId) return;
    setLoading(true);
    try {
      const [qRes, cRes] = await Promise.all([
        apiRequest(`/questions/${questionId}`),
        apiRequest('/consultations').catch(() => ({ data: { consultations: [] } }))
      ]);
      setSelectedQuestion(qRes.data.question);
      setConsultations(cRes.data.consultations || []);
    } catch {
      setSelectedQuestion(null);
    } finally {
      setLoading(false);
    }
  }, [questionId]);

  useEffect(() => {
    if (user.role === 'farmer') {
      apiRequest('/farmer/profile')
        .then((res) => {
          if (res.data.profile?.crops?.[0]) setCrop(res.data.profile.crops[0]);
          if (res.data.profile?.district) setDistrict(res.data.profile.district);
        })
        .catch(() => {});
    }
  }, [user.role]);

  useEffect(() => {
    if (questionId) {
      loadDetail();
    } else {
      loadList();
    }
  }, [questionId, loadList, loadDetail]);

  const applyQuestionPreset = (item) => {
    setFormError('');
    if (item.crop) setCrop(item.crop);
    if (item.district) setDistrict(item.district);
    if (item.title) setTitle(item.title);
    if (item.description) setDescription(item.description);
    setNewSheetOpen(true);
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    setFormError('');
    if (title.trim().length < 4 || description.trim().length < 10) {
      setFormError('Enter a clear title (4+ chars) and description (10+ chars).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest('/questions', {
        method: 'POST',
        body: {
          crop: crop.trim(),
          district: district.trim(),
          title: title.trim(),
          description: description.trim(),
          imageIds: images.map((i) => i.id)
        }
      });
      setNewSheetOpen(false);
      setTitle('');
      setDescription('');
      setImages([]);
      navigate(`/questions/${res.data.question.id}`);
    } catch (err) {
      setFormError(err.message || 'Could not submit question.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedQuestion) return;
    setPostingReply(true);
    try {
      const res = await apiRequest(`/questions/${selectedQuestion.id}/responses`, {
        method: 'POST',
        body: { text: replyText.trim() }
      });
      setSelectedQuestion(res.data.question);
      setReplyText('');
    } finally {
      setPostingReply(false);
    }
  };

  const handleMentorStatusChange = async (nextStatus) => {
    const res = await apiRequest(`/questions/${selectedQuestion.id}/status`, {
      method: 'PATCH',
      body: { status: nextStatus }
    });
    setSelectedQuestion(res.data.question);
  };

  const openVideoBooking = async () => {
    setBookingError('');
    setBookingStep('select');
    setReservedConsultation(null);
    setVideoSheetOpen(true);
    try {
      const res = await apiRequest(`/experts?crop=${encodeURIComponent(selectedQuestion.crop)}`);
      const list = res.data.experts || [];
      setExperts(list);
      if (list[0]) {
        setSelectedExpertId(list[0].userId);
        setSelectedSlotId(list[0].availableSlots?.[0]?.slotId || '');
      }
    } catch (err) {
      setBookingError(err.message || 'Could not load verified experts.');
    }
  };

  const selectedExpert = experts.find((ex) => ex.userId === selectedExpertId) || null;

  const handleReserveSlot = async () => {
    if (!selectedExpertId || !selectedSlotId) {
      setBookingError('Please select an expert and available time slot.');
      return;
    }
    setBookingBusy(true);
    setBookingError('');
    try {
      const res = await apiRequest(`/questions/${selectedQuestion.id}/consultations`, {
        method: 'POST',
        body: {
          mentorId: selectedExpertId,
          slotId: selectedSlotId,
          sharedContextConsent: {
            includeQuestion: true,
            includePhotos: consentPhotos,
            includePriorResponses: consentHistory
          }
        }
      });
      setReservedConsultation(res.data.consultation);
      setBookingStep('reserved');
    } catch (err) {
      setBookingError(err.message || 'Could not reserve slot.');
    } finally {
      setBookingBusy(false);
    }
  };

  const handleConfirmPayment = async (outcome = 'success') => {
    if (!reservedConsultation) return;
    setBookingBusy(true);
    setBookingError('');
    try {
      let razorpayPayload = {};
      if (outcome === 'success') {
        const orderRes = await apiRequest(
          `/consultations/${reservedConsultation.id}/create-order`,
          { method: 'POST' }
        );
        const order = orderRes.data.order;
        if (order.provider === 'razorpay' && window.Razorpay) {
          // Open real Razorpay test checkout modal when browser script is loaded
          await new Promise((resolve, reject) => {
            const rzp = new window.Razorpay({
              key: order.keyId,
              amount: order.amountPaise,
              currency: order.currency,
              name: 'KrishiMitra Expert Video Consultation',
              description: `${selectedExpert?.mentorName || 'Agriculture Expert'}`,
              order_id: order.orderId,
              handler: (response) => {
                razorpayPayload = {
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature
                };
                resolve();
              },
              modal: {
                ondismiss: () => reject(new Error('Payment modal closed. You can retry below.'))
              }
            });
            rzp.open();
          });
        }
      }

      const confirmRes = await apiRequest(
        `/consultations/${reservedConsultation.id}/confirm-payment`,
        {
          method: 'POST',
          body: {
            idempotencyKey: `km-pay-${reservedConsultation.id}-${outcome}`,
            simulateOutcome: outcome,
            ...razorpayPayload
          }
        }
      );

      const updated = confirmRes.data.consultation;
      setReservedConsultation(updated);
      await loadDetail();
      if (updated.paymentStatus === 'failed') {
        setBookingError('Payment failed — slot released cleanly. You can select a slot and retry.');
        setBookingStep('select');
        const expRes = await apiRequest(`/experts?crop=${encodeURIComponent(selectedQuestion.crop)}`);
        setExperts(expRes.data.experts || []);
      }
    } catch (err) {
      setBookingError(err.message || 'Payment verification failed.');
    } finally {
      setBookingBusy(false);
    }
  };

  const linkedConsultations = selectedQuestion
    ? consultations.filter((c) => c.questionId === selectedQuestion.id)
    : [];

  return (
    <AppShell
      accountOpen={accountOpen}
      setAccountOpen={setAccountOpen}
      servicesOpen={servicesOpen}
      setServicesOpen={setServicesOpen}
    >
      {questionId ? (
        <div className="space-y-4">
          <Link
            to="/questions"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-secondary hover:underline"
          >
            <MaterialIcon name="arrow_back" className="text-[18px]" />
            <span>{lang === 'hi' ? 'सभी सवाल' : 'Back to Questions'}</span>
          </Link>

          {loading ? (
            <div className="h-44 animate-pulse rounded-xl bg-surface-container-lowest" />
          ) : !selectedQuestion ? (
            <div className="rounded-xl bg-surface-container-lowest p-6 text-center text-sm text-on-surface-variant">
              Question not found or access restricted.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Question Detail Card */}
              <div className="rounded-xl bg-surface-container-lowest p-4 sm:p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{selectedQuestion.crop}</Badge>
                    {selectedQuestion.district && (
                      <span className="text-xs text-on-surface-variant">{selectedQuestion.district}</span>
                    )}
                  </div>
                  <Badge variant={STATUS_BADGE[selectedQuestion.status] || 'outline'}>
                    {selectedQuestion.status}
                  </Badge>
                </div>

                <h1 className="text-[20px] font-bold text-primary">{selectedQuestion.title}</h1>
                <p className="text-[15px] text-on-surface leading-relaxed">
                  {selectedQuestion.description}
                </p>

                {selectedQuestion.imageUrls?.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {selectedQuestion.imageUrls.map((url) => (
                      <ProtectedImage key={url} src={url} className="h-28 w-28 border border-outline-variant/40" />
                    ))}
                  </div>
                )}

                {selectedQuestion.assignedMentorName && (
                  <p className="text-xs font-semibold text-secondary">
                    Assigned Mentor: {selectedQuestion.assignedMentorName}
                  </p>
                )}

                {user.role === 'mentor' && (
                  <div className="pt-2 border-t border-surface-container flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-on-surface-variant">Update Status:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {['Under Review', 'More Information Required', 'Answered'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleMentorStatusChange(st)}
                          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                            selectedQuestion.status === st
                              ? 'bg-primary-container text-on-primary'
                              : 'bg-surface-container text-on-surface'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Expert Video Consultation CTA & Linked Bookings */}
              {user.role === 'farmer' && (
                <div className="rounded-xl bg-surface-container-low p-4 space-y-3">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-bold text-primary">
                        {lang === 'hi'
                          ? 'क्या सवाल अभी भी अनसुलझा है?'
                          : 'Need live 1-on-1 help on this question?'}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        {lang === 'hi'
                          ? 'सत्यापित कृषि विशेषज्ञ से मामूली शुल्क पर वीडियो परामर्श बुक करें।'
                          : 'Book a verified Agriculture Expert video call with consented photo & history sharing.'}
                      </p>
                    </div>
                    <Button onClick={openVideoBooking}>
                      <MaterialIcon name="videocam" className="text-[18px]" />
                      <span>
                        {lang === 'hi' ? 'विशेषज्ञ से वीडियो परामर्श लें' : 'Consult Expert on Video'}
                      </span>
                    </Button>
                  </div>

                  {linkedConsultations.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl bg-surface-container-lowest p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-bold text-primary">
                          {c.mentorName} • ₹{c.feeAmount}
                        </p>
                        <p className="text-xs text-on-surface-variant">
                          {new Date(c.slotStart).toLocaleString()} • Booking: {c.bookingStatus} (Payment:{' '}
                          {c.paymentStatus})
                        </p>
                      </div>
                      {['confirmed', 'completed'].includes(c.bookingStatus) && (
                        <Link to={`/consultations/${c.id}/room`}>
                          <Button size="sm">
                            <MaterialIcon name="video_call" className="text-[16px]" />
                            <span>{lang === 'hi' ? 'कॉल में जुड़ें' : 'Join Video Call'}</span>
                          </Button>
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Responses & Video Consultation Advice History */}
              <div className="rounded-xl bg-surface-container-lowest p-4 sm:p-5 shadow-sm space-y-3">
                <h2 className="text-base font-bold text-primary">
                  {lang === 'hi' ? 'सलाह व संवाद इतिहास' : 'Guidance & Response Timeline'}
                </h2>

                {selectedQuestion.responses.length === 0 ? (
                  <p className="text-sm text-on-surface-variant">
                    No mentor responses yet. You will see guidance here once reviewed.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {selectedQuestion.responses.map((r) => (
                      <div
                        key={r.id}
                        className={`rounded-xl p-3.5 text-sm ${
                          r.kind === 'video_summary'
                            ? 'bg-secondary-container/40 border border-secondary/30'
                            : r.authorRole === 'mentor'
                              ? 'bg-surface-container-low'
                              : 'bg-surface-container'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold text-primary text-xs">
                            {r.authorName} ({r.kind === 'video_summary' ? 'Video Call Advice' : r.authorRole})
                          </span>
                          <span className="text-[11px] text-on-surface-variant">
                            {new Date(r.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-on-surface whitespace-pre-line">{r.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {(user.role === 'farmer' || user.role === 'mentor') && (
                  <form onSubmit={handleReplySubmit} className="pt-2 flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={
                        user.role === 'mentor'
                          ? 'Write qualified agricultural guidance...'
                          : 'Reply or share requested details...'
                      }
                      className="h-12 flex-1 rounded-xl border border-outline-variant bg-surface-container-low px-3.5 text-sm"
                    />
                    <Button type="submit" disabled={postingReply || !replyText.trim()}>
                      <MaterialIcon name="send" className="text-[18px]" />
                    </Button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Stitch farmer_q_a Question List */
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-[22px] font-bold text-primary">
                {user.role === 'mentor'
                  ? lang === 'hi'
                    ? 'मेंटर सवाल कतार'
                    : 'Assigned Farmer Questions'
                  : lang === 'hi'
                    ? 'मेरे सवाल'
                    : 'My Questions'}
              </h1>
              <p className="text-xs text-on-surface-variant">
                {user.role === 'mentor'
                  ? 'Review assigned farmer queries, inspect crop photos, and guide farmers.'
                  : 'Ask crop questions with photos and follow mentor answers.'}
              </p>
            </div>

            {user.role === 'farmer' && (
              <Button size="sm" onClick={() => setNewSheetOpen(true)}>
                <MaterialIcon name="add" className="text-[18px]" />
                <span>{lang === 'hi' ? 'नया सवाल' : 'Ask Question'}</span>
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {['All', 'Pending', 'Under Review', 'More Information Required', 'Answered'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold ${
                  statusFilter === st
                    ? 'bg-secondary text-on-secondary shadow-sm'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="h-40 animate-pulse rounded-xl bg-surface-container-lowest" />
          ) : questions.length === 0 ? (
            <div className="rounded-xl bg-surface-container-lowest p-6 text-center space-y-3 shadow-sm">
              <p className="text-sm text-on-surface-variant">
                {user.role === 'mentor'
                  ? 'No questions assigned to your account yet.'
                  : 'You have not asked any questions yet.'}
              </p>
              {user.role === 'farmer' && (
                <Button onClick={() => setNewSheetOpen(true)}>Ask Your First Question</Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {questions.map((q) => (
                <Link
                  key={q.id}
                  to={`/questions/${q.id}`}
                  className="block rounded-xl bg-surface-container-lowest p-4 shadow-sm hover:bg-surface-container-low transition-colors space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-surface-container-high px-2 py-0.5 font-label text-xs font-semibold text-primary">
                      {q.crop}
                    </span>
                    <Badge variant={STATUS_BADGE[q.status] || 'outline'}>{q.status}</Badge>
                  </div>

                  <p className="text-[16px] font-bold text-on-surface">{q.title}</p>
                  <p className="text-sm text-on-surface-variant line-clamp-2">{q.description}</p>

                  <div className="flex items-center justify-between text-xs text-secondary font-semibold pt-1">
                    <span>
                      {q.responses?.length || 0} replies • {new Date(q.createdAt).toLocaleDateString('en-IN')}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      Open <MaterialIcon name="chevron_right" className="text-[16px]" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Mentor's Active Video Consultations */}
          {user.role === 'mentor' && consultations.length > 0 && (
            <div className="space-y-2.5 pt-2">
              <h2 className="text-base font-bold text-primary">Scheduled Video Consultations</h2>
              {consultations.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl bg-surface-container-lowest p-4 shadow-sm flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-bold text-primary">{c.farmerName}</p>
                    <p className="text-xs text-on-surface-variant">
                      {new Date(c.slotStart).toLocaleString()} • {c.bookingStatus}
                    </p>
                  </div>
                  {['confirmed', 'completed'].includes(c.bookingStatus) && (
                    <Link to={`/consultations/${c.id}/room`}>
                      <Button size="sm">Join & Submit Advice</Button>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Sample Reference Mentor Q&A Showcase */}
          {sampleQuestions.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-primary">
                    {lang === 'hi'
                      ? 'उदाहरण कृषि परामर्श (Sample Mentor Q&A)'
                      : 'Sample Mentor Q&A Reference'}
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    {lang === 'hi'
                      ? 'किसान और मेंटर के बीच वास्तविक जैसे उदाहरण संवाद — नया सवाल पूछने के लिए टेम्पलेट चुनें।'
                      : 'Curated example Q&A threads showing verified mentor guidance. Prefill your own question in 1 tap.'}
                  </p>
                </div>
                <Badge variant="harvest">SAMPLE DATA</Badge>
              </div>

              <div className="space-y-3">
                {sampleQuestions
                  .filter((sq) => statusFilter === 'All' || sq.status === statusFilter)
                  .map((sq) => (
                    <div
                      key={sq.id}
                      className="rounded-xl bg-surface-container-lowest p-4 shadow-sm border border-outline-variant/25 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-surface-container-high px-2 py-0.5 font-label text-xs font-semibold text-primary">
                            {sq.crop}
                          </span>
                          <span className="text-xs text-on-surface-variant">{sq.district}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="harvest">SAMPLE</Badge>
                          <Badge variant={STATUS_BADGE[sq.status] || 'outline'}>{sq.status}</Badge>
                        </div>
                      </div>

                      <p className="text-[15px] font-bold text-on-surface">{sq.title}</p>
                      <p className="text-sm text-on-surface-variant">{sq.description}</p>

                      {sq.responses?.[0] && (
                        <div className="rounded-lg bg-surface-container-low p-3 text-xs space-y-1">
                          <p className="font-bold text-secondary">
                            {sq.responses[0].authorName} (Mentor Reply)
                          </p>
                          <p className="text-on-surface leading-relaxed">{sq.responses[0].text}</p>
                        </div>
                      )}

                      {user.role === 'farmer' && (
                        <div className="flex justify-end pt-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => applyQuestionPreset(sq)}
                          >
                            {lang === 'hi' ? 'इस जैसा सवाल पूछें' : 'Ask Similar Question'}
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Ask New Question Sheet */}
      <Sheet
        open={newSheetOpen}
        onClose={() => setNewSheetOpen(false)}
        title={lang === 'hi' ? 'नया सवाल पूछें' : 'Ask an Agriculture Mentor'}
      >
        <form onSubmit={handleCreateQuestion} className="space-y-4">
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
              {lang === 'hi' ? 'एक-क्लिक उदाहरण भरें (Sample)' : 'Quick Fill Sample Question'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_QUESTION_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyQuestionPreset(preset)}
                  className="rounded-full border border-outline-variant/60 bg-surface-container-low px-3 py-1 text-xs font-semibold text-primary hover:bg-secondary-container transition-colors"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          {formError && (
            <div className="rounded-xl bg-error-container p-3 text-sm text-on-error-container">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-on-surface">Crop *</label>
              <input
                type="text"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="h-11 w-full rounded-xl border border-outline-variant px-3 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-on-surface">District</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g. Sehore"
                className="h-11 w-full rounded-xl border border-outline-variant px-3 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-on-surface">Question Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Yellow spots on lower wheat leaves"
              className="h-11 w-full rounded-xl border border-outline-variant px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-on-surface">Describe Problem *</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain symptoms, crop age, irrigation, and recent sprays..."
              className="w-full rounded-xl border border-outline-variant p-3 text-sm"
            />
          </div>

          <CropPhotoPicker images={images} onChange={setImages} label="Attach Crop Photo (Optional)" />

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Question'}
          </Button>
        </form>
      </Sheet>

      {/* Expert Video Consultation Booking Sheet (Stitch _5) */}
      <Sheet
        open={videoSheetOpen}
        onClose={() => setVideoSheetOpen(false)}
        title={lang === 'hi' ? 'विशेषज्ञ वीडियो परामर्श बुक करें' : 'Book Expert Video Consultation'}
      >
        <div className="space-y-4">
          {bookingError && (
            <div className="rounded-xl bg-error-container p-3 text-sm text-on-error-container">
              {bookingError}
            </div>
          )}

          {bookingStep === 'select' ? (
            <>
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase text-secondary">
                  1. Verified Agriculture Experts
                </p>
                {experts.length === 0 ? (
                  <p className="text-sm text-on-surface-variant">
                    No verified experts available right now.
                  </p>
                ) : (
                  experts.map((ex) => {
                    const active = ex.userId === selectedExpertId;
                    return (
                      <button
                        key={ex.userId}
                        type="button"
                        onClick={() => {
                          setSelectedExpertId(ex.userId);
                          setSelectedSlotId(ex.availableSlots?.[0]?.slotId || '');
                        }}
                        className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-secondary bg-surface-container-low'
                            : 'border-outline-variant bg-surface-container-lowest'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-primary">{ex.mentorName}</span>
                          <span className="font-bold text-primary">₹{ex.feeAmount}</span>
                        </div>
                        <p className="text-xs text-secondary mt-0.5">{ex.qualifications}</p>
                        <p className="text-[11px] text-on-surface-variant mt-1">
                          Languages: {ex.languages.join(', ')} • {ex.cancellationPolicy}
                        </p>
                      </button>
                    );
                  })
                )}
              </div>

              {selectedExpert && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-secondary">2. Choose Time Slot</p>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedExpert.availableSlots.map((slot) => (
                      <button
                        key={slot.slotId}
                        type="button"
                        onClick={() => setSelectedSlotId(slot.slotId)}
                        className={`min-h-[44px] rounded-lg px-3 text-xs font-bold ${
                          selectedSlotId === slot.slotId
                            ? 'bg-primary-container text-on-primary'
                            : 'bg-surface-container text-on-surface'
                        }`}
                      >
                        {new Date(slot.startTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}{' '}
                        ({new Date(slot.startTime).toLocaleDateString('en-IN')})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Consent Checkboxes */}
              <div className="rounded-xl bg-surface-container-low p-3 space-y-2 text-xs">
                <p className="font-bold text-primary">3. Sharing Consent (Only This Question)</p>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked disabled className="h-4 w-4 accent-primary" />
                  <span>Share question title & symptom description (Required)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentPhotos}
                    onChange={(e) => setConsentPhotos(e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span>Share attached photos of this question</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentHistory}
                    onChange={(e) => setConsentHistory(e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span>Share prior mentor replies on this question</span>
                </label>
              </div>

              <Button
                className="w-full"
                onClick={handleReserveSlot}
                disabled={bookingBusy || !selectedSlotId}
              >
                {bookingBusy
                  ? 'Reserving slot...'
                  : `Reserve Slot & Pay ₹${selectedExpert?.feeAmount || 149}`}
              </Button>
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-surface-container-low p-4 space-y-1">
                <p className="text-sm font-bold text-primary">Slot Held (15-min Reservation)</p>
                <p className="text-xs text-on-surface-variant">
                  Expert: {reservedConsultation?.mentorName} • Total Fee: ₹
                  {reservedConsultation?.feeAmount}
                </p>
                <p className="text-xs text-on-surface-variant">
                  Status: {reservedConsultation?.bookingStatus} ({reservedConsultation?.paymentStatus})
                </p>
              </div>

              {reservedConsultation?.bookingStatus === 'confirmed' ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-secondary-container p-3 text-sm font-bold text-on-secondary-fixed">
                    Booking Confirmed! Ready for your private video call.
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => navigate(`/consultations/${reservedConsultation.id}/room`)}
                  >
                    Join Video Room Now
                  </Button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <Button
                    className="w-full"
                    disabled={bookingBusy}
                    onClick={() => handleConfirmPayment('success')}
                  >
                    {bookingBusy
                      ? 'Confirming Payment...'
                      : `Confirm Payment (₹${reservedConsultation?.feeAmount})`}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    disabled={bookingBusy}
                    onClick={() => handleConfirmPayment('failure')}
                  >
                    Simulate Payment Failure (Release Slot)
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </Sheet>
    </AppShell>
  );
}
