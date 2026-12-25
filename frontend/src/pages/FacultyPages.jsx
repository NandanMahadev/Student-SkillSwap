import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../services/api';
import useLoad from '../services/useLoad';
import { dateTime, hours, money } from '../services/format';
import { Badge, Message, PageTitle, Photo, Stat, Table } from '../components/ui';

export function Dashboard() {
  const students = useLoad('/users');
  const teachers = useLoad('/teachers');
  const sessions = useLoad('/sessions');
  const proofs = useLoad('/proofs');
  const payments = useLoad('/payments');
  const summary = payments.data?.summary;

  return (
    <>
      <PageTitle title="Faculty dashboard">
        <Link className="btn" to="/faculty/photos">Review photos</Link>
      </PageTitle>
      <Message error={students.error || teachers.error || sessions.error || proofs.error || payments.error} />
      <div className="grid">
        <Stat label="Students" value={students.data?.length ?? '-'} />
        <Stat label="Peer teachers" value={teachers.data?.length ?? '-'} />
        <Stat label="Sessions" value={sessions.data?.length ?? '-'} />
        <Stat label="Photos to review" value={proofs.data?.filter((p) => p.status === 'pending').length ?? '-'} />
        <Stat label="Approved hours" value={summary ? hours(summary.approvedHours) : '-'} />
        <Stat label="Pending payments" value={summary ? money(summary.pending) : '-'} />
        <Stat label="Paid" value={summary ? money(summary.paid) : '-'} />
      </div>
    </>
  );
}

// Filters a list by the text typed in the search box
function useSearch(rows, toText) {
  const [query, setQuery] = useState('');
  const filtered = rows && rows.filter((r) => toText(r).toLowerCase().includes(query.toLowerCase()));
  const box = (
    <div className="filters">
      <input type="search" placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} />
    </div>
  );
  return [filtered, box];
}

export function Students() {
  const { data, error } = useLoad('/users');
  const [rows, searchBox] = useSearch(data, (u) => `${u.name} ${u.email} ${u.department}`);

  return (
    <>
      <PageTitle title="Registered students" />
      {searchBox}
      <Table
        rows={rows} error={error} empty="No students found."
        columns={[
          { title: 'Name', render: (u) => u.name },
          { title: 'Email', render: (u) => u.email },
          { title: 'Department', render: (u) => u.department || '-' },
          { title: 'Semester', render: (u) => u.semester || '-' },
          { title: 'Phone', render: (u) => u.phone || '-' },
          { title: 'Teacher', render: (u) => (u.isTeacher ? 'Yes' : 'No') },
          { title: 'Joined', render: (u) => dateTime(u.createdAt) },
        ]}
      />
    </>
  );
}

export function Teachers() {
  const teachers = useLoad('/teachers');
  const payments = useLoad('/payments');
  const [rows, searchBox] = useSearch(teachers.data, (t) => `${t.user.name} ${t.subjects.map((s) => s.name).join(' ')}`);

  const hoursOf = (t) =>
    (payments.data?.payments || [])
      .filter((p) => p.teacher._id === t.user._id)
      .reduce((sum, p) => sum + p.hours, 0);

  return (
    <>
      <PageTitle title="Peer teachers" />
      {searchBox}
      <Table
        rows={rows} error={teachers.error || payments.error} empty="No teachers found."
        columns={[
          { title: 'Name', render: (t) => <>{t.user.name}<small>{t.user.email}</small></> },
          { title: 'Department', render: (t) => t.user.department || '-' },
          { title: 'Subjects', render: (t) => t.subjects.map((s) => s.name).join(', ') || '-' },
          { title: 'Approved hours', render: (t) => hours(hoursOf(t)) },
          { title: 'Hourly rate', render: (t) => money(t.hourlyRate) },
        ]}
      />
    </>
  );
}

export function Sessions() {
  const { data, error } = useLoad('/sessions');
  const [rows, searchBox] = useSearch(data, (s) => `${s.teacher.name} ${s.learner.name} ${s.subject.name} ${s.status}`);

  return (
    <>
      <PageTitle title="Teaching sessions" />
      {searchBox}
      <Table
        rows={rows} error={error} empty="No sessions found."
        columns={[
          { title: 'Subject', render: (s) => s.subject.name },
          { title: 'Teacher', render: (s) => s.teacher.name },
          { title: 'Learner', render: (s) => s.learner.name },
          { title: 'Scheduled', render: (s) => dateTime(s.scheduledAt) },
          { title: 'Start', render: (s) => dateTime(s.startTime) },
          { title: 'End', render: (s) => dateTime(s.endTime) },
          { title: 'Duration', render: (s) => (s.status === 'completed' ? hours(s.hours) : '-') },
          { title: 'Status', render: (s) => <Badge status={s.status} /> },
          { title: 'Photo', render: (s) => <Badge status={s.proof?.status || 'not uploaded'} /> },
        ]}
      />
    </>
  );
}

