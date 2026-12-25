import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../services/api';
import useLoad from '../services/useLoad';
import { dateTime, hours } from '../services/format';
import { useAuth } from '../context/AuthContext';
import { Badge, Message, PageTitle, Stat, Table } from '../components/ui';

export function Dashboard() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const requests = useLoad('/requests');
  const sessions = useLoad('/sessions');
  const [error, setError] = useState('');

  const becomeTeacher = async () => {
    try {
      const { data } = await api.post('/teachers/enable');
      setUser(data.user);
      navigate('/teacher/subjects');
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const count = (list, test) => (list ? list.filter(test).length : '-');

  return (
    <>
      <PageTitle title={`Hello, ${user.name}`} subtitle="Your learning at a glance.">
        <Link className="btn" to="/student/teachers">Find a teacher</Link>
      </PageTitle>
      <Message error={error || requests.error || sessions.error} />
      <div className="grid">
        <Stat label="Pending requests" value={count(requests.data, (r) => r.status === 'pending')} />
        <Stat label="Upcoming sessions" value={count(sessions.data, (s) => s.status !== 'completed')} />
        <Stat label="Sessions completed" value={count(sessions.data, (s) => s.status === 'completed')} />
      </div>
      {!user.isTeacher && (
        <div className="card callout">
          <h3>Can you teach something?</h3>
          <p>Turn on teacher mode using this same account.</p>
          <button className="btn" onClick={becomeTeacher}>Become a peer teacher</button>
        </div>
      )}
    </>
  );
}

export function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name, department: user.department, semester: user.semester || '', phone: user.phone, bio: user.bio,
  });
  const [msg, setMsg] = useState({});

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/users/profile', form);
      setUser(data);
      setMsg({ success: 'Profile saved.' });
    } catch (err) {
      setMsg({ error: errorMessage(err) });
    }
  };

  return (
    <>
      <PageTitle title="My profile" subtitle={user.email} />
      <form className="card form" onSubmit={save}>
        <Message {...msg} />
        <label>Full name<input name="name" value={form.name} onChange={change} required /></label>
        <label>Department<input name="department" value={form.department} onChange={change} /></label>
        <label>Semester<input name="semester" type="number" min="1" max="8" value={form.semester} onChange={change} /></label>
        <label>Phone<input name="phone" value={form.phone} onChange={change} /></label>
        <label>About me<textarea name="bio" rows="3" maxLength="500" value={form.bio} onChange={change} /></label>
        <button className="btn">Save profile</button>
      </form>
    </>
  );
}

export function FindTeachers() {
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('');
  const subjects = useLoad('/subjects');
  const teachers = useLoad(`/teachers?${new URLSearchParams({ search, subject })}`);

  return (
    <>
      <PageTitle title="Find teachers" subtitle="Search by name, department or subject." />
      <div className="filters">
        <input type="search" placeholder="Search teachers..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Filter by subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
          <option value="">All subjects</option>
          {subjects.data?.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
      </div>
      <Message error={teachers.error} />
      {teachers.data?.length === 0 && <div className="card muted">No teachers match your search.</div>}
      <div className="grid">
        {teachers.data?.map((t) => (
          <div className="card" key={t._id}>
            <h3>{t.user.name}</h3>
            <p className="muted">
              {t.user.department || 'Department not set'}{t.user.semester ? ` · Semester ${t.user.semester}` : ''}
            </p>
            <div className="chips">{t.subjects.map((s) => <span key={s._id}>{s.name}</span>)}</div>
            <Link className="btn" to={`/student/teachers/${t._id}`}>View details</Link>
          </div>
        ))}
      </div>
    </>
  );
}

export function TeacherDetails() {
  const { id } = useParams();
  const { data: t, error } = useLoad(`/teachers/${id}`);
  if (!t) return error ? <Message error={error} /> : <p>Loading...</p>;

  return (
    <>
      <PageTitle title={t.user.name} subtitle={t.user.department}>
        <Link className="btn" to={`/student/teachers/${id}/request`}>Request a session</Link>
      </PageTitle>
      <div className="card">
        <h3>Subjects</h3>
        <div className="chips">{t.subjects.map((s) => <span key={s._id}>{s.name}</span>)}</div>
        <h3>About</h3>
        <p>{t.about || t.user.bio || 'No description yet.'}</p>
        <h3>Availability</h3>
        <p>{t.availability || 'Not mentioned.'}</p>
      </div>
    </>
  );
}

export function RequestSession() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: t, error } = useLoad(`/teachers/${id}`);
  const [form, setForm] = useState({ subjectId: '', preferredDate: '', message: '' });
  const [failure, setFailure] = useState('');
  if (!t) return error ? <Message error={error} /> : <p>Loading...</p>;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const send = async (e) => {
    e.preventDefault();
    try {
      await api.post('/requests', {
        ...form,
        teacherId: t.user._id,
        preferredDate: new Date(form.preferredDate).toISOString(),
      });
      navigate('/student/requests', { state: { success: 'Request sent.' } });
    } catch (err) {
      setFailure(errorMessage(err));
    }
  };

  return (
    <>
      <PageTitle title="Request a session" subtitle={`with ${t.user.name}`} />
      <form className="card form" onSubmit={send}>
        <Message error={failure} />
        <label>
          Subject
          <select name="subjectId" value={form.subjectId} onChange={change} required>
            <option value="">Choose a subject</option>
            {t.subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </label>
        <label>
          Preferred date and time
          <input type="datetime-local" name="preferredDate" value={form.preferredDate} onChange={change} required />
        </label>
        <label>Message<textarea name="message" rows="3" maxLength="500" value={form.message} onChange={change} /></label>
        <button className="btn">Send request</button>
      </form>
    </>
  );
}

export function MyRequests() {
  const { data, error } = useLoad('/requests');
  const success = useLocation().state?.success;

  return (
    <>
      <PageTitle title="My requests" subtitle="Status of the sessions you asked for." />
      <Message success={success} />
      <Table
        rows={data} error={error} empty="You have not requested any sessions yet."
        columns={[
          { title: 'Teacher', render: (r) => (
            <>{r.teacher.name}{r.status === 'accepted' && <small>{r.teacher.email}</small>}</>
          ) },
          { title: 'Subject', render: (r) => r.subject.name },
          { title: 'Preferred time', render: (r) => dateTime(r.preferredDate) },
          { title: 'Message', render: (r) => r.message || '-' },
          { title: 'Status', render: (r) => <Badge status={r.status} /> },
        ]}
      />
    </>
  );
}

export function History() {
  const { data, error } = useLoad('/sessions');
  const columns = [
    { title: 'Subject', render: (s) => s.subject.name },
    { title: 'Teacher', render: (s) => s.teacher.name },
    { title: 'Scheduled', render: (s) => dateTime(s.scheduledAt) },
    { title: 'Duration', render: (s) => (s.status === 'completed' ? hours(s.hours) : '-') },
    { title: 'Status', render: (s) => <Badge status={s.status} /> },
  ];

  return (
    <>
      <PageTitle title="My learning history" />
      <h2>Upcoming and ongoing</h2>
      <Table rows={data && data.filter((s) => s.status !== 'completed')} error={error} columns={columns} />
      <h2>Completed</h2>
      <Table rows={data && data.filter((s) => s.status === 'completed')} error={error} columns={columns} />
    </>
  );
}
