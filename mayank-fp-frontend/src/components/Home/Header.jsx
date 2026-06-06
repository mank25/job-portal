import React, { useEffect, useState } from "react";
import headerImage from "../../assets/header-image.webp";
import { Link } from "react-router-dom";
import { getUserFromToken, isAuthenticated } from "../../utils/auth";

const Header = () => {
  const [redirectPath, setRedirectPath] = useState("/login");

  const ROLE_RECRUITER = 1;
  const ROLE_CANDIDATE = 2;
  const ROLE_ADMIN = 0;

  useEffect(() => {
    const checkUserRole = async () => {
      try {
        if (isAuthenticated()) {
          const user = await getUserFromToken();
          if (user) {
            if (user.role === ROLE_RECRUITER) {
              setRedirectPath("/myjobs");
            } else if (user.role === ROLE_CANDIDATE || user.role === ROLE_ADMIN) {
              setRedirectPath("/alljobs");
            }
          }
        }
      } catch (err) {
        console.error("Error checking user role in Header:", err);
      }
    };
    checkUserRole();
  }, []);

  return (
    <section className="w-full bg-[#F9F7F4] border-b border-[#DDD9D2]">
      <div className="max-w-6xl mx-auto px-6 py-16 md:py-20 flex flex-col md:flex-row items-center gap-10 md:gap-16">

        <div className="md:w-1/2 space-y-6">
          <p className="text-[#C94F2C] text-sm font-medium tracking-widest uppercase">
            Find your next role
          </p>
          <h1 className="text-[#1A1917] text-4xl md:text-5xl font-bold leading-tight">
            The job board built for people who know what they want
          </h1>
          <p className="text-[#6B6860] text-base leading-relaxed max-w-md">
            Browse open roles, apply in one click, and track every application — all in one place.
          </p>
          <div className="flex items-center gap-4 pt-2">
            <Link to={redirectPath}>
              <button className="bg-[#C94F2C] text-white text-sm font-medium px-6 py-3 rounded-md hover:bg-[#b34426] transition cursor-pointer">
                Get Started
              </button>
            </Link>
            <Link to="/alljobs" className="text-[#1A1917] text-sm font-medium underline underline-offset-4 hover:text-[#C94F2C] transition">
              Browse jobs
            </Link>
          </div>
        </div>

        <div className="md:w-1/2 w-full">
          <div className="rounded-xl overflow-hidden border border-[#DDD9D2] shadow-sm">
            <img
              src={headerImage}
              alt="Job portal"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>

      </div>
    </section>
  );
};

export default Header;
