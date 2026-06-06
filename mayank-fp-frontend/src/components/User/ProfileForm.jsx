import React, { useState, useEffect } from "react";

const ProfileForm = ({ user, onSave, statusMessage, statusType }) => {
  const [name, setName] = useState(user?.name || "");
  const [email] = useState(user?.email || "");
  const [skills, setSkills] = useState(user?.skills?.join(", ") || "");
  const [role] = useState(user?.role);

  // ✅ Sync state when user updates (after save)
  useEffect(() => {
    setName(user?.name || "");
    setSkills(user?.skills?.join(", ") || "");
  }, [user]);

  const originalName = user?.name || "";
  const originalSkills = user?.skills?.join(", ") || "";

  const isChanged =
    name.trim() !== originalName.trim() ||
    skills.trim() !== originalSkills.trim();

  const handleSubmit = (e) => {
    e.preventDefault();

    const updatedSkills = skills
      .split(",")
      .map((skill) => skill.trim())
      .filter((skill) => skill);

    onSave({ name, skills: updatedSkills });
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 0:
        return "Admin";
      case 1:
        return "Recruiter";
      case 2:
        return "Candidate";
      default:
        return "Unknown";
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-blue-400"
          placeholder="Your name"
        />
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Email</label>
        <input
          type="email"
          value={email}
          disabled
          className="w-full px-3 py-2 border bg-gray-100 border-gray-300 rounded-md"
        />
      </div>

      {/* Role */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Role</label>
        <input
          type="text"
          value={getRoleLabel(role)}
          disabled
          className="w-full px-3 py-2 border bg-gray-100 border-gray-300 rounded-md"
        />
      </div>

      {/* Skills */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Skills</label>
        <input
          type="text"
          value={skills}
          placeholder="e.g. React, Node.js, UI Design"
          onChange={(e) => setSkills(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-blue-400"
        />
        <p className="text-xs text-gray-500 mt-1">Separate skills with commas.</p>
      </div>

      {/* Status */}
      {statusMessage && (
        <div
          className={`text-sm text-center px-4 py-2 rounded-md ${
            statusType === "success"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {statusMessage}
        </div>
      )}

      {/* Submit */}
      <div className="flex justify-center">
        <button
          type="submit"
          disabled={!isChanged}
          className={`px-[53px] py-[13px] rounded-md text-white ${
            isChanged
              ? "bg-[#43AFFF] hover:bg-blue-500"
              : "bg-gray-300 cursor-not-allowed"
          }`}
        >
          Update Profile
        </button>
      </div>
    </form>
  );
};

export default ProfileForm;
