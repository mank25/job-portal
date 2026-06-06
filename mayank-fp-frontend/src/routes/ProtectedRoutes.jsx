// src/routes/ProtectedRoutes.jsx
import AuthLayout from "../layouts/AuthLayout";
import UserLayout from "../layouts/UserLayout";

import Profile from "../pages/User/Profile";
import UserList from "../pages/User/UserList";
import JobList from "../pages/Job/JobList";
import PostJob from "../pages/Job/PostJob";
import JobDetails from "../pages/Job/JobDetails";
import UpdateJob from "../pages/Job/UpdateJob";
import MyApplications from "../pages/candidate/MyApplications";

const ProtectedRoutes = [
  { path: "/profile",element: <AuthLayout><Profile /></AuthLayout>,},
  { path: "/users",element: <AuthLayout><UserList /></AuthLayout>},
  { path: "/myjobs", element:<UserLayout> <JobList /></UserLayout> },
  { path: "/jobs/new", element:<UserLayout><PostJob /></UserLayout> },
  { path: "/jobs/update/:id", element:<UserLayout><PostJob /></UserLayout> },

  { path: "/jobs/:id", element:<UserLayout><JobDetails /></UserLayout> },
  { path: "jobs/update/:id", element:<UserLayout><UpdateJob /></UserLayout> },

  { path: "/my-applications", element:<UserLayout><MyApplications /></UserLayout> },
];

export default ProtectedRoutes;
