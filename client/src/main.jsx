import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { getUser } from './api';
import Home from './pages/public/Home';
import VerifyStudent from './pages/public/VerifyStudent';
import About from './pages/public/About';
import Blog from './pages/public/Blog';
import Contact from './pages/public/Contact';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import { Verify, Forgot, ResetPassword } from './pages/auth/UtilityAuth';
import DashboardLayout from './components/layout/DashboardLayout';
import StudentDashboard from './components/dashboards/StudentDashboard';
import TeacherDashboard from './components/dashboards/TeacherDashboard';
import AdminDashboard from './components/dashboards/AdminDashboard';
import WorkspacePage from './components/common/WorkspacePage';
import CreatePage from './pages/teacher/CreatePage';
import StudentProfile from './pages/student/Profile';
import TeacherProfile from './pages/teacher/Profile';
import Management from './pages/admin/Management';
import AdminProfile from './pages/admin/AdminProfile';
import Reports from './pages/admin/Reports';
import Announcements from './pages/teacher/Announcements';
import Notifications from './pages/shared/Notifications';
import AttendancePage from './pages/shared/AttendancePage';
import FeesPage from './pages/shared/FeesPage';
import IDCardPage from './pages/shared/IDCardPage';
import TeacherQuizzes from './pages/teacher/Quizzes';
import StudentQuizzes from './pages/student/Quizzes';
import { AdminLogs } from './pages/admin/LiveAdminPages';
import ErrorBoundary from './components/common/ErrorBoundary';
import './styles.css';

function Protected({role,children}){const user=getUser();return user?.role===role?children:<Navigate to="/login" replace/>;}
function RoleRoutes({role}){return <Protected role={role}><DashboardLayout role={role}><RoleContent role={role}/></DashboardLayout></Protected>;}
function RoleContent({role}){
 if(role==='student') return <Routes>
  <Route path="dashboard" element={<StudentDashboard/>}/>
  <Route path="learning" element={<WorkspacePage kind="learning"/>}/>
  <Route path="assignments" element={<WorkspacePage kind="assignments"/>}/>
  <Route path="quizzes" element={<StudentQuizzes/>}/> 
  <Route path="achievements" element={<WorkspacePage kind="achievements"/>}/>
  <Route path="certificates" element={<WorkspacePage kind="certificates"/>}/>
  <Route path="attendance" element={<AttendancePage role="student"/>}/>
  <Route path="fees" element={<FeesPage role="student"/>}/>
  <Route path="id-card" element={<IDCardPage role="student"/>}/>
  <Route path="notifications" element={<Notifications/>}/>
  <Route path="profile" element={<StudentProfile role="student"/>}/>
  <Route path="*" element={<Navigate to="dashboard" replace/>}/>
 </Routes>;
 if(role==='teacher') return <Routes>
  <Route path="dashboard" element={<TeacherDashboard/>}/>
  <Route path="courses" element={<WorkspacePage kind="courses"/>}/>
  <Route path="students" element={<WorkspacePage kind="students"/>}/>
  <Route path="assignments" element={<WorkspacePage kind="assignments"/>}/>
  <Route path="assignments/create" element={<CreatePage kind="assignment"/>}/>
  <Route path="quizzes" element={<TeacherQuizzes/>}/> 
  <Route path="quizzes/create" element={<CreatePage kind="quiz"/>}/>
  <Route path="content" element={<WorkspacePage kind="content"/>}/>
  <Route path="content/create" element={<CreatePage kind="content"/>}/>
  <Route path="announcements" element={<Announcements role="teacher"/>}/>
  <Route path="announcements/create" element={<CreatePage kind="announcement"/>}/>
  <Route path="grades" element={<WorkspacePage kind="grades"/>}/>
  <Route path="analytics" element={<WorkspacePage kind="analytics"/>}/>
  <Route path="attendance" element={<AttendancePage role="teacher"/>}/>
  <Route path="id-cards" element={<IDCardPage role="teacher"/>}/>
  <Route path="notifications" element={<Notifications/>}/>
  <Route path="profile" element={<TeacherProfile role="teacher"/>}/>
  <Route path="*" element={<Navigate to="dashboard" replace/>}/>
 </Routes>;
 return <Routes>
  <Route path="dashboard" element={<AdminDashboard/>}/>
  <Route path="students" element={<Management kind="students"/>}/>
  <Route path="teachers" element={<Management kind="teachers"/>}/>
  <Route path="courses" element={<Management kind="courses"/>}/>
  <Route path="enrollments" element={<WorkspacePage kind="enrollments"/>}/>
  <Route path="attendance" element={<AttendancePage role="admin"/>}/>
  <Route path="fees" element={<FeesPage role="admin"/>}/>
  <Route path="id-cards" element={<IDCardPage role="admin"/>}/>
  <Route path="announcements" element={<Announcements role="admin"/>}/>
  <Route path="reports" element={<Reports/>}/>
  <Route path="logs" element={<AdminLogs/>}/>
  <Route path="notifications" element={<Notifications/>}/>
  <Route path="profile" element={<AdminProfile/>}/>
  <Route path="settings" element={<AdminProfile/>}/>
  <Route path="*" element={<Navigate to="dashboard" replace/>}/>
 </Routes>;
}
function App(){return <Routes><Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/><Route path="/blog" element={<Blog/>}/><Route path="/contact" element={<Contact/>}/><Route path="/verify-student/:studentId" element={<VerifyStudent/>}/><Route path="/login" element={<Login/>}/><Route path="/signup" element={<Signup/>}/><Route path="/verify" element={<Verify/>}/><Route path="/forgot-password" element={<Forgot/>}/><Route path="/reset-password/:token" element={<ResetPassword/>}/><Route path="/student/*" element={<RoleRoutes role="student"/>}/><Route path="/teacher/*" element={<RoleRoutes role="teacher"/>}/><Route path="/admin/*" element={<RoleRoutes role="admin"/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>;}

createRoot(document.getElementById('root')).render(<React.StrictMode><ErrorBoundary><BrowserRouter><App/></BrowserRouter></ErrorBoundary></React.StrictMode>);
