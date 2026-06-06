// src/routes/index.jsx
import PublicRoutes from "./PublicRoutes";
import AuthRoutes from "./AuthRoutes";
import ProtectedRoutes from "./ProtectedRoutes";

const routeConfig = [
  ...PublicRoutes,
  ...AuthRoutes,
  ...ProtectedRoutes,
];

export default routeConfig;
