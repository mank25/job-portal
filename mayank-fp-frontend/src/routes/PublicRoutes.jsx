import MainPageLayout from "../layouts/MainPageLayout";
import UserLayout from "../layouts/UserLayout";
import AuthLayout from "../layouts/AuthLayout";
import ResetPassword from "../pages/Auth/ResetPassword";
import Home from "../pages/Home";
import JobsList from "../pages/Job/JobsList";
import SentryTest from "../pages/SentryTest";

const PublicRoutes = [
  {
    path: "/",
    element: (
      <MainPageLayout>
        <Home />
      </MainPageLayout>
    ),
  },
  {
    path: "/alljobs",
    element: (
      <UserLayout>
        <JobsList />
      </UserLayout>
    ),
  },
    {
    path: "/sentry-error",
    element: (
      <UserLayout>
        <SentryTest/>
      </UserLayout>
    ),
  }
];

export default PublicRoutes;
