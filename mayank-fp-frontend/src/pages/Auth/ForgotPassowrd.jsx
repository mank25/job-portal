import React, { useState } from "react";
import { forget_password } from "../../api/auth";
import { validateEmail } from "../../utils/auth";
import usePageTitle from "../../utils/usePageTitle";
const ForgotPassword = () => {
  usePageTitle("Forgot Password - Reset", "Request a password reset link to regain access to your account.")
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleForgotPassword = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("Email is required.");
      return;
    } else if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await forget_password({ email });
      setMessage(response.data.message || "Reset instructions have been sent to your email.");
    } catch (err) {

      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-start min-h-[calc(100vh-64px)] p-4 sm:p-8 pt-10 md:pt-14">
      <div className="bg-white border border-[#DDD9D2] rounded-xl p-7 sm:p-9 w-full max-w-sm sm:max-w-md">
        <h1 className="text-xl font-bold text-[#1A1917] mb-1">
          Reset your password
        </h1>
        <p className="text-sm text-[#6B6860] mb-6">
          Enter your email and we’ll send you an OTP to reset your password.
        </p>

        <form onSubmit={handleForgotPassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#1A1917] mb-1.5">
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

          {error && <p className="text-xs text-red-500">{error}</p>}
          {message && <p className="text-xs text-green-600">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer bg-[#1A1917] hover:bg-[#333] text-white text-sm font-medium py-2.5 rounded-md disabled:opacity-50 transition mt-1"
          >
            {loading ? "Sending..." : "Send OTP"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
