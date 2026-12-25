import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../services/api';
import useLoad from '../services/useLoad';
import { dateTime, hours, money } from '../services/format';
import { Badge, Message, PageTitle, Photo, Stat, Table } from '../components/ui';

// Runs an API call, shows the result message and reloads the list
function useAction(reload) {
  const [msg, setMsg] = useState({});
  const run = async (call, success) => {
    try {
      await call();
      setMsg({ success });
    } catch (err) {
      setMsg({ error: errorMessage(err) });
    }
    await reload();
  };
  return [msg, run];
}

const approvedOnly = (sessions) => sessions.filter((s) => s.proof?.status === 'approved');
const totalHours = (sessions) => sessions.reduce((sum, s) => sum + s.hours, 0);

export function Dashboard() {
  const requests = useLoad('/requests?as=teacher');
  const sessions = useLoad('/sessions?as=teacher');
  const payments = useLoad('/payments');
  const summary = payments.data?.summary;

  return (
    <>
      <PageTitle title="Teacher dashboard" subtitle="Your teaching at a glance.">
        <Link className="btn" to="/teacher/requests">View requests</Link>
      </PageTitle>
      <Message error={requests.error || sessions.error || payments.error} />
      <div className="grid">
        <Stat label="New requests" value={requests.data?.filter((r) => r.status === 'pending').length ?? '-'} />
        <Stat label="Upcoming sessions" value={sessions.data?.filter((s) => s.status !== 'completed').length ?? '-'} />
        <Stat label="Approved hours" value={summary ? hours(summary.approvedHours) : '-'} />
        <Stat label="Pending amount" value={summary ? money(summary.pending) : '-'} />
        <Stat label="Paid amount" value={summary ? money(summary.paid) : '-'} />
      </div>
    </>
  );
}

export function Subjects() {
  const profile = useLoad('/teachers/me');
  if (!profile.data) return profile.error ? <Message error={profile.error} /> : <p>Loading...</p>;
  return <SubjectForm profile={profile.data} />;
}

function SubjectForm({ profile }) {
  const all = useLoad('/subjects');
  const [chosen, setChosen] = useState(profile.subjects.map((s) => s.name));
  const [newSubject, setNewSubject] = useState('');
  const [about, setAbout] = useState(profile.about);
  const [availability, setAvailability] = useState(profile.availability);
  const [msg, setMsg] = useState({});

  const options = [...new Set([...(all.data?.map((s) => s.name) || []), ...chosen])];
  const toggle = (name) =>
    setChosen(chosen.includes(name) ? chosen.filter((n) => n !== name) : [...chosen, name]);

  const addSubject = () => {
    const name = newSubject.trim();
    if (!name) return;
    const match = options.find((n) => n.toLowerCase() === name.toLowerCase()) || name;
    if (!chosen.includes(match)) setChosen([...chosen, match]);
    setNewSubject('');
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/teachers/subjects', { subjects: chosen, about, availability });
      setChosen(data.subjects.map((s) => s.name));
      setMsg({ success: 'Teaching profile saved.' });
      all.reload();
    } catch (err) {
      setMsg({ error: errorMessage(err) });
    }
  };

  return (
    <>
      <PageTitle title="Manage subjects" subtitle="Learners can find you once you save at least one subject." />
      <form className="card form" onSubmit={save}>
        <Message {...msg} />
        <fieldset>
          <legend>Subjects I can teach</legend>
          {options.map((name) => (
            <label className="check" key={name}>
              <input type="checkbox" checked={chosen.includes(name)} onChange={() => toggle(name)} /> {name}
            </label>
          ))}
        </fieldset>
        <div className="filters">
          <input
            placeholder="Add another subject" maxLength="60" value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSubject())}
          />
          <button type="button" className="btn light" onClick={addSubject}>Add</button>
        </div>
        <label>About my teaching<textarea rows="3" maxLength="500" value={about} onChange={(e) => setAbout(e.target.value)} /></label>
        <label>Availability<input value={availability} onChange={(e) => setAvailability(e.target.value)} placeholder="e.g. Weekdays after 4 PM" /></label>
        <button className="btn">Save</button>
      </form>
    </>
  );
}

export function Requests() {
  const { data, error, reload } = useLoad('/requests?as=teacher');
  const [msg, run] = useAction(reload);

  return (
    <>
      <PageTitle title="Incoming requests" />
      <Message {...msg} />
      <Table
        rows={data} error={error} empty="No requests yet."
        columns={[
          { title: 'Learner', render: (r) => <>{r.learner.name}<small>{r.learner.email}</small></> },
          { title: 'Subject', render: (r) => r.subject.name },
          { title: 'Preferred time', render: (r) => dateTime(r.preferredDate) },
          { title: 'Message', render: (r) => r.message || '-' },
          { title: 'Status', render: (r) => <Badge status={r.status} /> },
          { title: 'Action', render: (r) => r.status === 'pending' && (
            <div className="actions">
              <button className="btn small" onClick={() => run(() => api.put(`/requests/${r._id}/accept`), 'Request accepted. See Scheduled Sessions.')}>Accept</button>
              <button className="btn small danger" onClick={() => run(() => api.put(`/requests/${r._id}/reject`), 'Request rejected.')}>Reject</button>
            </div>
          ) },
        ]}
      />
    </>
  );
}