export function Photos() {
  const { data, error, reload } = useLoad('/proofs');
  const [filter, setFilter] = useState('pending');
  const [msg, setMsg] = useState({});
  const [reasons, setReasons] = useState({});

  const review = async (proof, action) => {
    try {
      await api.put(`/proofs/${proof._id}/${action}`, { reason: reasons[proof._id] });
      const approved = proof.session ? 'Approved. Payment record created.' : 'Photograph approved.';
      setMsg({ success: action === 'approve' ? approved : 'Photograph rejected.' });
    } catch (err) {
      setMsg({ error: errorMessage(err) });
    }
    reload();
  };

  const shown = data?.filter((p) => filter === 'all' || p.status === filter);

  return (
    <>
      <PageTitle title="Review photographs">
        <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="all">All</option>
        </select>
      </PageTitle>
      <Message {...msg} />
      <Message error={error} />
      {shown?.length === 0 && <div className="card muted">No photographs in this list.</div>}
      <div className="grid wide">
        {shown?.map((p) => (
          <div className="card proof" key={p._id}>
            <Photo proof={p} />
            <h3>{p.session ? p.session.subject.name : 'Photograph'} <Badge status={p.status} /></h3>
            <p><strong>Uploaded by:</strong> {p.teacher.name} ({p.teacher.email})</p>
            {p.session ? (
              <>
                <p><strong>Learner:</strong> {p.session.learner.name}</p>
                <p><strong>Session:</strong> {dateTime(p.session.startTime)} to {dateTime(p.session.endTime)} ({hours(p.session.hours)})</p>
              </>
            ) : (
              <p className="muted">Not linked to a session, so approving it adds no hours or payment.</p>
            )}
            <p><strong>Uploaded:</strong> {dateTime(p.uploadedAt)}</p>
            {p.rejectionReason && <p><strong>Reason:</strong> {p.rejectionReason}</p>}
            {p.status === 'pending' && (
              <>
                <input
                  placeholder="Reason (needed to reject)" maxLength="300" value={reasons[p._id] || ''}
                  onChange={(e) => setReasons({ ...reasons, [p._id]: e.target.value })}
                />
                <div className="actions">
                  <button className="btn" onClick={() => review(p, 'approve')}>Approve</button>
                  <button className="btn danger" onClick={() => review(p, 'reject')}>Reject</button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function RateForm({ teacher, onSaved }) {
  const [rate, setRate] = useState(teacher.hourlyRate);
  const save = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/teachers/${teacher._id}/rate`, { hourlyRate: rate });
      onSaved({ success: `Rate saved for ${teacher.user.name}.` });
    } catch (err) {
      onSaved({ error: errorMessage(err) });
    }
  };
  return (
    <form className="actions" onSubmit={save}>
      <input className="rate" type="number" min="0" step="1" required aria-label={`Rate for ${teacher.user.name}`} value={rate} onChange={(e) => setRate(e.target.value)} />
      <button className="btn small">Save</button>
    </form>
  );
}

export function Rates() {
  const { data, error, reload } = useLoad('/teachers');
  const [msg, setMsg] = useState({});
  const saved = (result) => {
    setMsg(result);
    reload();
  };

  return (
    <>
      <PageTitle title="Hourly rates" subtitle="A new rate applies to sessions approved after you save it." />
      <Message {...msg} />
      <Table
        rows={data} error={error} empty="No teachers yet."
        columns={[
          { title: 'Teacher', render: (t) => <>{t.user.name}<small>{t.user.email}</small></> },
          { title: 'Current rate', render: (t) => `${money(t.hourlyRate)}/h` },
          { title: 'New rate (₹ per hour)', render: (t) => <RateForm teacher={t} onSaved={saved} /> },
        ]}
      />
    </>
  );
}

export function Payments() {
  const { data, error, reload } = useLoad('/payments');
  const [msg, setMsg] = useState({});

  const markPaid = async (p) => {
    if (!window.confirm(`Mark ${money(p.amount)} to ${p.teacher.name} as paid?`)) return;
    try {
      await api.put(`/payments/${p._id}/mark-paid`);
      setMsg({ success: 'Payment marked as paid.' });
    } catch (err) {
      setMsg({ error: errorMessage(err) });
    }
    reload();
  };

  return (
    <>
      <PageTitle title="Payment management" />
      <Message {...msg} />
      <div className="grid">
        <Stat label="Approved hours" value={data ? hours(data.summary.approvedHours) : '-'} />
        <Stat label="Pending" value={data ? money(data.summary.pending) : '-'} />
        <Stat label="Paid" value={data ? money(data.summary.paid) : '-'} />
      </div>
      <Table
        rows={data?.payments} error={error} empty="Approve a session photograph to create a payment."
        columns={[
          { title: 'Teacher', render: (p) => p.teacher.name },
          { title: 'Session', render: (p) => <>{p.session.subject.name}<small>with {p.session.learner.name}</small></> },
          { title: 'Hours', render: (p) => hours(p.hours) },
          { title: 'Rate', render: (p) => `${money(p.hourlyRate)}/h` },
          { title: 'Amount', render: (p) => money(p.amount) },
          { title: 'Status', render: (p) => <Badge status={p.status} /> },
          { title: 'Action', render: (p) => p.status === 'pending'
            ? <button className="btn small" onClick={() => markPaid(p)}>Mark paid</button>
            : <small>{dateTime(p.paidAt)}</small> },
        ]}
      />
    </>
  );
}
