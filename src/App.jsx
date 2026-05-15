import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import Dashboard from './Dashboard';
import AdminUsers from './AdminUsers';
import ErrorReports from './ErrorReports';
import Products from './Products';
import ProductionLines from './ProductionLines';
import AppLayout from './AppLayout';

// ==========================================
// TRẠM GÁC: KIỂM TRA QUYỀN THEO ROLE
// ==========================================
const RoleRoute = ({ children, allowedRoles }) => {
  const role = localStorage.getItem('userRole');

  useEffect(() => {
    if (role && !allowedRoles.includes(role)) {
      alert('Cảnh báo: Bạn không có quyền truy cập khu vực này!');
    }
  }, [role, allowedRoles]);

  if (!role) {
    return <Navigate to="/" replace />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route path="/" element={<Login />} />

        {/* Dashboard tổng quan */}
        <Route
          path="/dashboard"
          element={
            <RoleRoute allowedRoles={['admin', 'manager', 'qa', 'qc', 'operator']}>
              <AppLayout>
                <Dashboard />
              </AppLayout>
            </RoleRoute>
          }
        />

        {/* Admin import users */}
        <Route
          path="/admin/import-users"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <AppLayout>
                <AdminUsers />
              </AppLayout>
            </RoleRoute>
          }
        />

        {/* Khu làm việc cho QA/QC */}
        <Route
          path="/working/products"
          element={
            <RoleRoute allowedRoles={['qa', 'qc', 'manager', 'admin']}>
              <AppLayout>
                <Products />
              </AppLayout>
            </RoleRoute>
          }
        />

        <Route
          path="/working/error-reports"
          element={
            <RoleRoute allowedRoles={['qa', 'qc', 'manager', 'admin']}>
              <AppLayout>
                <ErrorReports />
              </AppLayout>             
            </RoleRoute>
          }
        />

        {/* Production Lines */}
        <Route
          path="/production-lines"
          element={
            <RoleRoute allowedRoles={['admin', 'manager', 'qa', 'qc', 'operator']}>
              <AppLayout>
                <ProductionLines /> 
              </AppLayout>
            </RoleRoute>
          }
        />

        {/* Route cũ
        <Route path="/admin" element={<Navigate to="/admin/import-users" replace />} />
        <Route path="/products" element={<Navigate to="/working/products" replace />} />
        <Route path="/error-reports" element={<Navigate to="/working/error-reports" replace />} /> */}

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;