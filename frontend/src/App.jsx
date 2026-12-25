import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import { Home, Register, Login, FacultyLogin } from './pages/PublicPages';
import * as Student from './pages/StudentPages';
import * as Teacher from './pages/TeacherPages';
import * as Faculty from './pages/FacultyPages';

// Shows the pages only to the correct role
function Protected({ role, teacher, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to={role === 'faculty' ? '/faculty-login' : '/login'} replace />;
  if (user.role !== role) return <Navigate to={user.role === 'faculty' ? '/faculty' : '/student'} replace />;
  if (teacher && !user.isTeacher) return <Navigate to="/student" replace />;
  return children;
}

export default function App() {
  const teacherPage = (page) => <Protected role="student" teacher>{page}</Protected>;

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/faculty-login" element={<FacultyLogin />} />

      <Route element={<Protected role="student"><Layout /></Protected>}>
        <Route path="/student" element={<Student.Dashboard />} />
        <Route path="/student/profile" element={<Student.Profile />} />
        <Route path="/student/teachers" element={<Student.FindTeachers />} />
        <Route path="/student/teachers/:id" element={<Student.TeacherDetails />} />
        <Route path="/student/teachers/:id/request" element={<Student.RequestSession />} />
        <Route path="/student/requests" element={<Student.MyRequests />} />
        <Route path="/student/history" element={<Student.History />} />

        <Route path="/teacher" element={teacherPage(<Teacher.Dashboard />)} />
        <Route path="/teacher/subjects" element={teacherPage(<Teacher.Subjects />)} />
        <Route path="/teacher/requests" element={teacherPage(<Teacher.Requests />)} />
        <Route path="/teacher/sessions" element={teacherPage(<Teacher.Sessions />)} />
        <Route path="/teacher/photos" element={teacherPage(<Teacher.Photos />)} />
        <Route path="/teacher/hours" element={teacherPage(<Teacher.Hours />)} />
        <Route path="/teacher/earnings" element={teacherPage(<Teacher.Earnings />)} />
      </Route>

      <Route element={<Protected role="faculty"><Layout /></Protected>}>
        <Route path="/faculty" element={<Faculty.Dashboard />} />
        <Route path="/faculty/students" element={<Faculty.Students />} />
        <Route path="/faculty/teachers" element={<Faculty.Teachers />} />
        <Route path="/faculty/sessions" element={<Faculty.Sessions />} />
        <Route path="/faculty/photos" element={<Faculty.Photos />} />
        <Route path="/faculty/rates" element={<Faculty.Rates />} />
        <Route path="/faculty/payments" element={<Faculty.Payments />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
