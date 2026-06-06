// src/routes/AuthRoutes.jsx
import AuthLayout from "../layouts/AuthLayout";
import Login from "../pages/Auth/Login";
import Signup from "../pages/Auth/Signup";
import ForgotPassword from "../pages/Auth/ForgotPassowrd";
import ResetPassword from "../pages/Auth/ResetPassword";

const AuthRoutes = [
  {
    path: "/login",
    element: <AuthLayout><Login /></AuthLayout>,
  },
  {
    path: "/signup",
    element: <AuthLayout><Signup /></AuthLayout>,
  },
  {
    path: "/forgot-password",
    element: <AuthLayout><ForgotPassword /></AuthLayout>,
  },
  {
    path: "/api/auth/reset-password",
    element:<AuthLayout><ResetPassword /></AuthLayout>,
  }
];

export default AuthRoutes;
