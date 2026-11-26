import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import BoarderLayout from './layouts/BoarderLayout'
import LandlordLayout from './layouts/LandlordLayout'
import LguLayout from './layouts/LguLayout'
import BrowseRooms from './pages/boarder/BrowseRooms'
import RoomDetail from './pages/boarder/RoomDetail'
import SavedRooms from './pages/boarder/SavedRooms'
import MyBookings from './pages/boarder/MyBookings'
import BoarderMessages from './pages/boarder/BoarderMessages'
import Payments from './pages/boarder/Payments'
import ReportIssue from './pages/boarder/ReportIssue'
import BoarderNotifications from './pages/boarder/BoarderNotifications'
import BoarderSettings from './pages/boarder/BoarderSettings'
import Dashboard from './pages/landlord/Dashboard'
import Properties from './pages/landlord/Properties'
import PropertyView from './pages/landlord/PropertyView'
import Registration from './pages/landlord/Registration'
import Messages from './pages/landlord/Messages'
import Notifications from './pages/landlord/Notifications'
import Settings from './pages/landlord/Settings'
import LguDashboard from './pages/lgu/Dashboard'
import LguApplications from './pages/lgu/Applications'
import ReviewWindow from './pages/lgu/ReviewWindow'
import ActivityLog from './pages/lgu/ActivityLog'
import Compliance from './pages/lgu/Compliance'
import LguNotifications from './pages/lgu/LguNotifications'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route path="/boarder" element={<BoarderLayout />}>
        <Route index element={<BrowseRooms />} />
        <Route path="rooms/:id" element={<RoomDetail />} />
        <Route path="saved" element={<SavedRooms />} />
        <Route path="bookings" element={<MyBookings />} />
        <Route path="messages" element={<BoarderMessages />} />
        <Route path="payments" element={<Payments />} />
        <Route path="report" element={<ReportIssue />} />
        <Route path="notifications" element={<BoarderNotifications />} />
        <Route path="settings" element={<BoarderSettings />} />
      </Route>

      <Route path="/landlord" element={<LandlordLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="properties" element={<Properties />} />
        <Route path="properties/:id" element={<PropertyView />} />
        <Route path="registration" element={<Registration />} />
        <Route path="messages" element={<Messages />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="/lgu" element={<LguLayout />}>
        <Route index element={<LguDashboard />} />
        <Route path="applications" element={<LguApplications />}>
          <Route path=":id" element={<ReviewWindow />} />
        </Route>
        <Route path="compliance" element={<Compliance />} />
        <Route path="activity" element={<ActivityLog />} />
        <Route path="notifications" element={<LguNotifications />} />
      </Route>
    </Routes>
  )
}