import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Navbar from "./components/Navbar";
import Sidebar from "./components/sidebar";
import ProtectedRoute from "./components/ProtectedRoute";
import Register from "./pages/Register";
import Login from "./pages/login";
import Profile from "./pages/profile";
import MyCommunities from "./pages/myCommunities";
import Members from "./pages/members";
import JoinRequests from "./pages/JoinRequests";
import SuperAdmin from "./pages/superAdmin";

import Chat from "./pages/chat";
import CommunityDetails from "./pages/CommunityDetails";
import Community from "./pages/communities";
import Voting from "./pages/voting";
import GuestRoute from "./components/GuestRoute";
import LoanDashboard from "./pages/LoanDashboard";
import SkillExchangeDashboard from "./pages/SkillExchangeDashboard";
import Breadcrumb from "./components/Breadcrumb";
import ChitFundList from "./pages/ChitFundList";
import ChitFundDetail from "./pages/ChitFundDetail";
import MeetingDashboard from "./pages/MeetingDashboard";
import Meeting from "./pages/Meeting";

function App() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <>
      <Navbar />
      <div className="flex">
        {isAuthenticated && <Sidebar />}
        <div className="flex-1 min-w-0">
          <Breadcrumb />
          <Routes>
            <Route
              path="/"
              element={
                <Navigate
                  to={isAuthenticated ? "/communities" : "/login"}
                  replace
                />
              }
            />
            <Route
              path="/register"
              element={
                <GuestRoute>
                  <Register />
                </GuestRoute>
              }
            />
            <Route
              path="/login"
              element={
                <GuestRoute>
                  <Login />
                </GuestRoute>
              }
            />
            <Route
              path="/communities"
              element={
                <ProtectedRoute>
                  <Community />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/community/:communityId/chat"
              element={
                <ProtectedRoute>
                  <Chat />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-communities"
              element={
                <ProtectedRoute>
                  <MyCommunities />
                </ProtectedRoute>
              }
            />
            <Route
              path="/members"
              element={
                <ProtectedRoute>
                  <Members />
                </ProtectedRoute>
              }
            />

            <Route
              path="/superadmin"
              element={
                <ProtectedRoute adminOnly>
                  <SuperAdmin />
                </ProtectedRoute>
              }
            />

            <Route
              path="/community/:communityId"
              element={
                <ProtectedRoute>
                  <CommunityDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/community/:communityId/requests"
              element={
                <ProtectedRoute adminOnly>
                  <JoinRequests />
                </ProtectedRoute>
              }
            />
            <Route
              path="/community/:communityId/voting"
              element={
                <ProtectedRoute>
                  <Voting />
                </ProtectedRoute>
              }
            />
            <Route
              path="/community/:communityId/loans"
              element={
                <ProtectedRoute>
                  <LoanDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/community/:communityId/skill-exchange"
              element={
                <ProtectedRoute>
                  <SkillExchangeDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/community/:communityId/chitfund/"
              element={
                <ProtectedRoute>
                  <ChitFundList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/community/:communityId/chitfund/:cycleId"
              element={
                <ProtectedRoute>
                  <ChitFundDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/community/:communityId/meeting"
              element={
                <ProtectedRoute>
                  <MeetingDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/community/:communityId/meeting/:roomId"
              element={
                <ProtectedRoute>
                  <Meeting />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </div>
    </>
  );
}

export default App;
