import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import "./App.css";
import AffiliateDashboard from "./Components/AffiliateComponents/AffiliateDashboard";
import AffiliatePaymentsPageOverview from "./Components/AffiliateComponents/AffiliatePaymentsPageOverview";
import AffiliateUsersPageOverview from "./Components/AffiliateComponents/AffiliateUsersPageOverview";
import LoginPageOverview from "./Components/Authentication/LoginPageComponents/LoginPageOverview";
import BannersPageOverview from "./Components/BannersComponents/BannersPageOverview";
import BlogsOverview from "./Components/BlogsComponents/BlogsOverview";
import BrandsPageOverview from "./Components/BrandComponents/BrandsPageOverview";
import CategoriesPageOverview from "./Components/CategoriesComponents/CategoriesPageOverview";
import CouponPageOverview from "./Components/CouponPageComponents/CouponPageOverview";
import AboutUs from "./Components/GeneralContentPages/AboutUs";
import Privacy from "./Components/GeneralContentPages/Privacy";
import ReturnComponent from "./Components/GeneralContentPages/ReturnComponent";
import Shipping from "./Components/GeneralContentPages/Shipping";
import TermsAndConditions from "./Components/GeneralContentPages/TermsAndConditions";
import HistoryPageOverview from "./Components/HistoryPageComponents/HistoryPageOverview";
import SystemHealthPage from "./pages/SystemHealthPage";
import NotificationsPage from "./pages/NotificationsPage";
import NotificationDetailsPage from "./pages/NotificationDetailsPage";
import SearchQueriesPage from "./pages/SearchQueriesPage";
import BongobotikaChatsPage from "./pages/BongobotikaChatsPage";
import BongobotikaChatDetailsPage from "./pages/BongobotikaChatDetailsPage";
import HomepageContentManageOverview from "./Components/HomepageContentManage/HomepageContentManageOverview";
import LandingPageProductsList from "./Components/LandingPageProducts/LandingPageProductsList";
import ManageAdminOverview from "./Components/ManageAdminComponents/ManageAdminOverview";
import AddOrderManually from "./Components/Orders/AddOrderManually";
import CouponOrdersList from "./Components/Orders/CouponOrdersList";
import OrdersList from "./Components/Orders/OrdersList";
import OriginPageOverview from "./Components/OriginPageComponents/OriginPageOverview";
import AdvancePaymentsListOverview from "./Components/PaymentsComponents/AdvancePaymentsListOverview";
import PaymentsListOverview from "./Components/PaymentsComponents/PaymentsListOverview";
import ProductTypesPageOverview from "./Components/ProductTypesComponents/ProductTypesPageOverview";
import ReelsPageOverview from "./Components/ReelsComponents/ReelsPageOverview";
import SocketNotificationToast from "./Components/ReusableComponents/Toast/SocketNotificationToast";
import ShopLocationsOverview from "./Components/ShopLocationComponents/ShopLocationsOverview";
import FabricOverview from "./Components/FabricComponents/FabricOverview";
import OccasionOverview from "./Components/OccasionComponents/OccasionOverview";
import SmsDashboard from "./Components/SmsComponents/SmsDashboard";
import SubCategoriesPageOverview from "./Components/SubCategoriesComponents/SubCategoriesOverview";
import UnsuccessCartComponent from "./Components/UnsuccessComponents/UnsuccessCartComponent";
import UnsuccessCheckoutComponent from "./Components/UnsuccessComponents/UnsuccessCheckoutComponent";
import UnsuccessWishlistComponent from "./Components/UnsuccessComponents/UnsuccessWishlistComponent";
import ChangePasswordOverview from "./Components/UserProfile/ChangePasswordOverview";
import UserProfile from "./Components/UserProfile/UserProfile";
import UsersOverview from "./Components/Users/UsersOverview";
import AdminLayout from "./Layouts/AdminLayout";
import AddOrEditHomepageContentPage from "./pages/AddOrEditHomepageContentPage";
import AddOrEditOfferSectionPage from "./pages/AddOrEditHomePageOffers";
import AffiliatePaymentDetailsPage from "./pages/AffiliatePaymentDetailsPage";
import AffiliateUserDetailsPage from "./pages/AffiliateUserDetailsPage";
import CreateOrEditBlogPage from "./pages/CreateOrEditBlogPage";
import BlogAuthorsPage from "./pages/BlogAuthorsPage";
import CreateOrEditLandingPage from "./pages/CreateOrEditLandingPage";
import CreateOrEditProductPage from "./pages/CreateOrEditProductPage";
import CustomerDetailsPage from "./pages/CustomerDetailsPage";
import DashboardPage from "./pages/DashboardPage";
import FraudCheckPage from "./pages/FraudCheckPage";
import HomepageOfferSectionsPage from "./pages/HomepageOfferSectionsPage";
import IncompleteOrdersPage from "./pages/IncompleteOrdersPage";
import MediaCenterFilesOfSingleFolder from "./pages/MediaCenterFilesOfSingleFolder";
import MediaCenterPage from "./pages/MediaCenterPage";
import OrderComparisonReportPage from "./pages/OrderComparisonReportPage";
import OrderDetailsPage from "./pages/OrderDetailsPage";
import ProductReviewsPage from "./pages/ProductReviewsPage";
import ProductSortingPage from "./pages/ProductSortingPage";
import ProductsPage from "./pages/ProductsPage";
import ProductWiseSalesReportPage from "./pages/ProductWiseSalesReportPage";
import CouriersPage from "./pages/CouriersPage";
import ReportsPage from "./pages/ReportsPage";
import AdminSessionsPage from "./pages/AdminSessionsPage";
import SettingsPage from "./pages/SettingsPage";
import SingleProductSalesReportPage from "./pages/SingleProductSalesReportPage";
function App() {
  return (
    <>
      <SocketNotificationToast />
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPageOverview />} />
          <Route path="/" element={<AdminLayout />}>
            <Route path="" element={<DashboardPage />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="couriers" element={<CouriersPage />} />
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
            <Route path="countries" element={<OriginPageOverview />} />
            <Route path="occasions" element={<OccasionOverview />} />
            <Route path="fabrics" element={<FabricOverview />} />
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
          </Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;
