import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation, useNavigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

import Layout from './components/Layout';
import Home from './pages/Home';
import Services from './pages/Services';
import About from './pages/About';
import Contact from './pages/Contact';
import CaseStudies from './pages/CaseStudies';
import OurProcess from './pages/OurProcess';
import Industries from './pages/Industries';
import WhyPlait from './pages/WhyPlait';
import MetaOnboarding from './pages/MetaOnboarding';
import TikTokOnboarding from './pages/TikTokOnboarding';
import GoogleAdsOnboarding from './pages/GoogleAdsOnboarding';
import Book from './pages/Book';
import Blog from './pages/Blog';
import BlogPostDetail from './pages/BlogPostDetail';
import Privacy from './pages/Privacy';
import ProtectedRoute from '@/components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ClientPortal from './pages/ClientPortal';
import Library from './pages/Library';
import Clients from './pages/Clients';
import ClientBuilder from './pages/ClientBuilder';
import ShopifyChecklist from './pages/ShopifyChecklist';
import AccessNotSetUp from './pages/AccessNotSetUp';
import Principles from './pages/Principles';
import PartnershipHQ from './pages/PartnershipHQ';
import GoToMarket from './pages/GoToMarket';
import FunnelPlan from './pages/FunnelPlan';
import ReportView from './pages/ReportView';
import SwipeFileView from './pages/SwipeFileView';
import PlanShareView from './pages/PlanShareView';
import AdminReports from './pages/admin/Reports';
import AttributionDashboard from './pages/attribution/Dashboard';
import AttributionProjectPage from './pages/attribution/ProjectPage';
import { useEffect } from 'react';
import { base44 } from "@/api/base44Client";

// Login-free share links: client reports (/r/code) and the go-to-market doc.
const isPublicSharePath = (path) =>
  /^\/r\/[a-z0-9]+$/i.test(path) ||
  /^\/s\/[a-z0-9]+$/i.test(path) ||
  /^\/p\/[a-z0-9]+$/i.test(path) ||
  path === "/partnership/gtm";

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin, isAuthenticated, user, checkUserAuth } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoadingAuth || isLoadingPublicSettings || authError || !isAuthenticated || !user) return;
    const path = location.pathname;
    if (isPublicSharePath(path)) return;
    if (user.role === "admin") {
      // One-time redirect after Google OAuth so admins land in the builder.
      if (sessionStorage.getItem("plait_post_oauth") === "1") {
        sessionStorage.removeItem("plait_post_oauth");
        navigate("/admin/clients", { replace: true });
      }
      return;
    }
    // Root always renders the public home page for every user type.
    if (path === "/") return;
    const slug = user.client_slug || user.data?.client_slug;
    if (!slug) {
      (async () => {
        try {
          const res = await base44.functions.invoke("finalizeUserAccess", {});
          if (res?.data?.repaired && res.data.client_slug) {
            await checkUserAuth();
          } else {
            navigate("/access-not-setup", { replace: true });
          }
        } catch (e) {
          navigate("/access-not-setup", { replace: true });
        }
      })();
      return;
    }
  }, [isLoadingAuth, isLoadingPublicSettings, authError, isAuthenticated, user, location.pathname, checkUserAuth, navigate]);

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white">
        <div className="w-7 h-7 border-4 border-gray-100 border-t-[#4F46E5] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Shared public links (client reports, go-to-market doc) must never bounce to a login.
      if (!isPublicSharePath(location.pathname)) {
        navigateToLogin();
        return null;
      }
    }
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/creativelogin" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/partnership" element={<PartnershipHQ />} />
      <Route path="/partnership/gtm" element={<GoToMarket />} />
      <Route path="/partnership/funnel" element={<FunnelPlan />} />
      <Route path="/partnership/sales-funnel" element={<Navigate to="/partnership/funnel" replace />} />
      <Route path="/r/:code" element={<ReportView />} />
      <Route path="/s/:code" element={<SwipeFileView />} />
      <Route path="/p/:code" element={<PlanShareView />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/case-studies" element={<CaseStudies />} />
        <Route path="/our-process" element={<OurProcess />} />
        <Route path="/industries" element={<Industries />} />
        <Route path="/why-plait" element={<WhyPlait />} />
        <Route path="/meta-onboarding" element={<MetaOnboarding />} />
        <Route path="/tiktok-onboarding" element={<TikTokOnboarding />} />
        <Route path="/google-ads-onboarding" element={<GoogleAdsOnboarding />} />
        <Route path="/book" element={<Book />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPostDetail />} />
        <Route path="/privacy" element={<Privacy />} />
      </Route>
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/creativelogin" replace />} />}>
        <Route path="/client" element={<ClientPortal />} />
        <Route path="/library" element={<Library />} />
        <Route path="/admin/clients" element={<Clients />} />
        <Route path="/admin/clients/:clientId" element={<ClientBuilder />} />
        <Route path="/admin/reports" element={<AdminReports />} />
        <Route path="/shopify-builds" element={<ShopifyChecklist />} />
        <Route path="/access-not-setup" element={<AccessNotSetUp />} />
        <Route path="/attribution" element={<AttributionDashboard />} />
        <Route path="/attribution/:projectId" element={<AttributionProjectPage />} />
        <Route path="/principles" element={<Principles />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App