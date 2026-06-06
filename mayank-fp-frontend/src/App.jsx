import { Routes, Route } from "react-router-dom";
import routeConfig from "./routes";
import * as Sentry from "@sentry/react";

// Wrap Routes for React Router v6 instrumentation
const SentryRoutes = Sentry.withSentryReactRouterV6Routing(Routes);

function App() {
  return (
    <Sentry.ErrorBoundary fallback={<p>Something went wrong 😢</p>}>
      {/* Only use instrumented Routes, no extra Router */}
      <SentryRoutes>
        {routeConfig.map(({ path, element }, idx) => (
          <Route key={idx} path={path} element={element} />
        ))}
      </SentryRoutes>
    </Sentry.ErrorBoundary>
  );
}

export default App;
