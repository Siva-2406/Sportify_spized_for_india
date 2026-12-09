import { Navigate, Route, Routes } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { StudioLayout } from "../layouts/StudioLayout";
import { HomePage } from "../../features/Home";
import { AllSportsPage, SPORT_REGISTRY } from "../../features/Sports";
import { ProductsPage } from "../../features/Products";
import { ProductDetailsPage } from "../../features/ProductDetails";
import { WishlistPage } from "../../features/Wishlist";
import { CartPage } from "../../features/Cart";
import { CheckoutPage } from "../../features/Checkout";
import { AuthPage } from "../../features/Authentication";
import { OrderDetailPage, OrderHistoryPage, OrderSuccessPage } from "../../features/Orders";
import { CustomerDashboardPage } from "../../features/UserDashboard";
import { ReviewsPage } from "../../features/Reviews";
import {
  AdminDataProvider,
  AdminDesignsPage,
  AdminLayout,
  AdminLoginPage,
  AdminNotificationsPage,
  AdminOrderDetailPage,
  AdminOrdersPage,
  AdminOverviewPage,
  AdminProductsPage,
  AdminRegisterPage,
  AdminReviewsPage,
  AdminChatbotPage,
  AdminRouteGuard,
  AdminSettingsPage,
  AdminSportsPage,
  AdminUserDetailPage,
  AdminUsersPage,
  useAdminData
} from "../../features/AdminDashboard";
import { ContactPage } from "../../features/Contact";
import {
  AboutPage,
  FaqPage,
  HowItWorksPage,
  PrivacyPolicyPage,
  ShippingReturnsPage,
  SizeGuidePage,
  TermsPage
} from "../../features/About";

function AdminShellWithUnreadCount() {
  const { unreadNotifications } = useAdminData();
  return <AdminLayout unreadNotifications={unreadNotifications} />;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Separate Sportify India Administration Authentication Portal */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/register" element={<AdminRegisterPage />} />

      {/* Protected Administration Dashboard Portal */}
      <Route
        path="/admin"
        element={
          <AdminRouteGuard>
            <AdminDataProvider>
              <AdminShellWithUnreadCount />
            </AdminDataProvider>
          </AdminRouteGuard>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminOverviewPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="users/:id" element={<AdminUserDetailPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="orders/:id" element={<AdminOrderDetailPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="sports" element={<AdminSportsPage />} />
        <Route path="designs" element={<AdminDesignsPage />} />
        <Route path="reviews" element={<AdminReviewsPage />} />
        <Route path="chatbot" element={<AdminChatbotPage />} />
        <Route path="notifications" element={<AdminNotificationsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Full-bleed 3D Studio Routes — all 15 independent sport customizers */}
      <Route element={<StudioLayout />}>
        <Route path="/customizer" element={<Navigate to="/customize/cricket" replace />} />
        <Route path="/customize" element={<Navigate to="/customize/cricket" replace />} />
        {SPORT_REGISTRY.map((sport) => {
          const CustomizerComponent = sport.CustomizerComponent;
          return [
            <Route
              key={`cust-${sport.slug}`}
              path={`/customize/${sport.slug}`}
              element={<CustomizerComponent />}
            />,
            <Route
              key={`cust-prod-${sport.slug}`}
              path={`/customize/${sport.slug}/:productId`}
              element={<CustomizerComponent />}
            />
          ];
        })}
      </Route>

      {/* Main Storefront Routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/sports" element={<AllSportsPage />} />

        {/* All 15 independent sport storefront routes */}
        {SPORT_REGISTRY.map((sport) => {
          const PageComponent = sport.PageComponent;
          return (
            <Route
              key={`sport-${sport.slug}`}
              path={`/sports/${sport.slug}`}
              element={<PageComponent />}
            />
          );
        })}

        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:productId" element={<ProductDetailsPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<AuthPage defaultMode="login" />} />
        <Route path="/register" element={<AuthPage defaultMode="register" />} />
        <Route path="/orders" element={<OrderHistoryPage />} />
        <Route path="/orders/:orderId" element={<OrderDetailPage />} />
        <Route path="/order-success" element={<OrderSuccessPage />} />
        <Route path="/dashboard" element={<CustomerDashboardPage defaultTab="profile" />} />
        <Route path="/profile" element={<CustomerDashboardPage defaultTab="profile" />} />
        <Route path="/designs" element={<CustomerDashboardPage defaultTab="designs" />} />

        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/size-guide" element={<SizeGuidePage />} />
        <Route path="/shipping-returns" element={<ShippingReturnsPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
