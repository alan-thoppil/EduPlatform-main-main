import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import SessionValidator from './SessionValidator';
import RegisterPage from './RegisterPage';
import LoginPage from './LoginPage';
import LandingPage from './LandingPage';
import HomePage from './HomePage';
import Dashboard from './Dashboard';
import BrowseCourses from './BrowseCourses';
import ProfilePage from './ProfilePage';
import ResumeBuilder from './ResumeBuilder';
import MentorsPage from './MentorsPage';
import ChatPage from './ChatPage';
import CreateCoursePage from './CreateCoursePage';
import CourseDetailsPage from './CourseDetailsPage';
import StudentRequestsPage from './StudentRequestsPage';
import MyCoursesPage from './MyCoursesPage';
import EditCoursePage from './EditCoursePage';
import AdminDashboard from './AdminDashboard';
import ManageStudentsPage from './ManageStudentsPage';

const ProtectedRoute = ({ children }) => {
    const userInfo = localStorage.getItem("userInfo");
    if (!userInfo) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

function App() {
  return (
    <Router>
      <SessionValidator>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/courses" element={<ProtectedRoute><BrowseCourses /></ProtectedRoute>} />
          <Route path="/courses/:id" element={<ProtectedRoute><CourseDetailsPage /></ProtectedRoute>} />
          <Route path="/create-course" element={<ProtectedRoute><CreateCoursePage /></ProtectedRoute>} />
          <Route path="/my-courses" element={<ProtectedRoute><MyCoursesPage /></ProtectedRoute>} />
          <Route path="/edit-course/:id" element={<ProtectedRoute><EditCoursePage /></ProtectedRoute>} />
          <Route path="/student-requests" element={<ProtectedRoute><StudentRequestsPage /></ProtectedRoute>} />
          <Route path="/manage-students" element={<ProtectedRoute><ManageStudentsPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/resume" element={<ProtectedRoute><ResumeBuilder /></ProtectedRoute>} />
          <Route path="/mentors" element={<ProtectedRoute><MentorsPage /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        </Routes>
      </SessionValidator>
    </Router>
  );
}

export default App;
