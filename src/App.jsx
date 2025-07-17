import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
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
import Errquip from "./pages/Dashboard/Quips/errquip";
import MacQuipDetails from "./pages/Dashboard/Quips/macquip";
import McQuipDetails from "./pages/Dashboard/Quips/mcquip";
import SoQuipDetails from "./pages/Dashboard/Quips/soquip";
import DonQuipDetails from "./pages/Dashboard/Quips/donquip";
import DJQuipDetails from "./pages/Dashboard/Quips/djquip";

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
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Register />} />

        <Route path="/dashboard" element={<DashboardLayout />} />
        <Route path="/dashboard/quip/errquip" element={<DashboardLayout> <Errquip /></DashboardLayout>} />
        <Route path="/dashboard/quip/macquip" element={<DashboardLayout> <MacQuipDetails /></DashboardLayout>} />
        <Route path="/dashboard/quip/mcquip" element={<DashboardLayout> <McQuipDetails /></DashboardLayout>} />
        <Route path="/dashboard/quip/soquip" element={<DashboardLayout> <SoQuipDetails /></DashboardLayout>} />
        <Route path="/dashboard/quip/donquip" element={<DashboardLayout> <DonQuipDetails /></DashboardLayout>} />
        <Route path="/dashboard/quip/djquip" element={<DashboardLayout> <DJQuipDetails /></DashboardLayout>} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
