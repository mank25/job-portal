import React, { useState } from "react";
import { createJob } from "../../api/job";
import { useNavigate } from "react-router-dom";
import Breadcrumb from "../../features/Breadcrumb";
import { HomeIcon } from "@heroicons/react/outline";
import usePageTitle from "../../utils/usePageTitle";

const PostJob = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
  });
  usePageTitle("Jobs - Post Job", "Create a job posting to attract candidates; add details and publish.");

  const breadcrumbItems = [
    {
      label: (
        <div className="flex">
          <HomeIcon className="h-4 w-4 mr-2 text-[#6B6860]" /> Home
        </div>
      ),
      link: "/myjobs",
    },
    { label: "Post Job" },
  ];

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);

  const validateFrontend = () => {
    let newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Job title is required";
    } else if (formData.title.length > 150) {
      newErrors.title = "Job title should not be more than 150 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }

    if (!formData.location.trim()) {
      newErrors.location = "Location is required";
    } else if (formData.location.length > 100) {
      newErrors.location = "Location should not be more than 100 characters";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const frontendErrors = validateFrontend();
    if (Object.keys(frontendErrors).length > 0) {
      setErrors(frontendErrors);
      return;
    }

    setLoading(true);
    setErrors({});
    setGlobalError(null);

    try {
      await createJob(formData);
      navigate("/myjobs");
    } catch (err) {
      const backendResponse = err.response?.data;

      if (backendResponse?.detail && Array.isArray(backendResponse.detail)) {
        let fieldErrors = {};

        backendResponse.detail.forEach((error) => {
          if (error.loc && error.loc.length > 1) {
            const field = error.loc[1];

            if (field === "title" && error.msg.includes("150")) {
              fieldErrors[field] = "Job title should not be more than 150 characters";
            } else if (field === "location" && error.msg.includes("100")) {
              fieldErrors[field] = "Location should not be more than 100 characters";
            } else {
              fieldErrors[field] = error.msg;
            }
          }
        });

        setErrors(fieldErrors);
      } else if (backendResponse?.message) {
        setGlobalError(backendResponse.message);
      } else {
        setGlobalError("Failed to post job. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-md px-3 py-2.5 text-sm border transition focus:outline-none focus:ring-2 focus:ring-[#C94F2C33] focus:border-[#C94F2C] ${errors[field]
      ? "border-red-400"
      : "border-[#DDD9D2]"
    }`;

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />

      <div className="flex justify-center items-start px-4 pt-6 pb-16">
        <div className="bg-white border border-[#DDD9D2] rounded-xl p-7 w-full max-w-lg">
          <h1 className="text-lg font-bold text-[#1A1917] mb-1">Post a Job</h1>
          <p className="text-sm text-[#6B6860] mb-6">Fill in the details to publish your listing</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#1A1917] mb-1.5">
                Job Title*
              </label>
              <input
                type="text"
                placeholder="e.g. Senior Frontend Engineer"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className={inputClass("title")}
                disabled={loading}
              />
              {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1A1917] mb-1.5">
                Description*
              </label>
              <textarea
                placeholder="Describe the role, responsibilities, and requirements"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={`${inputClass("description")} min-h-[120px] resize-y`}
                disabled={loading}
              />
              {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1A1917] mb-1.5">
                Location*
              </label>
              <input
                type="text"
                placeholder="e.g. Remote, New York, London"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className={inputClass("location")}
                disabled={loading}
              />
              {errors.location && <p className="text-xs text-red-500 mt-1">{errors.location}</p>}
            </div>

            {globalError && (
              <p className="text-sm text-red-500">{globalError}</p>
            )}

            <button
              type="submit"
              className="w-full bg-[#1A1917] text-white text-sm font-medium py-2.5 rounded-md hover:bg-[#333] transition disabled:opacity-50 cursor-pointer"
              disabled={loading}
            >
              {loading ? "Posting..." : "Publish Job"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default PostJob;
