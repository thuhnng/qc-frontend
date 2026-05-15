import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Icons = {
  Menu: "☰",
  Dashboard: "📊",
  Products: "📋",
  ProductionLines: "🏭",
  ErrorReports: "📋",
  Users: "👥"
};

const colors = {
  bgSidebar: '#FFFFFF',
  textMain: '#1B2559',
  textSec: '#A3AED0',
  primary: '#4318FF',
  primaryLight: '#F4F7FE',
  border: '#E9EDF7'
};

const sidebarStyle = (width) => ({
  width,
  backgroundColor: colors.bgSidebar,
  position: 'fixed',
  height: '100vh',
  transition: 'width 0.3s',
  borderRight: `1px solid ${colors.border}`,
  zIndex: 100,
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  fontFamily: '"DM Sans", sans-serif'
});

const sidebarHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  padding: '25px',
  borderBottom: `1px solid ${colors.border}`,
  marginBottom: '20px'
};

const sidebarMenuButtonStyle = {
  background: 'none',
  border: 'none',
  fontSize: '24px',
  cursor: 'pointer',
  color: colors.textMain,
  marginRight: '15px'
};

const logoStyle = {
  color: colors.textMain,
  fontSize: '22px',
  fontWeight: 'bold',
  margin: 0
};

const SidebarItem = ({ icon, label, path, currentPath, navigate, isOpen }) => {
  const isActive = currentPath === path;

  return (
    <div
      onClick={() => navigate(path)}
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '15px',
        cursor: 'pointer',
        borderRadius: '10px',
        backgroundColor: isActive ? colors.primaryLight : 'transparent',
        color: isActive ? colors.textMain : colors.textSec,
        fontWeight: isActive ? 'bold' : '500',
        marginBottom: '5px',
        userSelect: 'none'
      }}
    >
      <span style={{ fontSize: '20px', marginRight: isOpen ? '15px' : '0' }}>
        {icon}
      </span>
      {isOpen && <span>{label}</span>}
      {isActive && isOpen && (
        <span style={{ marginLeft: 'auto', color: colors.primary }}>›</span>
      )}
    </div>
  );
};

function Sidebar({ isOpen, setIsOpen }) {
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem('userRole');

  const handleLogout = () => {
    if (window.confirm('Bạn muốn đăng xuất?')) {
      localStorage.clear();
      navigate('/');
    }
  };

  const menuItems = [
    { icon: Icons.Dashboard, label: 'Dashboard', path: '/dashboard' }
  ];

  if (role === 'admin') {
    menuItems.push(
      { icon: Icons.Users, label: 'Import Users', path: '/admin/import-users' }
    );
  }

  menuItems.push(
    { icon: Icons.Products, label: 'Products', path: '/working/products' },
    { icon: Icons.ProductionLines, label: 'Production Lines', path: '/production-lines' },
    { icon: Icons.ErrorReports, label: 'Error Reports', path: '/working/error-reports' }
  );

  return (
    <div style={sidebarStyle(isOpen ? '280px' : '85px')}>
      <div style={sidebarHeaderStyle}>
        <button onClick={() => setIsOpen(!isOpen)} style={sidebarMenuButtonStyle}>
          {Icons.Menu}
        </button>
        {isOpen && <h1 style={logoStyle}>HORIZON</h1>}
      </div>

      <nav style={{ width: '100%', padding: '0 15px', flex: 1 }}>
        {menuItems.map((item) => (
          <SidebarItem
            key={item.path}
            icon={item.icon}
            label={item.label}
            path={item.path}
            currentPath={location.pathname}
            navigate={navigate}
            isOpen={isOpen}
          />
        ))}
      </nav>

      <div style={{ padding: '20px', borderTop: `1px solid ${colors.border}` }}>
        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '12px',
            border: 'none',
            backgroundColor: colors.primary,
            color: '#fff',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          {isOpen ? 'Log out' : '⎋'}
        </button>
      </div>
    </div>
  );
}

export default Sidebar;