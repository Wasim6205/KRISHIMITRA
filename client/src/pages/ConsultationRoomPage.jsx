import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { AppShell } from '../components/layout/AppShell';
import { ProtectedImage } from '../components/ui/ProtectedImage';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';

export function ConsultationRoomPage({
  accountOpen,
  setAccountOpen,
  servicesOpen,
  setServicesOpen
}) {
  const { id } = useParams();
  const { user } = useAuth();
  const videoRef = useRef(null);

  const [session, setSession] = useState(null);
  const [error, setError] = useState('');
  const [joining, setJoining] = useState(true);
  const [callDropped, setCallDropped] = useState(false);
  const [mediaStatus, setMediaStatus] = useState('checking'); // 'ready' | 'unavailable' | 'checking'
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  const [summaryText, setSummaryText] = useState('');
  const [savingSummary, setSavingSummary] = useState(false);
  const [summarySaved, setSummarySaved] = useState(false);

  const joinSession = useCallback(async () => {
    setJoining(true);
    setError('');
    setCallDropped(false);
    try {
      const res = await apiRequest(`/consultations/${id}/join`, { method: 'POST' });
      setSession(res.data);
      if (res.data.consultation?.summaryText) {
        setSummaryText(res.data.consultation.summaryText);
      }
    } catch (err) {
      setError(err.message || 'Unable to join private consultation room.');
    } finally {
      setJoining(false);
    }
  }, [id]);

  useEffect(() => {
    joinSession();
  }, [joinSession]);

  useEffect(() => {
    let stream;
    async function initMedia() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMediaStatus('unavailable');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setMediaStatus('ready');
      } catch {
        setMediaStatus('unavailable');
      }
    }
    initMedia();
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const handleSaveSummary = async (e) => {
    e.preventDefault();
    if (summaryText.trim().length < 10) return;
    setSavingSummary(true);
    setSummarySaved(false);
    try {
      const res = await apiRequest(`/consultations/${id}/summary`, {
        method: 'POST',
        body: { summaryText: summaryText.trim() }
      });
      setSession((prev) => ({
        ...prev,
        consultation: res.data.consultation
      }));
      setSummarySaved(true);
    } finally {
      setSavingSummary(false);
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
        <div className="flex items-center justify-between gap-2">
          <Link
            to={session ? `/questions/${session.consultation.questionId}` : '/questions'}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-secondary hover:underline"
          >
            <MaterialIcon name="arrow_back" className="text-[18px]" />
            <span>Back to Question</span>
          </Link>
          {session && <Badge>Room Ready • {session.videoProvider}</Badge>}
        </div>

        {joining ? (
          <div className="h-48 animate-pulse rounded-xl bg-surface-container-lowest" />
        ) : error ? (
          <div className="rounded-xl bg-error-container p-5 text-sm text-on-error-container space-y-3">
            <p className="font-bold">{error}</p>
            <Link to="/questions">
              <Button variant="outline">Return to Questions</Button>
            </Link>
          </div>
        ) : session && (
          <div className="space-y-4">
            {/* Stitch _6 Video Call Lobby & Active Session */}
            <section className="rounded-xl bg-surface-container-lowest p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-fixed px-3 py-1 text-xs font-semibold text-on-secondary-fixed">
                  <MaterialIcon name="videocam" filled className="text-[15px]" />
                  <span>{callDropped ? 'Connection Interrupted' : 'Private Video Room Active'}</span>
                </span>
                <span className="text-xs font-semibold text-secondary">
                  {session.consultation.mentorName} ↔ {session.consultation.farmerName}
                </span>
              </div>

              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-inverse-surface text-inverse-on-surface flex items-center justify-center">
                {mediaStatus === 'ready' && camOn && !callDropped ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="p-6 text-center space-y-2">
                    <MaterialIcon name="videocam_off" className="text-[36px] text-primary-fixed" />
                    <p className="text-sm font-semibold">
                      {callDropped
                        ? 'Network disconnected — tap Reconnect below to rejoin the same consultation.'
                        : mediaStatus === 'unavailable'
                          ? 'Camera permission unavailable in this browser — audio/text consultation fallback ready.'
                          : 'Camera paused'}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setMicOn((v) => !v)}
                  className="min-h-[44px] rounded-lg bg-surface-container px-3 text-xs font-bold text-on-surface flex items-center justify-center gap-1.5"
                >
                  <MaterialIcon name={micOn ? 'mic' : 'mic_off'} className="text-[18px] text-secondary" />
                  <span>{micOn ? 'Mic On' : 'Mic Muted'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCamOn((v) => !v)}
                  className="min-h-[44px] rounded-lg bg-surface-container px-3 text-xs font-bold text-on-surface flex items-center justify-center gap-1.5"
                >
                  <MaterialIcon name={camOn ? 'videocam' : 'videocam_off'} className="text-[18px] text-secondary" />
                  <span>{camOn ? 'Camera On' : 'Camera Off'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCallDropped(true)}
                  className="min-h-[44px] rounded-lg bg-surface-container px-3 text-xs font-bold text-on-surface"
                >
                  Test Drop
                </button>
                <button
                  type="button"
                  onClick={joinSession}
                  className="min-h-[44px] rounded-lg bg-primary-container px-3 text-xs font-bold text-on-primary flex items-center justify-center gap-1"
                >
                  <MaterialIcon name="sync" className="text-[16px]" />
                  <span>Reconnect</span>
                </button>
              </div>
            </section>

            {/* Consented Shared Question Context Only */}
            <section className="rounded-xl bg-surface-container-lowest p-4 sm:p-5 shadow-sm space-y-3">
              <h2 className="text-base font-bold text-primary">
                Shared Question Context (Consented Only)
              </h2>
              <p className="text-sm font-bold text-on-surface">
                {session.sharedContext.crop}: {session.sharedContext.title}
              </p>
              <p className="text-sm text-on-surface-variant">{session.sharedContext.description}</p>

              {session.sharedContext.imageUrls.length > 0 ? (
                <div className="flex gap-2">
                  {session.sharedContext.imageUrls.map((url) => (
                    <ProtectedImage key={url} src={url} className="h-24 w-24" />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-on-surface-variant">
                  No photos shared for this consultation.
                </p>
              )}
            </section>

            {/* Post-Call Written Advice Card (Stitch _6) */}
            <section className="rounded-xl bg-surface-container-lowest shadow-sm overflow-hidden">
              <div className="bg-primary p-4 text-on-primary">
                <h2 className="text-base font-bold">
                  डॉक्टर परामर्श व सलाह (Post-Call Advice)
                </h2>
                <p className="text-xs opacity-85">
                  Automatically saved back to Question #{session.sharedContext.questionId.slice(-6)} without auto-closing it.
                </p>
              </div>

              <div className="p-4 space-y-3">
                {user.role === 'mentor' ? (
                  <form onSubmit={handleSaveSummary} className="space-y-3">
                    {summarySaved && (
                      <div className="rounded-lg bg-secondary-container p-3 text-xs font-bold text-on-secondary-fixed">
                        Advice saved to the farmer’s original question history!
                      </div>
                    )}
                    <textarea
                      rows={4}
                      value={summaryText}
                      onChange={(e) => setSummaryText(e.target.value)}
                      placeholder="Write practical post-call crop guidance, precautions, and follow-up steps..."
                      className="w-full rounded-xl border border-outline-variant p-3 text-sm"
                    />
                    <Button type="submit" disabled={savingSummary || summaryText.trim().length < 10}>
                      {savingSummary ? 'Saving Advice...' : 'Save Advice to Question History'}
                    </Button>
                  </form>
                ) : session.consultation.summaryText ? (
                  <div className="space-y-2">
                    <p className="text-sm text-on-surface whitespace-pre-line">
                      {session.consultation.summaryText}
                    </p>
                    <Link to={`/questions/${session.consultation.questionId}`}>
                      <Button variant="secondary" size="sm">
                        Read & Reply in Question History
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <p className="text-sm text-on-surface-variant">
                    Waiting for {session.consultation.mentorName} to submit post-call written advice.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
