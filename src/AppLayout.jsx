import React, { useState } from 'react';
import Sidebar from './Sidebar';

function AppLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F4F7FE' }}>
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <div
        style={{
          flex: 1,
          marginLeft: isSidebarOpen ? '280px' : '85px',
          transition: 'margin-left 0.3s',
          minHeight: '100vh'
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default AppLayout;