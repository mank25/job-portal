import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getJobById, deleteJob, applyToJob, getApplicantsForJob } from "../../api/job";
import { getUserFromToken } from "../../utils/auth";
import ApplicantsModal from "../../components/applications/applicantsModal";
import { getUserById } from "../../api/user";
import Breadcrumb from "../../features/Breadcrumb";
import { HomeIcon } from "@heroicons/react/outline";
import Loader from "../../features/Loader";
import usePageTitle from "../../utils/usePageTitle";

const JobDetails = () => {
  usePageTitle("Jobs - Job Details", "View complete job description, company details, and apply on Job Portal.");
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [applicants, setApplicants] = useState([]);
  const [postedByUser, setPostedByUser] = useState(null);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [checkingApplication, setCheckingApplication] = useState(true);

  const breadcrumbItems = [
    { label: <><div className="flex"><HomeIcon className="h-4 w-4 mr-2 text-[#6B6860]" /> Home</div></>, link: "/alljobs" },
    { label: "Job Details" }
  ];

  // Fetch job and user data
  const fetchJobAndUser = async () => {
    try {
      const jobData = await getJobById(id);
      setJob(jobData);

      const userData = await getUserFromToken();
      setUser(userData);

    } catch {
      setError("Failed to fetch job details.");
    } finally {
      setLoading(false);
    }
  };

  // Check if user has already applied using existing getApplicantsForJob endpoint
  const checkIfAlreadyApplied = async () => {
    if (!user) return;
    try {
      setCheckingApplication(true);
      // Use existing endpoint to get all applicants
      const applicationsList = await getApplicantsForJob(id);
      // Check if current user's email is in the applicants list
      // API returns array of objects like: [{ id, job_id, user: { name, email, skills } }]
      // Empty array [] means not applied
      const hasApplied = applicationsList.length > 0 && applicationsList.some(
        app => app.user?.email === user.email
      );
      setAlreadyApplied(hasApplied);
    } catch (error) {
      // console.error("Error checking application status:", error);
      // If API call fails, assume not applied to allow user to try
      setAlreadyApplied(false);
    } finally {
      setCheckingApplication(false);
    }
  };

  useEffect(() => {
    fetchJobAndUser();
  }, [id]);

  // Check application status after user data is loaded
  useEffect(() => {
    if (user?.role === 2 && id) {
      checkIfAlreadyApplied();
    } else {
      setCheckingApplication(false);
    }
  }, [user, id]);

  // Fetch job posted by details
  useEffect(() => {
    const fetchPostedByUser = async () => {
      if (job?.posted_by) {
        try {
          const userData = await getUserById(job?.posted_by);
          setPostedByUser(userData);
        } catch {
          setPostedByUser(null);
        }
      }
    };
    fetchPostedByUser();
  }, [job]);

  const handleApply = async (jobId) => {
    if (alreadyApplied) {
      return;
    }

    try {
      const res = await applyToJob(jobId);
      setMessage(res.message?.detail || "Applied successfully!");
      setMessageType("success");

      // Re-check application status after applying
      await checkIfAlreadyApplied();

    } catch (err) {
      let errorMsg = "Failed to apply to job.";
      setMessageType("notsuccess");

      if (err.response?.data) {
        const { message, error, detail } = err.response.data;
        if (message) errorMsg = message;
        else if (error) errorMsg = error;
        else if (detail) errorMsg = typeof detail === "object" ? JSON.stringify(detail, null, 2) : detail;
      }
      setMessage(errorMsg);

    } finally {
      setTimeout(() => setMessage(""), 6000);
    }
  };

  const handleViewApplicants = async () => {
    try {
      const res = await getApplicantsForJob(id);
      setApplicants(res);
      setShowApplicantsModal(true);
    } catch {
      setMessage("Failed to load applicants");
      setMessageType("notsuccess");
      setTimeout(() => setMessage(""), 5000);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this job?")) return;
    try {
      await deleteJob(id);
      alert("Job deleted!");
      window.history.back();
    } catch {
      alert("Error deleting job.");
    }
  };

  if (loading) return <Loader text="LOADING... " />;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!job) return <div>No job found.</div>;

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />

      {/* Floating notification in bottom right corner */}
      {message && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-in">
          <div
            className={`px-4 py-3 rounded-lg shadow-lg border ${messageType === "success"
              ? "bg-green-100 border-green-400 text-green-700"
              : messageType === "info"
                ? "bg-blue-100 border-blue-400 text-blue-700"
                : "bg-red-100 border-red-400 text-red-700"
              }`}
          >
            <div className="flex items-center gap-2">
              <span>{message}</span>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-3xl mx-auto mx-4 sm:mx-auto p-6 m-4 sm:m-6 bg-white border border-[#DDD9D2] rounded-xl space-y-6">

        <div>
          <h1 className="text-xl font-bold text-[#1A1917]">{job.title}</h1>
          <div className="flex items-center gap-1.5 text-[#6B6860] text-sm mt-1">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-[#C94F2C]">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.5-7.5 10.5-7.5 10.5S4.5 18 4.5 10.5a7.5 7.5 0 1115 0z" />
            </svg>
            {job.location}
          </div>
          <p className="text-[#3A3835] text-sm leading-relaxed mt-3">{job.description}</p>
        </div>

        {job.meta && Object.keys(job.meta).length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-[#1A1917] mb-2">Job Details</h3>
            <ul className="space-y-1">
              {Object.entries(job.meta).map(([k, v]) => (
                <li key={k} className="text-sm text-[#6B6860]">
                  <span className="capitalize font-medium text-[#1A1917]">{k}</span>: {v}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="bg-[#F9F7F4] border border-[#DDD9D2] p-4 rounded-lg text-sm text-[#6B6860] space-y-1">
          <p><span className="font-medium text-[#1A1917]">Posted by:</span> {postedByUser?.name || "Unknown"}</p>
          <p><span className="font-medium text-[#1A1917]">Posted on:</span> {new Date(job.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          {user?.role === 0 && (
            <button
              onClick={handleDelete}
              className="border border-red-200 text-red-500 text-sm px-4 py-2 rounded-md hover:bg-red-50 cursor-pointer transition"
            >
              Delete Job
            </button>
          )}

          {user?.role === 2 && (
            <div className="relative group">
              <button
                onClick={() => handleApply(job.id)}
                disabled={alreadyApplied || checkingApplication}
                className={`text-sm px-5 py-2 rounded-md border transition cursor-pointer ${alreadyApplied
                  ? "border-[#DDD9D2] text-[#BEBBB4] cursor-not-allowed"
                  : checkingApplication
                    ? "border-[#DDD9D2] text-[#BEBBB4] cursor-wait"
                    : "bg-[#C94F2C] border-[#C94F2C] text-white hover:bg-[#b34426] cursor-pointer"
                  }`}
              >
                {checkingApplication ? "Checking..." : alreadyApplied ? "Already Applied" : "Apply Now"}
              </button>

              {alreadyApplied && !checkingApplication && (
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1.5 bg-[#1A1917] text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  Already applied for this job
                </div>
              )}
            </div>
          )}

          {user?.role === 0 && (
            <button
              onClick={handleViewApplicants}
              className="border border-[#DDD9D2] text-[#1A1917] text-sm px-4 py-2 rounded-md hover:bg-[#F0EDE7] cursor-pointer transition"
            >
              View Applicants
            </button>
          )}
        </div>

        {showApplicantsModal && (
          <ApplicantsModal
            applicants={applicants}
            onClose={() => setShowApplicantsModal(false)}
          />
        )}
      </div>
    </>
  );
};

export default JobDetails;