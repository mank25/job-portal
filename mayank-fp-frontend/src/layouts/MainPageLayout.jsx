import React from "react";
import Navbar from "../components/Navbar/Navbar"; // ✅ Import Navbar

const MainPageLayout = ({ children }) => {
  return (
    <div className="w-full min-h-screen bg-[#F9F7F4]">
      <Navbar />
      <div>{children}</div>
    </div>
  );
};

export default MainPageLayout;
