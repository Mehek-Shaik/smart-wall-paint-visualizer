import React, { useState, useEffect } from 'react';
import { User } from './types';
import { api, authStorage } from './services/api';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// Public pages
import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';

// User pages
import { UserDashboard } from './pages/user/UserDashboard';
import { UploadRoom } from './pages/user/UploadRoom';
import { WallPaintVisualizer } from './pages/user/WallPaintVisualizer';
import { SavedDesigns } from './pages/user/SavedDesigns';
import { ProjectDetails } from './pages/user/ProjectDetails';
import { ProfilePage } from './pages/user/ProfilePage';

// Admin pages
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ManageUsers } from './pages/admin/ManageUsers';
import { ManageColors } from './pages/admin/ManageColors';
import { ManagePatterns } from './pages/admin/ManagePatterns';
import { ManageProjects } from './pages/admin/ManageProjects';

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<string>('landing');
  const [routeParam, setRouteParam] = useState<string | undefined>(undefined);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const user = authStorage.getUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  const navigate = (route: string, param?: string) => {
    // Route protection checks
    const protectedUserRoutes = [
      'dashboard',
      'upload-room',
      'visualizer',
      'saved-designs',
      'project-details',
      'profile',
    ];

    const protectedAdminRoutes = [
      'admin/dashboard',
      'admin/users',
      'admin/colors',
      'admin/patterns',
      'admin/projects',
    ];

    const user = authStorage.getUser();

    if (protectedUserRoutes.includes(route) && !user) {
      setCurrentRoute('login');
      setRouteParam(undefined);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (protectedAdminRoutes.includes(route) && (!user || user.role !== 'ADMIN')) {
      setCurrentRoute('admin/login');
      setRouteParam(undefined);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setCurrentRoute(route);
    setRouteParam(param);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    if (authStorage.getToken()) {
      api.logout().catch(() => {
        // Always clear local session even if token already expired
      });
    }
    authStorage.clearSession();
    setCurrentUser(null);
    navigate('landing');
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      <Navbar
        currentUser={currentUser}
        currentRoute={currentRoute}
        navigate={navigate}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {/* PUBLIC */}
        {currentRoute === 'landing' && <LandingPage navigate={navigate} />}
        {currentRoute === 'login' && (
          <LoginPage navigate={navigate} onLoginSuccess={handleLoginSuccess} />
        )}
        {currentRoute === 'register' && (
          <RegisterPage navigate={navigate} onLoginSuccess={handleLoginSuccess} />
        )}

        {/* USER */}
        {currentRoute === 'dashboard' && currentUser && (
          <UserDashboard currentUser={currentUser} navigate={navigate} />
        )}
        {currentRoute === 'upload-room' && <UploadRoom navigate={navigate} />}
        {currentRoute === 'visualizer' && (
          <WallPaintVisualizer
            projectId={routeParam}
            onUserUpdated={setCurrentUser}
            navigate={navigate}
          />
        )}
        {currentRoute === 'saved-designs' && <SavedDesigns navigate={navigate} />}
        {currentRoute === 'project-details' && routeParam && (
          <ProjectDetails projectId={routeParam} navigate={navigate} />
        )}
        {currentRoute === 'profile' && currentUser && (
          <ProfilePage
            currentUser={currentUser}
            onUserUpdated={setCurrentUser}
            navigate={navigate}
          />
        )}

        {/* ADMIN */}
        {currentRoute === 'admin/login' && (
          <AdminLogin navigate={navigate} onLoginSuccess={handleLoginSuccess} />
        )}
        {currentRoute === 'admin/dashboard' && <AdminDashboard navigate={navigate} />}
        {currentRoute === 'admin/users' && <ManageUsers navigate={navigate} />}
        {currentRoute === 'admin/colors' && <ManageColors navigate={navigate} />}
        {currentRoute === 'admin/patterns' && <ManagePatterns navigate={navigate} />}
        {currentRoute === 'admin/projects' && <ManageProjects navigate={navigate} />}
      </main>

      <Footer navigate={navigate} />
    </div>
  );
}
