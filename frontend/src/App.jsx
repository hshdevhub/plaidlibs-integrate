import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Create from "./pages/Create";
import Discover from "./pages/Discover";
import Shop from "./pages/Shop";
import Contribute from "./pages/Contribute";
import CommunityLeaderboard from "./pages/CommunityLeaderboard";
import CommunityGuidelines from "./pages/CommunityGuidelines";
import AboutUs from "./pages/About";
import ReportContent from "./pages/ReportContent";
import Faq from "./pages/Faq";
import AchievementsAndBadges from "./pages/AchievementsAndBadges";
import Plaidtionary from "./pages/Plaidtionary";
import MacQuip from "./pages/Macquip";
import GrandPlaidestry from "./pages/GrandPlaidestry";
import SeasonalEvents from "./pages/SeasonalEvents";
import DashboardLayout from "./components/Layout/DashboardLayout";
import DashboardHome from "./pages/Dashboard/Home";
import LibAte from "./pages/Dashboard/LibAte";
import MacQuipDetails from "./pages/Quips/macquip";
import DonQuipDetails from "./pages/Quips/donquip";
import DJQuipDetails from "./pages/Quips/djquip";
import McQuipDetails from "./pages/Quips/mcquip";
import ErrQuipDetails from "./pages/Quips/errquip";
import SoQuipDetails from "./pages/Quips/soquip";
import PlaidMaGen from "./pages/Dashboard/PlaidMaGen";
import CreateMode from "./pages/Dashboard/CreateMode";
import PlaidChat from "./pages/Dashboard/PlaidChat";
import Subscription from "./pages/Subscription";
import Library from "./pages/Library";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/Auth/ProtectedRoute";
import PublicOnlyRoute from "./components/Auth/PublicOnlyRoute";
import NotFound from "./pages/NotFound";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import ResetPassword from "./pages/Auth/ResetPassword";
import AuthCallback from "./pages/Auth/AuthCallback";

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<Create />} />
        <Route path="/discover" element={<Discover />} />
        <Route path="/contribute" element={<Contribute />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/community-leaderboard" element={<CommunityLeaderboard />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/achievements_and_badges" element={<AchievementsAndBadges />} />
        <Route path="/plaidtionary" element={<Plaidtionary />} />
        <Route path="/macquip" element={<MacQuip />} />
        <Route path="/grand-plaidestry" element={<GrandPlaidestry />} />
        <Route path="/seasonal-events" element={<SeasonalEvents />} />
        <Route path="/report" element={<ReportContent />} />
        <Route path="/faqs" element={<Faq />} />
        <Route path="/community-guidelines" element={<CommunityGuidelines />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="/quip/macquip" element={<MacQuipDetails />} />
        <Route path="/quip/donquip" element={<DonQuipDetails />} />
        <Route path="/quip/djquip" element={<DJQuipDetails />} />
        <Route path="/quip/djqwip" element={<DJQuipDetails />} />
        <Route path="/quip/mcquip" element={<McQuipDetails />} />
        <Route path="/quip/errquip" element={<ErrQuipDetails />} />
        <Route path="/quip/soquip" element={<SoQuipDetails />} />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/signup"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />

        {/* Password recovery. /forgot-password starts the flow; /reset-password
            is where the emailed link lands. Neither may sit behind
            PublicOnlyRoute: recovery briefly signs the user in, which would
            otherwise bounce them away from the form. */}
        <Route
          path="/forgot-password"
          element={
            <PublicOnlyRoute>
              <ForgotPassword />
            </PublicOnlyRoute>
          }
        />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth/callback" element={<AuthCallback />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="lib-ate" element={<LibAte />} />
          <Route path="plaidmagen" element={<PlaidMaGen />} />
          <Route path="create" element={<CreateMode />} />
          <Route path="chat" element={<PlaidChat />} />
          <Route path="subscription" element={<Subscription />} />
          <Route path="library" element={<Library />} />
          <Route path="profile" element={<Profile />} />
          <Route path="contribute" element={<Contribute bare />} />
          <Route path="discover" element={<Discover bare />} />
        </Route>


        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
};

export default App;
