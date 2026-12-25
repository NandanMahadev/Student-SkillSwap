import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const studentLinks = [
  ['/student', 'Dashboard'], ['/student/profile', 'My Profile'], ['/student/teachers', 'Find Teachers'],
  ['/student/requests', 'My Requests'], ['/student/history', 'Learning History'],
];
const teacherLinks = [
  ['/teacher', 'Teacher Dashboard'], ['/teacher/subjects', 'My Subjects'], ['/teacher/requests', 'Incoming Requests'],
  ['/teacher/sessions', 'Scheduled Sessions'], ['/teacher/photos', 'Session Photos'],
  ['/teacher/hours', 'Teaching Hours'], ['/teacher/earnings', 'Earnings'],
];
const facultyLinks = [
  ['/faculty', 'Dashboard'], ['/faculty/students', 'Students'], ['/faculty/teachers', 'Teachers'],
  ['/faculty/sessions', 'Sessions'], ['/faculty/photos', 'Review Photos'], ['/faculty/rates', 'Hourly Rates'],
  ['/faculty/payments', 'Payments'],
];

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const nav = (links) =>
    links.map(([to, label]) => (
      <NavLink key={to} to={to} end onClick={() => setOpen(false)}>{label}</NavLink>
    ));

  return (
    <div className="shell">
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <div className="sidebar-head">
          <Link className="brand" to="/">Skill<span>Swap</span></Link>
          <button className="menu-btn" onClick={() => setOpen(!open)}>Menu</button>
        </div>
        <nav>
          {user.role === 'faculty' ? (
            nav(facultyLinks)
          ) : (
            <>
              <h4>Learning</h4>
              {nav(studentLinks)}
              {user.isTeacher && (
                <>
                  <h4>Teaching</h4>
                  {nav(teacherLinks)}
                </>
              )}
            </>
          )}
          <div className="who">
            <strong>{user.name}</strong>
            <small>{user.role === 'faculty' ? 'Faculty' : user.isTeacher ? 'Learner & Peer Teacher' : 'Learner'}</small>
            <button className="btn light" onClick={logout}>Log out</button>
          </div>
        </nav>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
