import React, { useEffect, useState } from "react";
import useAuthGuard from "../../hooks/useAuthGuard";
import ProfileForm from "../../components/User/ProfileForm";
import Cookies from "js-cookie";
import axios from "axios";
import Loader from "../../features/Loader";
import usePageTitle from "../../utils/usePageTitle";
import { API_BASE_URL } from "../../config";

const Profile = () => {
  useAuthGuard();
  usePageTitle("Profile - My Profile", "View and edit your profile and contact information on Job Portal.");

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusType, setStatusType] = useState("");

  useEffect(() => {
    const fetchUserProfile = async () => {
      const token = Cookies.get("auth_token");
      if (!token) return;

      try {
        const response = await axios.get(
          `${API_BASE_URL}/user/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setUser(response.data);
      } catch (error) {
        // Handle fetch error
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const handleProfileUpdate = async (updatedData) => {
    const token = Cookies.get("auth_token");

    // ✅ Normalize values for comparison (stringify ensures reliable compare)
    const normalizedOld = JSON.stringify(user);
    const normalizedNew = JSON.stringify({ ...user, ...updatedData });

    const hasChanges = normalizedOld !== normalizedNew;

    if (!hasChanges) {
      // 🚫 Do nothing — completely silent
      return;
    }

    try {
      const response = await axios.patch(
        `${API_BASE_URL}/user/profile`,
        updatedData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUser(response.data);
      setStatusMessage("Profile updated successfully!");
      setStatusType("success");

      setTimeout(() => {
        setStatusMessage("");
        setStatusType("");
      }, 3000);
    } catch (error) {
      setStatusMessage("Something went wrong while updating your profile.");
      setStatusType("error");

      setTimeout(() => {
        setStatusMessage("");
        setStatusType("");
      }, 3000);
    }
  };

  if (loading) return <Loader text="LOADING... " />;
  if (!user) return <div className="text-center p-10">No user data found.</div>;

  return (
    <div className="flex justify-center items-start p-4 sm:p-8 md:p-12 pt-10 md:pt-14 min-h-[calc(100vh-64px)]">
      <div className="bg-white border border-[#DDD9D2] rounded-xl p-6 sm:p-8 w-full max-w-sm sm:max-w-md md:max-w-lg">
        <h1 className="text-lg font-bold text-[#1A1917] mb-1">
          My Profile
        </h1>
        <p className="text-sm text-[#6B6860] mb-5">Update your personal information</p>

        <ProfileForm
          user={user}
          onSave={handleProfileUpdate}
          statusMessage={statusMessage}
          statusType={statusType}
        />
      </div>
    </div>
  );
};

export default Profile;
