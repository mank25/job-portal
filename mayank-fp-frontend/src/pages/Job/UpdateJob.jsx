import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getJobById, updateJob } from "../../api/job";
import Loader from "../../features/Loader";
import usePageTitle from "../../utils/usePageTitle";
const UpdateJob = () => {
  usePageTitle("Jobs - Update Job", "Edit and update your existing job posting details.");
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    location: "",
    description: "",
    status: "",      // added status here
    meta: {},
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const job = await getJobById(jobId);
        setFormData({
          title: job.title,
          location: job.location,
          description: job.description,
          status: job.status || "",    // load status from API
          meta: job.meta || {},
        });
      } catch (err) {
        alert("Failed to load job details.");
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [jobId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleMetaChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        [name]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateJob(jobId, formData);
      alert("Job updated successfully!");
      navigate("/my-jobs");
    } catch (err) {
      alert("Failed to update job.");
    }
  };

  if (loading) return <Loader text="LOADING... " />;

  return (
    <div className="max-w-xl mx-auto p-8">
      <h1 className="text-2xl font-semibold mb-4">Update Job</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Job Title"
          className="w-full border px-3 py-2 rounded"
        />
        <input
          type="text"
          name="location"
          value={formData.location}
          onChange={handleChange}
          placeholder="Location"
          className="w-full border px-3 py-2 rounded"
        />
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Description"
          className="w-full border px-3 py-2 rounded"
        />

        {/* New Status field (could be input or select) */}
        <select
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="w-full border px-3 py-2 rounded"
        >
          <option value="">Select status</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
          <option value="paused">Paused</option>
        </select>

        {/* Meta Example: Experience & Salary */}
        <input
          type="text"
          name="experience"
          value={formData.meta.experience || ""}
          onChange={handleMetaChange}
          placeholder="Experience"
          className="w-full border px-3 py-2 rounded"
        />
        <input
          type="text"
          name="salary"
          value={formData.meta.salary || ""}
          onChange={handleMetaChange}
          placeholder="Salary"
          className="w-full border px-3 py-2 rounded"
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700  cursor-pointer "
        >
          Update Job
        </button>
      </form>
    </div>
  );
};

export default UpdateJob;
