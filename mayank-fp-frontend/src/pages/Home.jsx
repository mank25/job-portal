import React, { useEffect } from "react";
import MainPageLayout from "../layouts/MainPageLayout";
import Header from "../components/Home/Header";
import WhyUs from "../components/Home/WhyUs";
import TrustedCompanies from "../components/Home/TrustedCompanies";
import usePageTitle from "../utils/usePageTitle";

const Home = () => {
  usePageTitle("Job Portal - Home", "Discover top jobs and trusted recruiters on Job Portal.");

  return (
    <>

      <Header />
      <WhyUs />
      <TrustedCompanies />
    </>
  );
};

export default Home;