export function Sessions() {
  const { data, error, reload } = useLoad('/sessions?as=teacher');
  const [msg, run] = useAction(reload);

  return (
    <>
      <PageTitle title="Scheduled sessions" subtitle="Press Start when you begin teaching and End when you finish." />
      <Message {...msg} />
      <Table
        rows={data && data.filter((s) => s.status !== 'completed')} error={error} empty="No scheduled sessions."
        columns={[
          { title: 'Subject', render: (s) => s.subject.name },
          { title: 'Learner', render: (s) => s.learner.name },
          { title: 'Scheduled', render: (s) => dateTime(s.scheduledAt) },
          { title: 'Started', render: (s) => dateTime(s.startTime) },
          { title: 'Status', render: (s) => <Badge status={s.status} /> },
          { title: 'Action', render: (s) => s.status === 'scheduled' ? (
            <button className="btn small" onClick={() => run(() => api.post('/sessions/start', { sessionId: s._id }), 'Session started.')}>Start</button>
          ) : (
            <button className="btn small danger" onClick={() => run(() => api.put(`/sessions/${s._id}/end`), 'Session ended. Now upload a photograph.')}>End</button>
          ) },
        ]}
      />
      <p><Link to="/teacher/photos">Upload photographs for completed sessions</Link></p>
    </>
  );
}

export function Photos() {
  const proofs = useLoad('/proofs');
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0); // changing the key clears the file input
  const [msg, run] = useAction(proofs.reload);

  const upload = (e) => {
    e.preventDefault();
    const form = new FormData();
    form.append('photo', file);
    run(async () => {
      await api.post('/proofs/upload', form);
      setFile(null);
      setFileKey((k) => k + 1);
    }, 'Photograph uploaded.');
  };

  return (
    <>
      <PageTitle title="Session photographs" subtitle="JPG or PNG, up to 5 MB." />
      <Message {...msg} />
      <form className="card form" onSubmit={upload}>
        <label>
          Photograph
          <input key={fileKey} type="file" accept=".jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0])} required />
        </label>
        <button className="btn">Upload</button>
      </form>
      <h2>My uploaded photographs</h2>
      <Table
        rows={proofs.data} error={proofs.error} empty="No photographs uploaded yet."
        columns={[
          { title: 'Photo', render: (p) => <Photo proof={p} /> },
          { title: 'Session', render: (p) => (p.session ? <>{p.session.subject.name}<small>with {p.session.learner.name}</small></> : '-') },
          { title: 'Uploaded', render: (p) => dateTime(p.uploadedAt) },
          { title: 'Status', render: (p) => <Badge status={p.status} /> },
          { title: 'Reason', render: (p) => p.rejectionReason || '-' },
        ]}
      />
    </>
  );
}

export function Hours() {
  const { data, error } = useLoad('/sessions?as=teacher');
  const completed = data?.filter((s) => s.status === 'completed');

  return (
    <>
      <PageTitle title="Teaching hours" subtitle="Only faculty-approved sessions count." />
      <div className="grid">
        <Stat label="Approved hours" value={completed ? hours(totalHours(approvedOnly(completed))) : '-'} />
        <Stat label="All completed hours" value={completed ? hours(totalHours(completed)) : '-'} />
      </div>
      <Table
        rows={completed} error={error} empty="No completed sessions yet."
        columns={[
          { title: 'Subject', render: (s) => s.subject.name },
          { title: 'Learner', render: (s) => s.learner.name },
          { title: 'Start', render: (s) => dateTime(s.startTime) },
          { title: 'End', render: (s) => dateTime(s.endTime) },
          { title: 'Duration', render: (s) => hours(s.hours) },
          { title: 'Photo approval', render: (s) => <Badge status={s.proof?.status || 'not uploaded'} /> },
        ]}
      />
    </>
  );
}

export function Earnings() {
  const { data, error } = useLoad('/payments');

  return (
    <>
      <PageTitle title="Earnings" subtitle="Compensation = approved hours × hourly rate." />
      <div className="grid">
        <Stat label="Approved hours" value={data ? hours(data.summary.approvedHours) : '-'} />
        <Stat label="Pending compensation" value={data ? money(data.summary.pending) : '-'} />
        <Stat label="Paid compensation" value={data ? money(data.summary.paid) : '-'} />
      </div>
      <h2>Payment history</h2>
      <Table
        rows={data?.payments} error={error} empty="No approved sessions yet."
        columns={[
          { title: 'Subject', render: (p) => p.session.subject.name },
          { title: 'Hours', render: (p) => hours(p.hours) },
          { title: 'Rate', render: (p) => `${money(p.hourlyRate)}/h` },
          { title: 'Amount', render: (p) => money(p.amount) },
          { title: 'Status', render: (p) => <Badge status={p.status} /> },
          { title: 'Paid on', render: (p) => dateTime(p.paidAt) },
        ]}
      />
    </>
  );
}
