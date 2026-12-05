import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider, ToastProvider } from "./state";
import { Layout } from "./components/Layout";
import { ErrorBoundary } from "./components/ErrorBoundary";

const Home = lazy(() => import("./pages/Home").then((m) => ({ default: m.Home })));
const CategoryPage = lazy(() => import("./pages/CategoryPage").then((m) => ({ default: m.CategoryPage })));
const ThreadPage = lazy(() => import("./pages/ThreadPage").then((m) => ({ default: m.ThreadPage })));
const NewThreadPage = lazy(() => import("./pages/NewThreadPage").then((m) => ({ default: m.NewThreadPage })));
const AuthPage = lazy(() => import("./pages/AuthPage").then((m) => ({ default: m.AuthPage })));
const ProfilePage = lazy(() => import("./pages/ProfilePage").then((m) => ({ default: m.ProfilePage })));
const AdminPage = lazy(() => import("./pages/AdminPage").then((m) => ({ default: m.AdminPage })));
const SearchPage = lazy(() => import("./pages/Discover").then((m) => ({ default: m.SearchPage })));
const LeaderboardPage = lazy(() => import("./pages/Discover").then((m) => ({ default: m.LeaderboardPage })));
const CategoriesPage = lazy(() => import("./pages/Discover").then((m) => ({ default: m.CategoriesPage })));
const NotificationsPage = lazy(() => import("./pages/Discover").then((m) => ({ default: m.NotificationsPage })));
const NotFound = lazy(() => import("./pages/Discover").then((m) => ({ default: m.NotFound })));

function RouteFallback() {
  return (
    <div className="container route-fallback" aria-busy="true" aria-live="polite">
      <span className="sr-only">正在加载页面</span>
      <div className="skeleton-line" style={{ width: "18%", height: 10 }} />
      <div className="skeleton-line" style={{ width: "46%", height: 24, marginTop: 16 }} />
      <div className="skeleton-panel">
        <div className="skeleton-line" style={{ width: "70%" }} />
        <div className="skeleton-line" style={{ width: "90%" }} />
        <div className="skeleton-line" style={{ width: "55%" }} />
      </div>
      <div className="skeleton-panel">
        <div className="skeleton-line" style={{ width: "80%" }} />
        <div className="skeleton-line" style={{ width: "60%" }} />
      </div>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <ErrorBoundary>
            <Layout>
              {/* Boundary lives inside the shell so a broken page keeps the header and dock usable. */}
              <ErrorBoundary>
                <Suspense fallback={<RouteFallback />}>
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
                </Suspense>
              </ErrorBoundary>
            </Layout>
          </ErrorBoundary>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
