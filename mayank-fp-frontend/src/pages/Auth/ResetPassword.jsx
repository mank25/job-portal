import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import usePageTitle from "../../utils/usePageTitle";
import { API_BASE_URL } from "../../config";
const ResetPassword = () => {
  usePageTitle("Reset Password - Set New Password", "Set a new password for your Job Portal account using the reset token.");
  const navigate = useNavigate();
  const [decodedData, setDecodedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (!token) {
      setErrorMessage("Invalid or missing token!");
      return;
    }

    try {
      const decoded = jwtDecode(token);
      if (!decoded.email || !decoded.otp) {
        setErrorMessage("Invalid reset token data.");
        return;
      }
      setDecodedData({
        email: decoded.email,
        otp: decoded.otp,
      });
    } catch (err) {
      //   console.error("JWT decode error:", err);
      setErrorMessage("Invalid or expired reset link.");
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      setErrorMessage("Both fields are required.");
      return;
    }
    if (newPassword.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }
    if (!decodedData) {
      setErrorMessage("Token is missing or invalid.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await axios.post(
        `${API_BASE_URL}/auth/reset-password`,
        {
          email: decodedData.email,
          otp: decodedData.otp,
          new_password: newPassword,
          confirm_password: newPassword,
        }
      );

      setSuccessMessage("✅ Password reset successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      //   console.error(err);
      setErrorMessage(
        err.response?.data?.message || "Failed to reset password. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-3 py-2.5 border border-[#DDD9D2] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C94F2C33] focus:border-[#C94F2C]";

  return (
    <div className="flex justify-center items-start min-h-[calc(100vh-64px)] p-4 sm:p-8 pt-10 md:pt-14">
      <div className="bg-white border border-[#DDD9D2] rounded-xl w-full max-w-sm sm:max-w-md p-7 sm:p-9">
        <h1 className="text-xl font-bold text-[#1A1917] mb-1">
          Set new password
        </h1>
        <p className="text-sm text-[#6B6860] mb-6">
          Enter your new password below.
        </p>

        {!decodedData && !errorMessage ? (
          <p className="text-[#6B6860] text-sm">Validating reset link...</p>
        ) : decodedData ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1A1917] mb-1.5">
                New password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputClass}
                placeholder="••••••••"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1A1917] mb-1.5">
                Confirm new password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
                placeholder="••••••••"
                disabled={loading}
              />
            </div>

            {errorMessage && <p className="text-xs text-red-500">{errorMessage}</p>}
            {successMessage && <p className="text-xs text-green-600">{successMessage}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer bg-[#1A1917] hover:bg-[#333] text-white text-sm font-medium py-2.5 rounded-md transition disabled:opacity-50 mt-1"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        ) : (
          <p className="text-red-500 text-sm">{errorMessage}</p>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
