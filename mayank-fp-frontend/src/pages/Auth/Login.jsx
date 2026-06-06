import React, { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { Link, useNavigate } from "react-router-dom";
import usePageTitle from "../../utils/usePageTitle";
import { API_BASE_URL } from "../../config";
const Login = () => {

  usePageTitle("Login - Access Account", "Sign in to your Job Portal account to apply for jobs and manage postings.");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!email || !password) {
      setError("Please enter both email and password.");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/login`,
        { email, password }
      );

      const { token } = response.data;
      Cookies.set("auth_token", token, { expires: 7, sameSite: "Strict" });

      setError("");
      navigate("/"); // Redirect to the home page
    } catch (err) {
      if (err.response && err.response.data) {
        const detail = err.response.data.detail;
        setError(typeof detail === "string" ? detail : "Invalid credentials.");
      } else if (err.request) {
        setError("No response from server. Please try again later.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-start min-h-[calc(100vh-64px)] p-4 sm:p-8 md:p-12 pt-10 md:pt-14">
      <div className="bg-white border border-[#DDD9D2] rounded-xl p-7 sm:p-9 w-full max-w-sm sm:max-w-md">
        <h1 className="text-xl font-bold text-[#1A1917] mb-1">
          Welcome back
        </h1>
        <p className="text-sm text-[#6B6860] mb-6">Sign in to your account</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block pb-1.5 text-sm font-medium text-[#1A1917]">
              Email address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              className={`w-full px-3 py-2.5 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C94F2C33] focus:border-[#C94F2C] ${error ? "border-red-400" : "border-[#DDD9D2]"}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <div className="flex justify-between pb-1.5">
              <label className="block text-sm font-medium text-[#1A1917]">
                Password
              </label>
              <Link to="/forgot-password" className="text-[#C94F2C] text-xs hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              placeholder="••••••••"
              className={`w-full px-3 py-2.5 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C94F2C33] focus:border-[#C94F2C] ${error ? "border-red-400" : "border-[#DDD9D2]"}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1A1917] hover:bg-[#333] text-white text-sm font-medium py-2.5 rounded-md disabled:opacity-50 transition cursor-pointer mt-2"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="text-xs sm:text-sm text-center mt-5 text-[#6B6860]">
          New to MyJobs?{" "}
          <Link to="/signup" className="text-[#C94F2C] font-medium hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
