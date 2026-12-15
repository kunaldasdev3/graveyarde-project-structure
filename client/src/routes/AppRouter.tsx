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
import { NotificationsPage } from '../pages/community/NotificationsPage';
import { MessagesInboxPage } from '../pages/messages/MessagesInboxPage';
import { ChatConversationPage } from '../pages/messages/ChatConversationPage';
import { ChatInfoPage } from '../pages/messages/ChatInfoPage';
import { CreateGroupPage } from '../pages/messages/CreateGroupPage';
import { SettingsHomePage } from '../pages/settings/SettingsHomePage';
import { AccountSettingsPage } from '../pages/settings/AccountSettingsPage';
import { SavedItemsPage } from '../pages/settings/SavedItemsPage';
import { ActivityLogPage } from '../pages/settings/ActivityLogPage';
import { ArchivePage } from '../pages/settings/ArchivePage';
import { ThemesSettingsPage } from '../pages/settings/ThemesSettingsPage';
import { ChatsSettingsPage } from '../pages/settings/ChatsSettingsPage';
import { NotificationsSettingsPage } from '../pages/settings/NotificationsSettingsPage';
import { LanguageSettingsPage } from '../pages/settings/LanguageSettingsPage';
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
            <Route path="/notifications" element={<NotificationsPage />} />

            {/* Modular Messages Routes */}
            <Route path="/messages" element={<MessagesInboxPage />} />
            <Route path="/messages/new-group" element={<CreateGroupPage />} />
            <Route path="/messages/room/:roomId" element={<ChatConversationPage />} />
            <Route path="/messages/room/:roomId/info" element={<ChatInfoPage />} />

            {/* Dedicated Modular Settings Routes */}
            <Route path="/settings" element={<SettingsHomePage />} />
            <Route path="/settings/account" element={<AccountSettingsPage />} />
            <Route path="/settings/saved" element={<SavedItemsPage />} />
            <Route path="/settings/activity" element={<ActivityLogPage />} />
            <Route path="/settings/archive" element={<ArchivePage />} />
            <Route path="/settings/themes" element={<ThemesSettingsPage />} />
            <Route path="/settings/chats" element={<ChatsSettingsPage />} />
            <Route path="/settings/notifications" element={<NotificationsSettingsPage />} />
            <Route path="/settings/language" element={<LanguageSettingsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};