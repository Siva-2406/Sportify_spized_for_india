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
import { OrderHistoryPage, OrderSuccessPage } from "../../features/Orders";
import { CustomerDashboardPage } from "../../features/UserDashboard";
import {
  AdminSportsPage,
  AdminProductsPage,
  AdminUsersPage,
  AdminDashboardPage,
  AdminLayout,
  AdminRouteGuard,
  AdminDataProvider,
  AdminOverviewPage,
  AdminOrdersPage,
  AdminOrderDetailPage
} from "../../features/AdminDashboard";
import { AdminDesignsPage } from "../../features/AdminDashboard/pages/AdminDesignsPage";
import { AdminChatbotPage } from "../../features/AdminDashboard/pages/AdminChatbotPage";
import { AdminNotificationsPage } from "../../features/AdminDashboard/pages/AdminNotificationsPage";
import { AdminSettingsPage } from "../../features/AdminDashboard/pages/AdminSettingsPage";
import { AdminReviewsPage } from "../../features/AdminDashboard/pages/AdminReviewsPage";
import { AdminLoginPage } from "../../features/AdminDashboard/pages/AdminLoginPage";
import {
  AdminAuditLogsPage,
  AdminInventoryPage,
  AdminPaymentsPage,
  AdminReportsPage,
  AdminStaffPage
} from "../../features/AdminDashboard/pages/AdminPortalPages";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import { RouteTitleUpdater } from "../../components/RouteTitleUpdater";
import { PortalShellPage } from "../../features/Portals/PortalShellPage";
import { NotFoundPage } from "../../features/About/pages/NotFoundPage";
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
import { ReviewsPage } from "../../features/Reviews";
export function AppRoutes() {
  return (
    <>
      <RouteTitleUpdater />
      <Routes>
      <Route path="/admin/login" element={<AdminLoginPage />} />

      <Route
        path="/production"
        element={
          <ProtectedRoute allowedRoles={["production", "admin"]}>
            <PortalShellPage
              portalName="Production Portal"
              roleLabel="PRODUCTION"
              description="Design review queues, manufacturing progress, and quality checks will appear here in Phase 8."
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/team"
        element={
          <ProtectedRoute allowedRoles={["team", "admin"]}>
            <PortalShellPage
              portalName="Team & Club Portal"
              roleLabel="TEAM / CLUB"
              description="Team roster management, shared designs, bulk quotations, and team orders will appear here in Phase 10."
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/support"
        element={
          <ProtectedRoute allowedRoles={["support", "admin"]}>
            <PortalShellPage
              portalName="Customer Support Portal"
              roleLabel="SUPPORT"
              description="Customer tickets, order inquiries, escalations, and replies will appear here in Phase 9."
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <AdminRouteGuard>
            <AdminDataProvider>
              <AdminLayout />
            </AdminDataProvider>
          </AdminRouteGuard>
        }
      >
        <Route
          index
          element={<Navigate to="/admin/dashboard" replace />}
        />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="sports" element={<AdminSportsPage />} />
        <Route path="reviews" element={<AdminReviewsPage />} />
        <Route path="designs" element={<AdminDesignsPage />} />
        <Route path="chatbot" element={<AdminChatbotPage />} />
        <Route path="notifications" element={<AdminNotificationsPage />} />
<Route path="settings" element={<AdminSettingsPage />} />
        <Route path="dashboard" element={<AdminOverviewPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="orders/:id" element={<AdminOrderDetailPage />} />
        <Route path="staff" element={<AdminStaffPage />} />
        <Route path="inventory" element={<AdminInventoryPage />} />
        <Route path="payments" element={<AdminPaymentsPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="audit-logs" element={<AdminAuditLogsPage />} />
        <Route path="legacy" element={<AdminDashboardPage />} />
      </Route>
      {/* Full-bleed 3D Studio Routes — all 15 independent sport customizers */}
      <Route element={<StudioLayout />}>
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
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/products/:productId" element={<ProductDetailsPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<AuthPage defaultMode="login" />} />
        <Route path="/register" element={<AuthPage defaultMode="register" />} />
        <Route path="/orders" element={<OrderHistoryPage />} />
        <Route path="/order-success" element={<OrderSuccessPage />} />
        <Route path="/dashboard" element={<CustomerDashboardPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/size-guide" element={<SizeGuidePage />} />
        <Route path="/shipping-returns" element={<ShippingReturnsPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
    </>
  );
}
