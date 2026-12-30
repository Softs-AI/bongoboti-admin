import { lazy, Suspense } from "react";
import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import "./App.css";
import SocketNotificationToast from "./Components/ReusableComponents/Toast/SocketNotificationToast";
import AdminLayout from "./Layouts/AdminLayout";
import { ROUTES } from "./Routes";

// Each page is its own chunk; AdminLayout holds the Suspense boundary.
const NotFoundPage = lazy(
  () =>
    import("./Components/ReusableComponents/NotFoundPageComponent/NotFoundPage"),
);
const AffiliateDashboard = lazy(
  () => import("./Components/AffiliateComponents/AffiliateDashboard"),
);
const AffiliatePaymentsPageOverview = lazy(
  () => import("./Components/AffiliateComponents/AffiliatePaymentsPageOverview"),
);
const AffiliateUsersPageOverview = lazy(
  () => import("./Components/AffiliateComponents/AffiliateUsersPageOverview"),
);
const ForgotPasswordPage = lazy(
  () => import("./Components/Authentication/ForgotPasswordPage"),
);
const LoginPageOverview = lazy(
  () => import("./Components/Authentication/LoginPageComponents/LoginPageOverview"),
);
const BannersPageOverview = lazy(
  () => import("./Components/BannersComponents/BannersPageOverview"),
);
const BlogsOverview = lazy(
  () => import("./Components/BlogsComponents/BlogsOverview"),
);
const BrandsPageOverview = lazy(
  () => import("./Components/BrandComponents/BrandsPageOverview"),
);
const CategoriesPageOverview = lazy(
  () => import("./Components/CategoriesComponents/CategoriesPageOverview"),
);
const CouponPageOverview = lazy(
  () => import("./Components/CouponPageComponents/CouponPageOverview"),
);
const AboutUs = lazy(() => import("./Components/GeneralContentPages/AboutUs"));
const Privacy = lazy(() => import("./Components/GeneralContentPages/Privacy"));
const ReturnComponent = lazy(
  () => import("./Components/GeneralContentPages/ReturnComponent"),
);
const Shipping = lazy(
  () => import("./Components/GeneralContentPages/Shipping"),
);
const TermsAndConditions = lazy(
  () => import("./Components/GeneralContentPages/TermsAndConditions"),
);
const HistoryPageOverview = lazy(
  () => import("./Components/HistoryPageComponents/HistoryPageOverview"),
);
const SystemHealthPage = lazy(() => import("./pages/SystemHealthPage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const NotificationDetailsPage = lazy(
  () => import("./pages/NotificationDetailsPage"),
);
const SearchQueriesPage = lazy(() => import("./pages/SearchQueriesPage"));
const BongobotikaChatsPage = lazy(() => import("./pages/BongobotikaChatsPage"));
const BongobotikaChatDetailsPage = lazy(
  () => import("./pages/BongobotikaChatDetailsPage"),
);
const HomepageContentManageOverview = lazy(
  () => import("./Components/HomepageContentManage/HomepageContentManageOverview"),
);
const LandingPageProductsList = lazy(
  () => import("./Components/LandingPageProducts/LandingPageProductsList"),
);
const ManageAdminOverview = lazy(
  () => import("./Components/ManageAdminComponents/ManageAdminOverview"),
);
const AddOrderManually = lazy(
  () => import("./Components/Orders/AddOrderManually"),
);
const CouponOrdersList = lazy(
  () => import("./Components/Orders/CouponOrdersList"),
);
const OrdersList = lazy(() => import("./Components/Orders/OrdersList"));
const AttributesOverview = lazy(
  () => import("./Components/AttributeComponents/AttributesOverview"),
);
const AdvancePaymentsListOverview = lazy(
  () => import("./Components/PaymentsComponents/AdvancePaymentsListOverview"),
);
const PaymentsListOverview = lazy(
  () => import("./Components/PaymentsComponents/PaymentsListOverview"),
);
const ProductTypesPageOverview = lazy(
  () => import("./Components/ProductTypesComponents/ProductTypesPageOverview"),
);
const ReelsPageOverview = lazy(
  () => import("./Components/ReelsComponents/ReelsPageOverview"),
);
const ShopLocationsOverview = lazy(
  () => import("./Components/ShopLocationComponents/ShopLocationsOverview"),
);
const SmsDashboard = lazy(
  () => import("./Components/SmsComponents/SmsDashboard"),
);
const SubCategoriesPageOverview = lazy(
  () => import("./Components/SubCategoriesComponents/SubCategoriesOverview"),
);
const UnsuccessCartComponent = lazy(
  () => import("./Components/UnsuccessComponents/UnsuccessCartComponent"),
);
const UnsuccessCheckoutComponent = lazy(
  () => import("./Components/UnsuccessComponents/UnsuccessCheckoutComponent"),
);
const UnsuccessWishlistComponent = lazy(
  () => import("./Components/UnsuccessComponents/UnsuccessWishlistComponent"),
);
const ChangePasswordOverview = lazy(
  () => import("./Components/UserProfile/ChangePasswordOverview"),
);
const UserProfile = lazy(() => import("./Components/UserProfile/UserProfile"));
const UsersOverview = lazy(() => import("./Components/Users/UsersOverview"));
const AddOrEditHomepageContentPage = lazy(
  () => import("./pages/AddOrEditHomepageContentPage"),
);
const AddOrEditOfferSectionPage = lazy(
  () => import("./pages/AddOrEditHomePageOffers"),
);
const AffiliatePaymentDetailsPage = lazy(
  () => import("./pages/AffiliatePaymentDetailsPage"),
);
const AffiliateUserDetailsPage = lazy(
  () => import("./pages/AffiliateUserDetailsPage"),
);
const CreateOrEditBlogPage = lazy(() => import("./pages/CreateOrEditBlogPage"));
const BlogAuthorsPage = lazy(() => import("./pages/BlogAuthorsPage"));
const CreateOrEditLandingPage = lazy(
  () => import("./pages/CreateOrEditLandingPage"),
);
const CreateOrEditProductPage = lazy(
  () => import("./pages/CreateOrEditProductPage"),
);
const CustomerDetailsPage = lazy(() => import("./pages/CustomerDetailsPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const FraudCheckPage = lazy(() => import("./pages/FraudCheckPage"));
const HomepageOfferSectionsPage = lazy(
  () => import("./pages/HomepageOfferSectionsPage"),
);
const IncompleteOrdersPage = lazy(() => import("./pages/IncompleteOrdersPage"));
const MediaCenterFilesOfSingleFolder = lazy(
  () => import("./pages/MediaCenterFilesOfSingleFolder"),
);
const MediaCenterPage = lazy(() => import("./pages/MediaCenterPage"));
const OrderComparisonReportPage = lazy(
  () => import("./pages/OrderComparisonReportPage"),
);
const OrderDetailsPage = lazy(() => import("./pages/OrderDetailsPage"));
const ProductReviewsPage = lazy(() => import("./pages/ProductReviewsPage"));
const ProductSortingPage = lazy(() => import("./pages/ProductSortingPage"));
const ProductsPage = lazy(() => import("./pages/ProductsPage"));
const ProductWiseSalesReportPage = lazy(
  () => import("./pages/ProductWiseSalesReportPage"),
);
const IntegrationPage = lazy(() => import("./pages/IntegrationPage"));
const ReportsPage = lazy(() => import("./pages/ReportsPage"));
const AdminSessionsPage = lazy(() => import("./pages/AdminSessionsPage"));
const MessengerInboxPage = lazy(() => import("./pages/MessengerInboxPage"));
const AutomationPage = lazy(() => import("./pages/AutomationPage"));
const CallsPage = lazy(() => import("./pages/CallsPage"));
const MessengerReportPage = lazy(() => import("./pages/MessengerReportPage"));
const ProductKnowledgePage = lazy(() => import("./pages/ProductKnowledgePage"));
const DalalChatPage = lazy(() => import("./pages/DalalChatPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const SingleProductSalesReportPage = lazy(
  () => import("./pages/SingleProductSalesReportPage"),
);

function App() {
  return (
    <>
      <SocketNotificationToast />
      <Router>
        <Routes>
          <Route
            path="/login"
            element={
              <Suspense fallback={null}>
                <LoginPageOverview />
              </Suspense>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <Suspense fallback={null}>
                <ForgotPasswordPage />
              </Suspense>
            }
          />
          <Route path="/" element={<AdminLayout />}>
            <Route path="" element={<DashboardPage />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="dalal-chat" element={<DalalChatPage />} />
            {/* The page's earlier address, for saved links. */}
            <Route path="advance-ai" element={<Navigate to={ROUTES.DALAL_CHAT} replace />} />
            <Route path="messenger" element={<MessengerInboxPage />} />
            <Route path="automation" element={<AutomationPage />} />
            <Route path="calls" element={<CallsPage />} />
            <Route path="messenger/report" element={<MessengerReportPage />} />
            <Route path="messenger/knowledge" element={<ProductKnowledgePage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="integration" element={<IntegrationPage />} />
            {/* The old address of the courier accounts. */}
            <Route path="couriers" element={<Navigate to={ROUTES.INTEGRATION("courier")} replace />} />
            <Route
              path="product-wise-report"
              element={<ProductWiseSalesReportPage />}
            />
            <Route
              path="product-wise-report/:productId"
              element={<SingleProductSalesReportPage />}
            />
            <Route
              path="order-comparison-report"
              element={<OrderComparisonReportPage />}
            />
            <Route path="products" element={<ProductsPage />} />
            <Route path="brands" element={<BrandsPageOverview />} />
            <Route
              path="categories"
              element={<CategoriesPageOverview categoryType="product" />}
            />
            <Route
              path="sub-categories"
              element={<SubCategoriesPageOverview />}
            />
            <Route
              path="products/landing-page"
              element={<LandingPageProductsList />}
            />
            <Route
              path="add-new-landing-page"
              element={<CreateOrEditLandingPage type="new" />}
            />
            <Route
              path="edit-landing-page/:id"
              element={<CreateOrEditLandingPage type="edit" />}
            />
            <Route
              path="products/add-new"
              element={<CreateOrEditProductPage type="new" />}
            />
            <Route
              path="products/edit/:productId"
              element={<CreateOrEditProductPage type="edit" />}
            />
            <Route path="products/reviews" element={<ProductReviewsPage />} />
            <Route path="products/sorting" element={<ProductSortingPage />} />
            <Route path="orders" element={<OrdersList />} />
            <Route path="orders/:orderId" element={<OrderDetailsPage />} />
            <Route path="payments" element={<PaymentsListOverview />} />
            <Route
              path="advance-payments"
              element={<AdvancePaymentsListOverview />}
            />
            <Route path="orders/add-new" element={<AddOrderManually />} />
            <Route path="coupon-codes" element={<CouponPageOverview />} />
            <Route path="coupon-orders" element={<CouponOrdersList />} />
            <Route
              path="unsuccess-wishlist"
              element={<UnsuccessWishlistComponent />}
            />
            <Route path="unsuccess-cart" element={<UnsuccessCartComponent />} />
            <Route
              path="unsuccess-checkout"
              element={<UnsuccessCheckoutComponent />}
            />
            <Route
              path="homepage"
              element={<HomepageContentManageOverview />}
            />
            <Route
              path="homepage/create"
              element={<AddOrEditHomepageContentPage type="add-new" />}
            />
            <Route
              path="homepage/edit/:id"
              element={<AddOrEditHomepageContentPage type="edit" />}
            />
            <Route path="banners" element={<BannersPageOverview />} />
            <Route path="attributes" element={<AttributesOverview />} />
            <Route
              path="blog-categories"
              element={<CategoriesPageOverview categoryType="blog" />}
            />
            <Route path="blogs" element={<BlogsOverview />} />
            <Route path="blogs/authors" element={<BlogAuthorsPage />} />
            <Route
              path="blogs/add-new"
              element={<CreateOrEditBlogPage type="new" />}
            />
            <Route
              path="blogs/edit/:id"
              element={<CreateOrEditBlogPage type="edit" />}
            />
            <Route path="about-us" element={<AboutUs />} />
            <Route path="store-locations" element={<ShopLocationsOverview />} />
            <Route path="terms" element={<TermsAndConditions />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="shipping" element={<Shipping />} />
            <Route path="return" element={<ReturnComponent />} />
            <Route path="sms-panel" element={<SmsDashboard />} />
            <Route path="customers" element={<UsersOverview />} />
            <Route
              path="customers/:customerId"
              element={<CustomerDetailsPage />}
            />
            <Route path="history" element={<HistoryPageOverview />} />
            <Route path="system-health" element={<SystemHealthPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route
              path="notifications/:id"
              element={<NotificationDetailsPage />}
            />
            <Route path="search-queries" element={<SearchQueriesPage />} />
            <Route path="bongobotika-chats" element={<BongobotikaChatsPage />} />
            <Route
              path="bongobotika-chats/:sessionId"
              element={<BongobotikaChatDetailsPage />}
            />
            <Route path="profile" element={<UserProfile />} />
            <Route
              path="change-password"
              element={<ChangePasswordOverview />}
            />
            <Route path="manage-admins" element={<ManageAdminOverview />} />
            <Route path="admin-sessions" element={<AdminSessionsPage />} />
            <Route
              path="affiliate-users"
              element={<AffiliateUsersPageOverview />}
            />
            <Route
              path="affiliate-users/:id"
              element={<AffiliateUserDetailsPage />}
            />
            <Route
              path="affiliate-dashboard"
              element={<AffiliateDashboard />}
            />
            <Route
              path="affiliate-payments"
              element={<AffiliatePaymentsPageOverview />}
            />
            <Route
              path="affiliate-payments/:id"
              element={<AffiliatePaymentDetailsPage />}
            />
            <Route path="fraud-check" element={<FraudCheckPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route
              path="incomplete-orders"
              element={<IncompleteOrdersPage />}
            />
            <Route path="media-center" element={<MediaCenterPage />} />
            <Route
              path="media-center/:folderName"
              element={<MediaCenterFilesOfSingleFolder />}
            />
            <Route path="reels" element={<ReelsPageOverview />} />
            <Route
              path="product-types"
              element={<ProductTypesPageOverview categoryType="product" />}
            />
            <Route
              path="special-offer"
              element={<HomepageOfferSectionsPage />}
            />
            <Route
              path="special-offers/create"
              element={<AddOrEditOfferSectionPage type="add-new" />}
            />
            <Route
              path="special-offers/edit/:id"
              element={<AddOrEditOfferSectionPage type="edit" />}
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;
