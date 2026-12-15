import { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function Layout({ children, showSidebar = true }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Navbar
        showMenuButton={showSidebar}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />
      <div className="main-layout">
        {showSidebar && (
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        )}
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
