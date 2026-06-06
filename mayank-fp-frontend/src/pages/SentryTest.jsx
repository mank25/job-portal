import React from "react";
import * as Sentry from "@sentry/react";
import usePageTitle from "../utils/usePageTitle";
const SentryTest = () => {
  usePageTitle("Sentry Test - Diagnostics", "Sentry test page to verify error monitoring and reporting.");
  return <button className="px-6 py-3 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors duration-300 ease-in-out cursor-pointer " onClick={() => { throw new Error("This is your first error!"); }}>Break the world</button>;
};

export default SentryTest;
