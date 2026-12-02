import React, { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';

export function AdminPage({
  accountOpen,
  setAccountOpen,
  servicesOpen,
  setServicesOpen
}) {
  const [report, setReport] = useState(null);
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [selectedMentor, setSelectedMentor] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [repRes, usrRes, qRes] = await Promise.all([
        apiRequest('/admin/reports'),
        apiRequest('/admin/users'),
        apiRequest('/questions')
      ]);
      setReport(repRes.data.report);
      const userList = usrRes.data.users || [];
      setUsers(userList);
      setMentors(userList.filter((u) => u.role === 'mentor' && u.accountStatus === 'active'));
      setQuestions(qRes.data.questions || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAssignMentor = async (questionId) => {
    const mentorId = selectedMentor[questionId] || mentors[0]?.id;
    if (!mentorId) return;
    await apiRequest(`/admin/questions/${questionId}/assignment`, {
      method: 'PATCH',
      body: { mentorId }
    });
    setMessage('Mentor assigned to question.');
    await loadAll();
  };

  const handleToggleStatus = async (u) => {
    const next = u.accountStatus === 'active' ? 'suspended' : 'active';
    await apiRequest(`/admin/users/${u.id}`, {
      method: 'PATCH',
      body: { accountStatus: next }
    });
    setMessage(`Updated ${u.name} status to ${next}.`);
    await loadAll();
  };

  return (
    <AppShell
      accountOpen={accountOpen}
      setAccountOpen={setAccountOpen}
      servicesOpen={servicesOpen}
      setServicesOpen={setServicesOpen}
    >
      <div className="space-y-5">
        <div>
          <h1 className="text-[22px] font-bold text-primary">Admin Operations Console</h1>
          <p className="text-xs text-on-surface-variant">
            Platform operations, mentor assignment, and account governance. (Admin privileges do not confer agricultural advisory permissions.)
          </p>
        </div>

        {message && (
          <div className="rounded-xl bg-secondary-container p-3 text-sm font-semibold text-on-secondary-fixed">
            {message}
          </div>
        )}

        {loading ? (
          <div className="h-44 animate-pulse rounded-xl bg-surface-container-lowest" />
        ) : (
          <>
            {report && (
              <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm">
                  <p className="text-xs text-on-surface-variant">Published Articles</p>
                  <p className="text-2xl font-bold text-primary">{report.publishedArticles}</p>
                </div>
                <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm">
                  <p className="text-xs text-on-surface-variant">Mandi Records</p>
                  <p className="text-2xl font-bold text-primary">{report.mandiRecords}</p>
                </div>
                <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm">
                  <p className="text-xs text-on-surface-variant">Crop Lots / Deals</p>
                  <p className="text-2xl font-bold text-primary">
                    {report.cropLots} / {report.confirmedDeals}
                  </p>
                </div>
                <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm">
                  <p className="text-xs text-on-surface-variant">Consultations</p>
                  <p className="text-2xl font-bold text-primary">{report.consultations}</p>
                </div>
              </section>
            )}

            {/* Question Assignment Table */}
            <section className="rounded-xl bg-surface-container-lowest p-4 sm:p-5 shadow-sm space-y-3">
              <h2 className="text-base font-bold text-primary">
                Assign Agriculture Mentors to Questions ({questions.length})
              </h2>
              {questions.length === 0 ? (
                <p className="text-sm text-on-surface-variant">No farmer questions submitted yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {questions.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-xl bg-surface-container-low p-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-primary truncate">{q.title}</p>
                        <p className="text-xs text-on-surface-variant">
                          {q.crop} • By {q.farmerName} • Status: {q.status}{' '}
                          {q.assignedMentorName && `• Mentor: ${q.assignedMentorName}`}
                        </p>
                      </div>
                      {mentors.length > 0 && (
                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            value={selectedMentor[q.id] || q.assignedMentorId || mentors[0]?.id}
                            onChange={(e) =>
                              setSelectedMentor((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            className="h-10 rounded-lg border border-outline-variant bg-white px-2.5 text-xs"
                          >
                            {mentors.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name}
                              </option>
                            ))}
                          </select>
                          <Button size="sm" onClick={() => handleAssignMentor(q.id)}>
                            Assign
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* User Account Management */}
            <section className="rounded-xl bg-surface-container-lowest p-4 sm:p-5 shadow-sm space-y-3">
              <h2 className="text-base font-bold text-primary">Users ({users.length})</h2>
              <div className="divide-y divide-surface-container">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-bold text-on-surface">
                        {u.name}{' '}
                        <Badge variant="outline" className="ml-1 uppercase">
                          {u.role}
                        </Badge>
                      </p>
                      <p className="text-xs text-on-surface-variant">{u.identifier}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={u.accountStatus === 'active' ? 'default' : 'destructive'}>
                        {u.accountStatus}
                      </Badge>
                      <Button size="sm" variant="outline" onClick={() => handleToggleStatus(u)}>
                        {u.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
