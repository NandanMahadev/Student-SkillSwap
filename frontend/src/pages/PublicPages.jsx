import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Message } from '../components/ui';

const PublicNav = () => (
  <header className="topbar">
    <Link className="brand" to="/">Skill<span>Swap</span></Link>
    <nav>
      <Link to="/login">Student login</Link>
      <Link to="/faculty-login">Faculty login</Link>
      <Link className="btn" to="/register">Register</Link>
    </nav>
  </header>
);

export function Home() {
  const { user } = useAuth();
  const dashboard = user?.role === 'faculty' ? '/faculty' : '/student';
  const steps = [
    ['Learn', 'Search for classmates who know the subject you need and request a session.'],
    ['Teach', 'Switch on teacher mode, list your subjects and accept requests.'],
    ['Get credit', 'Upload a session photo. After faculty approval your hours are counted and paid.'],
  ];
  return (
    <>
      <PublicNav />
      <section className="hero">
        <h1>Learn from your peers. Teach what you know.</h1>
        <p>Student SkillSwap connects college students who want to learn with students who can teach.</p>
        {user ? (
          <Link className="btn light" to={dashboard}>Go to my dashboard</Link>
        ) : (
          <>
            <Link className="btn light" to="/register">Get started</Link>
            <Link className="btn outline" to="/login">I have an account</Link>
          </>
        )}
      </section>
      <section className="grid home-grid">
        {steps.map(([title, text]) => (
          <div className="card" key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}

// One form component used by register, student login and faculty login
function AuthForm({ title, subtitle, fields, url, button, footer }) {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={user.role === 'faculty' ? '/faculty' : '/student'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post(url, form);
      login(data);
      navigate(data.user.role === 'faculty' ? '/faculty' : '/student');
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <>
      <PublicNav />
      <form className="card auth" onSubmit={submit}>
        <h2>{title}</h2>
        <p className="muted">{subtitle}</p>
        <Message error={error} />
        {fields.map(({ name, label, ...props }) => (
          <label key={name}>
            {label}
            <input name={name} {...props} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
          </label>
        ))}
        <button className="btn" disabled={busy}>{busy ? 'Please wait...' : button}</button>
        {footer}
      </form>
    </>
  );
}

const email = { name: 'email', label: 'Email', type: 'email', required: true };
const password = { name: 'password', label: 'Password', type: 'password', required: true };

export const Register = () => (
  <AuthForm
    key="register" title="Create your account" subtitle="One account for learning and teaching."
    url="/auth/register" button="Register"
    fields={[
      { name: 'name', label: 'Full name', required: true },
      email,
      { ...password, label: 'Password (at least 6 characters)', minLength: 6 },
      { name: 'department', label: 'Department', placeholder: 'e.g. CSE' },
      { name: 'semester', label: 'Semester', type: 'number', min: 1, max: 8 },
    ]}
    footer={<p>Already registered? <Link to="/login">Log in</Link></p>}
  />
);

export const Login = () => (
  <AuthForm
    key="login" title="Student login" subtitle="Welcome back." url="/auth/login" button="Log in"
    fields={[email, password]}
    footer={<p>New here? <Link to="/register">Create an account</Link></p>}
  />
);

export const FacultyLogin = () => (
  <AuthForm
    key="faculty" title="Faculty login" subtitle="Review sessions and manage payments."
    url="/auth/faculty-login" button="Log in" fields={[email, password]}
  />
);
