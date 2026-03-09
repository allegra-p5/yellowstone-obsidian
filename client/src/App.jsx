import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Public pages
import Landing from './pages/public/Landing';
import Overview from './pages/public/Overview';
import Team from './pages/public/Team';
import Market from './pages/public/Market';
import Terms from './pages/public/Terms';
import RequestAccess from './pages/public/RequestAccess';

// Auth
import Login from './pages/auth/Login';

// Dashboard (protected)
import Dashboard from './pages/dashboard/Dashboard';
import AgentChat from './pages/dashboard/AgentChat';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/overview" element={<Overview />} />
        <Route path="/team" element={<Team />} />
        <Route path="/market" element={<Market />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/access" element={<RequestAccess />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />

        {/* Protected */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/chat/:agentId" element={
          <ProtectedRoute>
            <AgentChat />
          </ProtectedRoute>
        } />
      </Route>
    </Routes>
  );
}
