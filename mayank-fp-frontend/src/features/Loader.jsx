// src/components/common/Loader.jsx
import React from "react";

const Loader = ({ text = "Loading..." }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[30vh]">
      <div className="w-10 h-10 border-2 border-[#DDD9D2] border-t-[#C94F2C] rounded-full animate-spin"></div>
      <p className="mt-3 text-[#6B6860] text-xs font-medium tracking-widest uppercase">{text}</p>
    </div>
  );
};

export default Loader;
