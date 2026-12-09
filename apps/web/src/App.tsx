import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout, RoleRoute } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { MyTicketsPage } from './pages/MyTicketsPage';
import { QueuePage } from './pages/QueuePage';
import { TicketDetailPage } from './pages/TicketDetailPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Layout />}>
        <Route path="/tickets" element={<RoleRoute allow={['customer']}><MyTicketsPage /></RoleRoute>} />
        <Route path="/queue" element={<RoleRoute allow={['agent', 'admin']}><QueuePage /></RoleRoute>} />
        <Route path="/tickets/:id" element={<TicketDetailPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}