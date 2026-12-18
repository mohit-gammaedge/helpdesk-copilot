// // import { Navigate, Route, Routes } from 'react-router-dom';
// // import { Layout, RoleRoute } from './components/Layout';
// // import { LoginPage } from './pages/LoginPage';
// // import { MyTicketsPage } from './pages/MyTicketsPage';
// // import { QueuePage } from './pages/QueuePage';
// // import { TicketDetailPage } from './pages/TicketDetailPage';

// // export default function App() {
// //   return (
// //     <Routes>
// //       <Route path="/login" element={<LoginPage />} />
// //       <Route element={<Layout />}>
// //         <Route path="/tickets" element={<RoleRoute allow={['customer']}><MyTicketsPage /></RoleRoute>} />
// //         <Route path="/queue" element={<RoleRoute allow={['agent', 'admin']}><QueuePage /></RoleRoute>} />
// //         <Route path="/tickets/:id" element={<TicketDetailPage />} />
// //       </Route>
// //       <Route path="*" element={<Navigate to="/login" replace />} />
// //     </Routes>
// //   );
// // }
// import { Navigate, Route, Routes } from 'react-router-dom';
// import { Layout, RoleRoute } from './components/Layout';
// // import { LoginPage } from './pages/LoginPage';
// // import {LoginPage} from './pages/LoginPage'
// import { MyTicketsPage } from './pages/MyTicketsPage';
// import { QueuePage } from './pages/QueuePage';
// import { SignupPage } from './pages/SignupPage';
// import {LoginPage} from './pages/LoginPage';
// import { TicketDetailPage } from './pages/TicketDetailPage';

// export default function App() {
//   return (
//     <Routes>
//       <Route path="/signup" element={<SignupPage />} />
//       <Route path="/login" element={<LoginPage />} />

//       <Route element={<Layout />}>
//         <Route path="/tickets" element={<RoleRoute allow={['customer']}><MyTicketsPage /></RoleRoute>} />
//         <Route path="/queue" element={<RoleRoute allow={['agent', 'admin']}><QueuePage /></RoleRoute>} />
//         <Route path="/tickets/:id" element={<TicketDetailPage />} />
//       </Route>

//       <Route path="*" element={<Navigate to="/login" replace />} />
//     </Routes>
//   );
// }

import { Toaster } from 'react-hot-toast';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout, RoleRoute } from './components/Layout';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { SignupPage } from './pages/SignupPage';
import { TicketDetailPage } from './pages/TicketDetailPage';
import { TicketsPage } from './pages/TicketsPage';
import { KnowledgeBasePage } from './pages/KnowledgeBasePage';

export default function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ style: { fontSize: '14px' } }} />
      <Routes>
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/tickets" element={<TicketsPage />} />
          <Route path="/tickets/open" element={<TicketsPage status="open" />} />
          <Route path="/tickets/in-progress" element={<TicketsPage status="in_progress" />} />
          <Route path="/tickets/resolved" element={<TicketsPage status="resolved" />} />
          <Route path="/tickets/closed" element={<TicketsPage status="closed" />} />
          <Route path="/tickets/:id" element={<TicketDetailPage />} />

          {/* <Route path="/knowledge-base" element={<RoleRoute allow={['agent', 'admin']}><ComingSoonPage title="Knowledge Base" /></RoleRoute>} /> */}
          <Route path="/analytics" element={<RoleRoute allow={['admin']}><ComingSoonPage title="Analytics" /></RoleRoute>} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/knowledge-base" element={<RoleRoute allow={['agent', 'admin']}><KnowledgeBasePage /></RoleRoute>} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}