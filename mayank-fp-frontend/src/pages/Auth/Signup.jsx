import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { signupUser } from "../../api/auth";
import { validateEmail, ROLE_CODES } from "../../utils/auth";
import usePageTitle from "../../utils/usePageTitle";
import { UserSearch, Users } from "lucide-react"; // ✅ Add this import

const Signup = () => {
  usePageTitle("Signup - Create Account", "Create a Job Portal account to apply for jobs, save listings, and track applications.");
  const navigate = useNavigate();

  const [role, setRole] = useState("Recruiter");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [skills, setSkills] = useState("");
  const [errors, setErrors] = useState({});
  const [generalErrorList, setGeneralErrorList] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!fullName.trim()) newErrors.fullName = "The field is mandatory.";
    if (!email.trim()) newErrors.email = "The field is mandatory.";
    else if (!validateEmail(email)) newErrors.email = "Invalid email address.";
    if (!password.trim()) newErrors.password = "The field is mandatory.";
    if (!confirmPassword.trim()) newErrors.confirmPassword = "The field is mandatory.";
    if (password !== confirmPassword)
      newErrors.confirmPassword = "Passwords do not match.";

    // ✅ Skills required only for Candidates
    if (role === "Candidate" && !skills.trim()) {
      newErrors.skills = "Skills are required for candidates.";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);

    try {
      const response = await signupUser({
        name: fullName,
        email,
        password,
        confirm_password: confirmPassword,
        role: ROLE_CODES[role],
        skills: skills ? skills.split(",").map((s) => s.trim()) : [],
      });

      Cookies.set("auth_token", response.data.token, {
        expires: 7,
        secure: true,
        sameSite: "Strict",
      });

      navigate("/");
    } catch (err) {
      if (err.response?.data?.detail) {
        const detail = err.response.data.detail;

        if (Array.isArray(detail)) {
          const backendErrors = detail.map((errObj) => {
            const field = errObj.loc?.[1] || "Field";
            const fieldName =
              field.charAt(0).toUpperCase() + field.slice(1).replace("_", " ");
            let msg = errObj.msg.toLowerCase();
            if (msg.includes("string should"))
              msg = msg.replace("string should", "should");
            return `${fieldName} ${msg}`;
          });
          setGeneralErrorList(backendErrors);
        } else if (typeof detail === "string") {
          setGeneralErrorList([detail]);
        }
      } else if (err.response?.data?.message) {
        setGeneralErrorList([err.response.data.message]);
      } else {
        setGeneralErrorList(["Something went wrong. Please try again."]);
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-3 py-2.5 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C94F2C33] focus:border-[#C94F2C] ${errors[field] ? "border-red-400" : "border-[#DDD9D2]"}`;

  return (
    <div className="flex justify-center items-start min-h-[calc(100vh-64px)] p-4 sm:p-8 pt-10 md:pt-14">
      <div className="bg-white border border-[#DDD9D2] rounded-xl p-7 sm:p-9 w-full max-w-sm sm:max-w-md">
        <h1 className="text-xl font-bold text-[#1A1917] mb-1">Create account</h1>
        <p className="text-sm text-[#6B6860] mb-6">Join MyJobs to start hiring or applying</p>

        <p className="text-xs font-medium text-[#1A1917] mb-2 uppercase tracking-wide">I am a</p>
        <div className="flex gap-2 mb-5">
          <button
            type="button"
            onClick={() => setRole("Recruiter")}
            className={`flex items-center justify-center gap-2 flex-1 py-2.5 rounded-md border text-sm cursor-pointer transition ${role === "Recruiter"
              ? "bg-[#1A1917] text-white border-[#1A1917]"
              : "bg-white text-[#1A1917] border-[#DDD9D2] hover:border-[#1A1917]"
              }`}
          >
            <UserSearch className="w-4 h-4 flex-shrink-0" />
            Recruiter
          </button>

          <button
            type="button"
            onClick={() => setRole("Candidate")}
            className={`flex items-center justify-center gap-2 flex-1 py-2.5 rounded-md border text-sm cursor-pointer transition ${role === "Candidate"
              ? "bg-[#1A1917] text-white border-[#1A1917]"
              : "bg-white text-[#1A1917] border-[#DDD9D2] hover:border-[#1A1917]"
              }`}
          >
            <Users className="w-4 h-4 flex-shrink-0" />
            Candidate
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium pb-1.5 text-[#1A1917]">Full Name*</label>
            <input
              type="text"
              placeholder="Your full name"
              className={inputClass("fullName")}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium pb-1.5 text-[#1A1917]">Email Address*</label>
            <input
              type="email"
              placeholder="you@example.com"
              className={inputClass("email")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium pb-1.5 text-[#1A1917]">Password*</label>
              <input
                type="password"
                placeholder="••••••••"
                className={inputClass("password")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium pb-1.5 text-[#1A1917]">Confirm Password*</label>
              <input
                type="password"
                placeholder="••••••••"
                className={inputClass("confirmPassword")}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {errors.confirmPassword && (
                <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium pb-1.5 text-[#1A1917]">
              Skills{role === "Candidate" ? "*" : " (optional)"}
            </label>
            <input
              type="text"
              placeholder="e.g. React, Python, SQL"
              className={inputClass("skills")}
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
            {errors.skills && <p className="text-xs text-red-500 mt-1">{errors.skills}</p>}
          </div>

          {generalErrorList.length > 0 && (
            <ul className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-md space-y-1">
              {generalErrorList.map((errMsg, idx) => (
                <li key={idx}>• {errMsg}</li>
              ))}
            </ul>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer bg-[#1A1917] hover:bg-[#333] text-white text-sm font-medium py-2.5 rounded-md disabled:opacity-50 transition mt-2"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-xs sm:text-sm text-center mt-5 text-[#6B6860]">
          Already have an account?{" "}
          <Link to="/login" className="text-[#C94F2C] font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
