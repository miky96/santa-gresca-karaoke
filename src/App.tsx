import { Navigate, Route, Routes } from 'react-router';
import { AdminLayout } from './ui/admin/AdminLayout';
import { LoginPage } from './ui/admin/LoginPage';
import { ResponsesPage } from './ui/admin/ResponsesPage';
import { SignupPage } from './ui/public/SignupPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<SignupPage />} />
      <Route path="/admin/login" element={<LoginPage />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<ResponsesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
