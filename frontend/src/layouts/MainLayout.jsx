import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { Footer } from '../components/common/Footer';
import { useAuth } from '../context/AuthContext';

export const MainLayout = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Landing page and catalog can be full-width
  const isLandingOrPublic = location.pathname === '/' || location.pathname === '/courses';
  const showSidebar = isAuthenticated && !isLandingOrPublic;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Navbar onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {showSidebar && <Sidebar collapsed={sidebarCollapsed} />}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 transition-all duration-200">
          <Outlet />
        </main>
      </div>

      <Footer />
    </div>
  );
};
