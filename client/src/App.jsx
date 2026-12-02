import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import { CustomerRoute, AdminRoute } from './routes/ProtectedRoute';
import Home from './pages/public/Home';
import About from './pages/public/About';
import Services from './pages/public/Services';
import Pricing from './pages/public/Pricing';
import HowItWorks from './pages/public/HowItWorks';
import Contact from './pages/public/Contact';
import FAQ from './pages/public/FAQ';
import Privacy from './pages/public/Privacy';
import Terms from './pages/public/Terms';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import ForgotPassword from './pages/public/ForgotPassword';
import ResetPassword from './pages/public/ResetPassword';
import Dashboard from './pages/customer/Dashboard';
import Upload from './pages/customer/Upload';
import Configure from './pages/customer/Configure';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import Payment from './pages/customer/Payment';
import OrderDetail from './pages/customer/OrderDetail';
import OrderHistory from './pages/customer/OrderHistory';
import Profile from './pages/customer/Profile';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrders from './pages/admin/AdminOrders';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminServices from './pages/admin/AdminServices';
import AdminPricing from './pages/admin/AdminPricing';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminPayments from './pages/admin/AdminPayments';
import AdminSupport from './pages/admin/AdminSupport';
import AdminReports from './pages/admin/AdminReports';
import AdminAdmins from './pages/admin/AdminAdmins';
import AdminSettings from './pages/admin/AdminSettings';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} /><Route path="/about" element={<About />} /><Route path="/services" element={<Services />} />
        <Route path="/pricing" element={<Pricing />} /><Route path="/how-it-works" element={<HowItWorks />} /><Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} /><Route path="/privacy" element={<Privacy />} /><Route path="/terms" element={<Terms />} />
      </Route>
      <Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} /><Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route element={<CustomerRoute />}>
        <Route element={<CustomerLayout />}>
          <Route path="/dashboard" element={<Dashboard />} /><Route path="/upload" element={<Upload />} />
          <Route path="/configure" element={<Configure />} /><Route path="/configure/:fileId" element={<Configure />} />
          <Route path="/cart" element={<Cart />} /><Route path="/checkout" element={<Checkout />} /><Route path="/pay/:id" element={<Payment />} />
          <Route path="/orders" element={<OrderHistory />} /><Route path="/orders/:id" element={<OrderDetail />} /><Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route element={<AdminRoute perm="VIEW_REPORTS" />}><Route path="/admin" element={<AdminDashboard />} /><Route path="/admin/reports" element={<AdminReports />} /></Route>
          <Route element={<AdminRoute perm="MANAGE_ORDERS" />}><Route path="/admin/orders" element={<AdminOrders />} /><Route path="/admin/support" element={<AdminSupport />} /></Route>
          <Route element={<AdminRoute perm="MANAGE_CUSTOMERS" />}><Route path="/admin/customers" element={<AdminCustomers />} /></Route>
          <Route element={<AdminRoute perm="MANAGE_SERVICES" />}><Route path="/admin/services" element={<AdminServices />} /></Route>
          <Route element={<AdminRoute perm="MANAGE_PRICING" />}><Route path="/admin/pricing" element={<AdminPricing />} /><Route path="/admin/coupons" element={<AdminCoupons />} /></Route>
          <Route element={<AdminRoute perm="MANAGE_PAYMENTS" />}><Route path="/admin/payments" element={<AdminPayments />} /></Route>
          <Route element={<AdminRoute perm="MANAGE_ADMINS" />}><Route path="/admin/settings" element={<AdminSettings />} /></Route>
          <Route element={<AdminRoute superOnly />}><Route path="/admin/admins" element={<AdminAdmins />} /></Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
