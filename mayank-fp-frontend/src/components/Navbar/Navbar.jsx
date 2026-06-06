import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  isAuthenticated,
  removeToken,
  getUserFromToken,
} from "../../utils/auth";
import { Menu, X } from "lucide-react";

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/signup";

  const ROLE_ADMIN = 0;
  const ROLE_RECRUITER = 1;
  const ROLE_CANDIDATE = 2;

  useEffect(() => {
    const fetchUser = async () => {
      try {
        if (isAuthenticated()) {
          const data = await getUserFromToken();
          if (!data) throw new Error("Invalid token");
          setUser(data);
          setIsLoggedIn(true);
          if (location.pathname === "/login" || location.pathname === "/signup") {
            redirectBasedOnRole(data.role);
          }
        } else {
          setUser(null);
          setIsLoggedIn(false);
        }
        const params = new URLSearchParams(location.search);
        if (params.get("logout") === "success") {
          setLogoutMessage("You have successfully logged out.");
          setTimeout(() => setLogoutMessage(""), 5000);
        }
      } catch (err) {
        removeToken();
        setUser(null);
        setIsLoggedIn(false);
        navigate("/", { replace: true });
      }
    };
    fetchUser();
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".profile-dropdown")) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const redirectBasedOnRole = (role) => {
    if (role === ROLE_RECRUITER) {
      navigate("/myjobs", { replace: true });
    } else if (role === ROLE_CANDIDATE || role === ROLE_ADMIN) {
      navigate("/alljobs", { replace: true });
    }
  };

  const handleLogout = () => {
    removeToken();
    setIsLoggedIn(false);
    setShowDropdown(false);
    setMobileMenuOpen(false);
    navigate("/?logout=success", { replace: true });
  };

  const isAdmin = user?.role === ROLE_ADMIN;
  const isRecruiter = user?.role === ROLE_RECRUITER;
  const isCandidate = user?.role === ROLE_CANDIDATE;

  const navLink =
    "text-[#1A1917] text-sm font-medium px-3 py-1.5 rounded hover:bg-[#F0EDE7] transition";

  return (
    <>
      <nav className="bg-white border-b border-[#DDD9D2] h-[64px] flex items-center px-4 sm:px-8 lg:px-16">
        <button
          onClick={() => navigate("/")}
          className="flex items-center font-bold cursor-pointer mr-8"
        >
          <span className="text-[#1A1917] text-[19px] tracking-tight">My</span>
          <span className="text-[#C94F2C] text-[19px] tracking-tight">Jobs</span>
        </button>

        {!isAuthPage && (
          <>
            <div className="hidden md:flex items-center gap-1 ml-auto">
              {isLoggedIn ? (
                <>
                  {isAdmin && (
                    <Link to="/users" className={navLink}>
                      All Users
                    </Link>
                  )}

                  {isRecruiter && (
                    <button
                      onClick={() => navigate("/jobs/new")}
                      className={navLink}
                    >
                      Post a Job
                    </button>
                  )}

                  {isCandidate && (
                    <Link to="/my-applications" className={navLink}>
                      My Applications
                    </Link>
                  )}

                  <div className="relative profile-dropdown ml-2">
                    <button
                      onClick={() => setShowDropdown((prev) => !prev)}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <div className="bg-[#C94F2C] text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold hover:bg-[#b34426] transition">
                        {user?.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <span className="text-[#1A1917] text-sm">{user?.name?.split(" ")[0]}</span>
                      <svg className="w-3 h-3 text-[#6B6860]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {showDropdown && (
                      <div className="absolute right-0 mt-2 w-[160px] bg-white border border-[#DDD9D2] text-[#1A1917] rounded-lg shadow-lg z-10">
                        <button
                          onClick={() => { navigate("/profile"); setShowDropdown(false); }}
                          className="block w-full text-left px-4 py-2.5 text-sm hover:bg-[#F9F7F4] cursor-pointer"
                        >
                          Profile
                        </button>
                        <div className="border-t border-[#DDD9D2]" />
                        <button
                          onClick={handleLogout}
                          className="block w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-[#F9F7F4] cursor-pointer rounded-b-lg"
                        >
                          Logout
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <Link
                  to="/login"
                  className="bg-[#1A1917] text-white text-sm px-5 py-2 rounded-md hover:bg-[#333] transition"
                >
                  Login / Signup
                </Link>
              )}
            </div>

            <div className="md:hidden ml-auto">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-[#1A1917] cursor-pointer"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </>
        )}
      </nav>

      {!isAuthPage && mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#DDD9D2] flex flex-col px-5 py-4 gap-1">
          {isLoggedIn ? (
            <>
              {isAdmin && (
                <Link
                  to="/users"
                  className="py-2.5 text-sm text-[#1A1917] border-b border-[#F0EDE7]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  All Users
                </Link>
              )}

              {isRecruiter && (
                <button
                  onClick={() => { navigate("/jobs/new"); setMobileMenuOpen(false); }}
                  className="py-2.5 text-sm text-[#1A1917] border-b border-[#F0EDE7] text-left cursor-pointer"
                >
                  Post a Job
                </button>
              )}

              {isCandidate && (
                <Link
                  to="/my-applications"
                  className="py-2.5 text-sm text-[#1A1917] border-b border-[#F0EDE7]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  My Applications
                </Link>
              )}

              <Link
                to="/profile"
                className="py-2.5 text-sm text-[#1A1917] border-b border-[#F0EDE7]"
                onClick={() => setMobileMenuOpen(false)}
              >
                Profile
              </Link>

              <button
                onClick={handleLogout}
                className="py-2.5 text-sm text-left text-red-500 cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 text-sm text-[#1A1917]"
            >
              Login / Signup
            </Link>
          )}
        </div>
      )}

      {logoutMessage && (
        <div className="fixed top-20 right-4 sm:right-10 bg-white border border-[#DDD9D2] rounded-lg shadow-lg p-4 w-[90%] sm:w-[300px] z-50">
          <div className="flex justify-between items-center">
            <span className="font-medium text-[#1A1917] text-sm">Logged out</span>
            <button
              onClick={() => setLogoutMessage("")}
              className="text-[#6B6860] hover:text-[#1A1917] cursor-pointer text-sm"
            >
              ✕
            </button>
          </div>
          <p className="text-[#6B6860] text-sm mt-1">{logoutMessage}</p>
        </div>
      )}
    </>
  );
};

export default Navbar;
