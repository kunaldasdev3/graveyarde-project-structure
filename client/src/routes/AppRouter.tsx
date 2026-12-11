import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SiteLayout } from '../components/layout/SiteLayout';
import { HomePage } from '../pages/public/HomePage';
import { AuthPage } from '../pages/auth/AuthPage';
import { SubmitProjectPage } from '../pages/projects/SubmitProjectPage';
import { ProjectDetailPage } from '../pages/projects/ProjectDetailPage';
import { DashboardPage } from '../pages/dashboard/DashboardPage';
import { TeamWorkspacePage } from '../pages/projects/TeamWorkspacePage';
import { UserProfilePage } from '../pages/community/UserProfilePage';
import { SettingsPage } from '../pages/community/SettingsPage';
import { NotificationsPage } from '../pages/community/NotificationsPage';
import { MessagesPage } from '../pages/messages/MessagesPage';
import { CreateGroupPage } from '../pages/messages/CreateGroupPage';
import { ChatRoomPage } from '../pages/messages/ChatRoomPage';
import { AuthProvider } from '../contexts/AuthContext';

export const AppRouter: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/submit" element={<SubmitProjectPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/workspace/:projectId" element={<TeamWorkspacePage />} />
            <Route path="/profile" element={<UserProfilePage />} />
            <Route path="/u/:username" element={<UserProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/settings/:section" element={<SettingsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/messages/new-group" element={<CreateGroupPage />} />
            <Route path="/messages/room/:roomId" element={<ChatRoomPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};