import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import useAuthGuard from "../../hooks/useAuthGuard";
import Breadcrumb from "../../features/Breadcrumb";
import { HomeIcon, UserIcon } from "@heroicons/react/outline";
import usePageTitle from "../../utils/usePageTitle";
import { API_BASE_URL } from "../../config";

const UserList = () => {
  useAuthGuard();
  usePageTitle(
    "Users - All Users",
    "Browse all users and manage user accounts on the platform.",
    true
  );

  const [users, setUsers] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [loading, setLoading] = useState(true); // <-- loader state

  const breadcrumbItems = [
    {
      label: (
        <>
          <div className="flex">
            <HomeIcon className="h-4 w-4 mr-2 text-[#6B6860]" /> Home
          </div>
        </>
      ),
      link: "/alljobs",
    },
    { label: "All Users" },
  ];

  const fetchUsers = async () => {
    const token = Cookies.get("auth_token");
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(response.data);
    } catch (error) {
      // console.error("Failed to fetch users", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    const token = Cookies.get("auth_token");
    try {
      await axios.delete(`${API_BASE_URL}/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((prev) => prev.filter((user) => user.id !== userId));
      setStatusMessage("✅ User deleted successfully.");
    } catch (error) {
      setStatusMessage("❌ Failed to delete user.");
    } finally {
      setTimeout(() => setStatusMessage(""), 3000);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // 🔄 Loader
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh]">
        <div className="w-10 h-10 border-2 border-[#DDD9D2] border-t-[#C94F2C] rounded-full animate-spin mb-3"></div>
        <p className="text-xs text-[#6B6860] font-medium tracking-widest uppercase">Loading...</p>
      </div>
    );
  }

  if (!users.length) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center">
        <UserIcon className="h-10 w-10 text-[#BEBBB4] mb-3" />
        <h2 className="text-base font-medium text-[#1A1917]">No users found</h2>
        <p className="text-sm text-[#6B6860]">Once users are added, they’ll appear here.</p>
      </div>
    );
  }

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <div className="px-4 py-6 max-w-6xl mx-auto">
        <h1 className="text-xl font-bold text-[#1A1917] mb-6">All Users</h1>

        {statusMessage && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm border ${
              statusMessage.includes("✅")
                ? "bg-green-50 border-green-200 text-green-700"
                : "bg-red-50 border-red-200 text-red-600"
            }`}
          >
            {statusMessage}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {users.map((user) => (
            <div
              key={user.id}
              className="relative border border-[#DDD9D2] bg-white rounded-lg p-5 hover:border-[#C94F2C] transition"
            >
              <button
                onClick={() => deleteUser(user.id)}
                className="absolute top-3 right-3 text-[#BEBBB4] hover:text-red-500 transition cursor-pointer"
                title="Delete User"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12M9 7V4h6v3m-7 4v7m4-7v7m4-7v7M4 7h16" />
                </svg>
              </button>

              <div className="flex flex-col items-start pr-4">
                <h3 className="text-base font-semibold text-[#1A1917]">
                  {user.name || "Unnamed User"}
                </h3>
                <p className="text-xs text-[#6B6860] mt-1">{user.email}</p>
                {user.skills?.length > 0 && (
                  <p className="text-xs text-[#6B6860] mt-0.5">Skills: {user.skills.join(", ")}</p>
                )}
                <span className="mt-2 text-xs font-medium px-2 py-0.5 rounded-full bg-[#F0EDE7] text-[#6B6860]">
                  {user.role === 0 ? "Admin" : user.role === 1 ? "Recruiter" : "Candidate"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default UserList;
