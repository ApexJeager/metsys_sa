/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Profile } from './types.js';

// Views imports
import { LoginView } from './components/views/LoginView.js';
import { DeveloperControlCenterView } from './components/views/DeveloperControlCenterView.js';
import { LeaderDashboardView } from './components/views/LeaderDashboardView.js';
import { LeaderReportsView } from './components/views/LeaderReportsView.js';
import { PiloteDashboardView } from './components/views/PiloteDashboardView.js';
import { PiloteChildProfileView } from './components/views/PiloteChildProfileView.js';
import { PiloteScoringView } from './components/views/PiloteScoringView.js';
import { PiloteReportsView } from './components/views/PiloteReportsView.js';
import { PiloteNewReportView } from './components/views/PiloteNewReportView.js';
import { UnauthorizedView } from './components/views/UnauthorizedView.js';

export default function App() {
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [currentRoute, setCurrentRoute] = useState<string>('login');
  const [booting, setBooting] = useState(true);

  // Authentication status boot check
  useEffect(() => {
    const cachedUser = localStorage.getItem('astronaute_session_user');
    const cachedRoute = localStorage.getItem('astronaute_session_route');

    if (cachedUser) {
      try {
        const parsed = JSON.parse(cachedUser);
        setCurrentUser(parsed);
        if (cachedRoute) {
          setCurrentRoute(cachedRoute);
        } else {
          // Direct default role redirect
          const defaultRoute = getHomeRoute(parsed.role);
          setCurrentRoute(defaultRoute);
        }
      } catch (e) {
        localStorage.removeItem('astronaute_session_user');
      }
    }
    setBooting(false);
  }, []);

  // Helper: Get root home view relative to user rank/role limits
  const getHomeRoute = (role: string): string => {
    if (role === 'developer') return 'developer/control-center';
    if (role === 'leader') return 'leader/dashboard';
    if (role === 'pilote' || role === 'copilote') return 'pilote/dashboard';
    return 'login';
  };

  const handleLoginSuccess = (user: Profile) => {
    setCurrentUser(user);
    localStorage.setItem('astronaute_session_user', JSON.stringify(user));
    const targetRoute = getHomeRoute(user.role);
    navigateTo(targetRoute);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('astronaute_session_user');
    localStorage.removeItem('astronaute_session_route');
    setCurrentRoute('login');
  };

  const navigateTo = (route: string) => {
    localStorage.setItem('astronaute_session_route', route);
    setCurrentRoute(route);
  };

  // Guard routing validations
  const renderView = () => {
    if (booting) {
      return (
        <div id="booting-loader" className="stars-bg min-h-screen flex items-center justify-center">
          <span className="text-sm font-semibold text-text-muted font-display tracking-widest animate-pulse">
            CHARGEMENT D'ORBITE ASBF...
          </span>
        </div>
      );
    }

    if (!currentUser || currentRoute === 'login') {
      return <LoginView onLoginSuccess={handleLoginSuccess} />;
    }

    // Role Route Protection Layer
    const userRole = currentUser.role;

    // developer safeguards
    if (currentRoute.startsWith('developer/') && userRole !== 'developer') {
      return <UnauthorizedView onNavigate={navigateTo} />;
    }

    // leader safeguards
    if (currentRoute.startsWith('leader/') && userRole !== 'leader' && userRole !== 'developer') {
      return <UnauthorizedView onNavigate={navigateTo} />;
    }

    // pilote/copilote safeguards
    if (currentRoute.startsWith('pilote/') && userRole !== 'pilote' && userRole !== 'copilote' && userRole !== 'developer') {
      return <UnauthorizedView onNavigate={navigateTo} />;
    }

    // Active Switch Roster Page Selector
    switch (currentRoute) {
      case 'developer/control-center':
        return (
          <DeveloperControlCenterView
            currentUser={currentUser}
            onLogout={handleLogout}
            onNavigate={navigateTo}
          />
        );
      case 'leader/dashboard':
        return (
          <LeaderDashboardView
            currentUser={currentUser}
            onLogout={handleLogout}
            onNavigate={navigateTo}
          />
        );
      case 'leader/reports':
        return (
          <LeaderReportsView
            currentUser={currentUser}
            onNavigate={navigateTo}
          />
        );
      case 'pilote/dashboard':
        return (
          <PiloteDashboardView
            currentUser={currentUser}
            onLogout={handleLogout}
            onNavigate={navigateTo}
          />
        );
      case 'pilote/scoring':
        return (
          <PiloteScoringView
            currentUser={currentUser}
            onNavigate={navigateTo}
          />
        );
      case 'pilote/reports':
        return (
          <PiloteReportsView
            currentUser={currentUser}
            onNavigate={navigateTo}
          />
        );
      case 'pilote/reports/new':
        return (
          <PiloteNewReportView
            currentUser={currentUser}
            onNavigate={navigateTo}
          />
        );
      case 'unauthorized':
        return <UnauthorizedView onNavigate={navigateTo} />;
    }

    // Sub-path: if navigating child profile
    if (currentRoute.startsWith('pilote/children/')) {
      const childId = currentRoute.substring(16); // extract id
      return (
        <PiloteChildProfileView
          currentUser={currentUser}
          childId={childId}
          onNavigate={navigateTo}
        />
      );
    }

    // Default Fallback
    return <UnauthorizedView onNavigate={navigateTo} />;
  };

  return (
    <div id="astronautes-root-view" className="bg-bg-space min-h-screen text-text-primary antialiased relative">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentRoute}
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.25 }}
          className="min-h-screen"
        >
          {renderView()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
