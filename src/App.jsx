import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { adminApi, customerApi, managerApi } from './api.js';
import { AuthProvider } from './auth/AuthContext.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import ManagerLayout from './components/ManagerLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Bookings from './pages/Bookings.jsx';
import Dashboard from './pages/Dashboard.jsx';
import JobCardDetail from './pages/JobCardDetail.jsx';
import JobCards from './pages/JobCards.jsx';
import Login from './pages/Login.jsx';
import ManagerServices from './pages/ManagerServices.jsx';
import MyWorkshop from './pages/MyWorkshop.jsx';
import NewJobCard from './pages/NewJobCard.jsx';
import Overview from './pages/Overview.jsx';
import Profile from './pages/Profile.jsx';
import ServiceCategories from './pages/ServiceCategories.jsx';
import Users from './pages/Users.jsx';
import EditWorkshop from './pages/EditWorkshop.jsx';
import VehicleDetail from './pages/VehicleDetail.jsx';
import Vehicles from './pages/Vehicles.jsx';
import Workshops from './pages/Workshops.jsx';
import AccountLayout from './user/components/AccountLayout.jsx';
import SiteLayout from './user/components/SiteLayout.jsx';
import AccountPage from './user/pages/AccountPage.jsx';
import BookPage from './user/pages/BookPage.jsx';
import BookingsPage from './user/pages/BookingsPage.jsx';
import HomePage from './user/pages/HomePage.jsx';
import JobDetailPage from './user/pages/JobDetailPage.jsx';
import JobsPage from './user/pages/JobsPage.jsx';
import LoginPage from './user/pages/LoginPage.jsx';
import RegisterPage from './user/pages/RegisterPage.jsx';
import VehiclesPage from './user/pages/VehiclesPage.jsx';

export default function App() {
  return (
    <Routes>
      {/* The keys keep the admin, manager and customer sessions completely separate. */}
      <Route
        element={
          <AuthProvider key="admin" client={adminApi}>
            <Outlet />
          </AuthProvider>
        }
      >
        <Route
          path="/admin/login"
          element={
            <Login
              title="Admin Login"
              subtitle="Garage admin panel"
              home="/admin"
              otherLink={['/manager/login', 'Workshop manager? Log in here']}
            />
          }
        />
        <Route element={<ProtectedRoute loginPath="/admin/login" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="workshops" element={<Workshops />} />
            <Route path="workshops/:id" element={<EditWorkshop />} />
            <Route path="categories" element={<ServiceCategories />} />
            <Route path="users" element={<Users />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>
      </Route>

      <Route
        element={
          <AuthProvider key="manager" client={managerApi}>
            <Outlet />
          </AuthProvider>
        }
      >
        <Route
          path="/manager/login"
          element={
            <Login
              title="Manager Login"
              subtitle="Workshop manager panel"
              home="/manager"
              otherLink={['/admin/login', 'Admin? Log in here']}
            />
          }
        />
        <Route element={<ProtectedRoute loginPath="/manager/login" />}>
          <Route path="/manager" element={<ManagerLayout />}>
            <Route index element={<Overview />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="job-cards" element={<JobCards />} />
            <Route path="job-cards/new" element={<NewJobCard />} />
            <Route path="job-cards/:id" element={<JobCardDetail />} />
            <Route path="vehicles" element={<Vehicles />} />
            <Route path="vehicles/:id" element={<VehicleDetail />} />
            <Route path="services" element={<ManagerServices />} />
            <Route path="workshop" element={<MyWorkshop />} />
          </Route>
        </Route>
      </Route>

      {/* The customer side: public home page, log in, sign up and account. */}
      <Route
        element={
          <AuthProvider key="customer" client={customerApi}>
            <SiteLayout />
          </AuthProvider>
        }
      >
        <Route path="/" element={<HomePage />} />
        <Route path="/customer/register" element={<RegisterPage />} />
        <Route path="/customer/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute loginPath="/customer/login" />}>
          <Route element={<AccountLayout />}>
            <Route path="/customer" element={<AccountPage />} />
            <Route path="/customer/book" element={<BookPage />} />
            <Route path="/customer/bookings" element={<BookingsPage />} />
            <Route path="/customer/jobs" element={<JobsPage />} />
            <Route path="/customer/jobs/:id" element={<JobDetailPage />} />
            <Route path="/customer/vehicles" element={<VehiclesPage />} />
          </Route>
        </Route>
      </Route>

      {/* Unknown addresses go to the start of the area they belong to. */}
      <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
      <Route path="/manager/*" element={<Navigate to="/manager" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
