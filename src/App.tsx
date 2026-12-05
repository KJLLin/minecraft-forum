import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider, ToastProvider } from "./state";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { CategoryPage } from "./pages/CategoryPage";
import { ThreadPage } from "./pages/ThreadPage";
import { NewThreadPage } from "./pages/NewThreadPage";
import { AuthPage } from "./pages/AuthPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SearchPage, LeaderboardPage, CategoriesPage, NotificationsPage, NotFound } from "./pages/Discover";
import { AdminPage } from "./pages/AdminPage";

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/c/:slug" element={<CategoryPage />} />
              <Route path="/t/:id" element={<ThreadPage />} />
              <Route path="/new" element={<NewThreadPage />} />
              <Route path="/login" element={<AuthPage />} />
              <Route path="/u/:username" element={<ProfilePage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
