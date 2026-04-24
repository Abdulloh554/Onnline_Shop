import { createBrowserRouter } from "react-router-dom";
import { lazy, Suspense } from "react";

// Layouts
const AdminLayout = lazy(() => import("../layouts/AdminLayout"));
const MainLayout = lazy(() => import("../layouts/MainLayout"));

// Pages
const Home = lazy(() => import("../pages/Home"));
const Contact = lazy(() => import("../pages/Contact"));
const AboutUs = lazy(() => import("../pages/AboutUs"));
const Like = lazy(() => import("../pages/Like"));
const Card = lazy(() => import("../pages/Card"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const ProductDetails = lazy(() => import("../pages/ProductDetails"));
const NotFound = lazy(() => import("../pages/NotFound"));

// Admin Pages
const LoginAdmin = lazy(() => import("../pages/admin/LoginAdmin"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const ProductManagement = lazy(() => import("../pages/admin/ProductManagement"));
const UserManagement = lazy(() => import("../pages/admin/UserManagement"));
const CarouselManagement = lazy(() => import("../pages/admin/CarouselManagement"));
const OrdersManagement = lazy(() => import("../pages/admin/OrdersManagement"));
const ArchivedOrders = lazy(() => import("../pages/admin/ArchivedOrders"));
const ProtectedRoute = lazy(() => import("../pages/admin/ProtectedRoute"));

const Loading = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
  </div>
);

const withSuspense = (Component) => (
  <Suspense fallback={<Loading />}>
    <Component />
  </Suspense>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: withSuspense(MainLayout),
    children: [
      {
        index: true,
        element: withSuspense(Home),
      },
      {
        path: "/contact",
        element: withSuspense(Contact),
      },
      {
        path: "/aboutus",
        element: withSuspense(AboutUs),
      },
      {
        path: "/like",
        element: withSuspense(Like),
      },
      {
        path: "/card",
        element: withSuspense(Card),
      },
      {
        path: "/product/:id",
        element: withSuspense(ProductDetails),
      },
      {
        path: "/login",
        element: withSuspense(Login),
      },
      {
        path: "/register",
        element: withSuspense(Register),
      },
    ],
  },
  {
    path: "/admin-login",
    element: withSuspense(LoginAdmin),
  },
  {
    path: "/admin",
    element: (
      <Suspense fallback={<Loading />}>
        <ProtectedRoute>
          <AdminLayout />
        </ProtectedRoute>
      </Suspense>
    ),
    children: [
      {
        index: true,
        element: withSuspense(AdminDashboard),
      },
      {
        path: "products",
        element: withSuspense(ProductManagement),
      },
      {
        path: "users",
        element: withSuspense(UserManagement),
      },
      {
        path: "carousels",
        element: withSuspense(CarouselManagement),
      },
      {
        path: "orders",
        element: withSuspense(OrdersManagement),
      },
      {
        path: "archived-orders",
        element: withSuspense(ArchivedOrders),
      },
    ],
  },
  {
    path: "*",
    element: withSuspense(NotFound),
  },
]);
