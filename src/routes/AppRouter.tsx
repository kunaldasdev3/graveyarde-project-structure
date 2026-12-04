import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { SiteLayout } from "../components/layout/SiteLayout";
import { Page } from "../pages/Page";
import { paths } from "./routePaths";

const page = (title: string, description?: string) => (
  <Page title={title} description={description} />
);

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path={paths.home} element={page("Nothing Has to Stay Buried.", "A place to preserve forgotten projects and help promising ideas find a second life.")} />
          <Route path={paths.explore} element={page("Explore Projects")} />
          <Route path={paths.categories} element={page("Categories")} />
          <Route path={paths.trending} element={page("Trending Projects")} />
          <Route path={paths.resurrection} element={page("Resurrection")} />
          <Route path={paths.successStories} element={page("Resurrection Stories")} />
          <Route path={paths.community} element={page("Community")} />
          <Route path={paths.about} element={page("About GRAVEYARDE")} />
          <Route path={paths.signIn} element={page("Sign In")} />
          <Route path={paths.signUp} element={page("Create Account")} />
          <Route path={paths.forgotPassword} element={page("Reset Password")} />
          <Route path={paths.submitProject} element={page("Submit a Project")} />
          <Route path={paths.project} element={page("Project Details")} />
          <Route path={paths.editProject} element={page("Edit Project")} />
          <Route path={paths.userProfile} element={page("Creator Profile")} />
          <Route path={paths.dashboard} element={page("Your Dashboard")} />
          <Route path={paths.myProjects} element={page("My Projects")} />
          <Route path={paths.proposals} element={page("Resurrection Proposals")} />
          <Route path={paths.bookmarks} element={page("Saved Projects")} />
          <Route path={paths.messages} element={page("Messages")} />
          <Route path={paths.messageThread} element={page("Conversation")} />
          <Route path={paths.notifications} element={page("Notifications")} />
          <Route path={paths.settings} element={page("Settings")} />
          <Route path={paths.admin} element={page("Admin Overview")} />
          <Route path={paths.adminProjects} element={page("Project Moderation")} />
          <Route path={paths.adminReports} element={page("Content Reports")} />
          <Route path={paths.notFound} element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
