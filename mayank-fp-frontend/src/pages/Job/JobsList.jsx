import React, { useEffect, useState } from "react";
import {
  getAllJobs,
  deleteJob,
  applyToJob,
  getApplicantsForJob,
  getMyApplications,
} from "../../api/job";
import { getUserFromToken } from "../../utils/auth";
import { useNavigate } from "react-router-dom";
import ApplicantsModal from "../../components/applications/applicantsModal";
import Breadcrumb from "../../features/Breadcrumb";
import { HomeIcon } from "@heroicons/react/outline";
import Loader from "../../features/Loader";
import usePageTitle from "../../utils/usePageTitle";

const JobsList = () => {
  const [user, setUser] = useState(null);
  const [jobsData, setJobsData] = useState({ jobs: [], page: 1, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [applicants, setApplicants] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());

  usePageTitle("Jobs - All Jobs", "Browse all job listings across categories with filters and apply online.");
  const navigate = useNavigate();

  const breadcrumbItems = [
    {
      label: (
        <div className="flex">
          <HomeIcon className="h-4 w-4 mr-2 text-[#6B6860]" /> Home
        </div>
      ),
    },
  ];

  const fetchJobs = async (page = 1) => {
    try {
      const data = await getAllJobs(page, 10);
      setJobsData(data);
      setError("");
    } catch {
      setError("Failed to fetch jobs.");
    }
  };

  useEffect(() => {
    async function fetchUserApplicationsAndJobs() {
      try {
        const userData = await getUserFromToken();
        setUser(userData);

        if (userData?.role === 2) {
          const applications = await getMyApplications();

          if (Array.isArray(applications)) {
            const appliedIds = new Set(applications.map((app) => app.job?.id));
            setAppliedJobIds(appliedIds);
          }
        }

        await fetchJobs(1);
      } catch (err) {
        // console.error("Error:", err);
        setUser(null);
        await fetchJobs(1);
      } finally {
        setLoading(false);
      }
    }

    fetchUserApplicationsAndJobs();
  }, []);

  const handlePrev = () => {
    if (jobsData.page > 1) fetchJobs(jobsData.page - 1);
  };
  const handleNext = () => {
    if (jobsData.page < jobsData.total_pages) fetchJobs(jobsData.page + 1);
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;
    try {
      await deleteJob(jobId);
      fetchJobs(jobsData.page);
      setMessage("Job deleted successfully.");
      setMessageType("success");
    } catch {
      setMessage("Failed to delete job.");
      setMessageType("notsuccess");
    } finally {
      setTimeout(() => setMessage(""), 4000);
    }
  };

  const handleApply = async (jobId) => {
    try {
      const res = await applyToJob(jobId);
      const successMsg =
        (typeof res === "string" && res) ||
        res?.message ||
        res?.detail ||
        "Applied successfully!";
      setMessage(successMsg);
      setMessageType("success");

      setAppliedJobIds((prev) => new Set(prev).add(jobId));
    } catch (err) {
      let errorMsg = "Failed to apply to job.";
      if (err.response?.data) {
        const { message, error, detail } = err.response.data;
        errorMsg =
          message || error || (typeof detail === "string" ? detail : JSON.stringify(detail));
      }
      setMessage(errorMsg);
      setMessageType("notsuccess");
    } finally {
      setTimeout(() => setMessage(""), 4000);
    }
  };

  const handleViewApplicants = async (jobId) => {
    try {
      const res = await getApplicantsForJob(jobId);
      setApplicants(res);
      setShowApplicantsModal(true);
    } catch {
      setMessage("Failed to load applicants.");
      setMessageType("notsuccess");
      setTimeout(() => setMessage(""), 4000);
    }
  };

  if (loading) return <Loader text="LOADING..." />;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <div className="max-w-6xl mx-auto px-4 pb-24">
        <h1 className="text-xl font-bold text-[#1A1917] mb-6">All Jobs</h1>

        {message && (
          <div
            className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg border text-sm max-w-sm w-fit ${messageType === "success"
              ? "bg-green-50 border-green-300 text-green-700"
              : "bg-red-50 border-red-300 text-red-700"
              }`}
          >
            {message}
          </div>
        )}

        {jobsData.jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="text-[#BEBBB4] text-5xl mb-4">📝</div>
            <p className="text-[#6B6860] text-base font-medium mb-3 text-center">
              No jobs posted yet.
            </p>
            {user?.role === 0 && (
              <button
                onClick={() => navigate("/jobs/new")}
                className="bg-[#1A1917] hover:bg-[#333] text-white text-sm px-5 py-2.5 rounded-md transition cursor-pointer"
              >
                Post a Job
              </button>
            )}
          </div>
        ) : (
          <>
            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {jobsData.jobs.map((job) => (
                <li
                  key={job.id}
                  className="relative border border-[#DDD9D2] bg-white rounded-lg p-5 flex flex-col justify-between hover:border-[#C94F2C] transition"
                >
                  {(user?.role === 0 || user?.role === 1) && (
                    <button
                      onClick={() => handleDelete(job.id)}
                      className="absolute top-3 right-3 p-1.5 text-[#BEBBB4] hover:text-red-500 transition cursor-pointer rounded"
                      title="Delete Job"
                    >
                      🗑
                    </button>
                  )}

                  <div className="flex flex-col h-full">
                    <h3 className="text-base font-semibold text-[#1A1917] truncate mb-1 pr-6">
                      {job.title}
                    </h3>

                    <p className="text-sm text-[#6B6860] mt-1 line-clamp-3 flex-1">
                      {job.description}
                    </p>

                    <div className="flex justify-between items-center mt-4 pt-3 border-t border-[#F0EDE7]">
                      <div className="flex items-center gap-1.5 text-[#6B6860] text-xs min-w-0 truncate">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5 flex-shrink-0 text-[#C94F2C]">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.5-7.5 10.5-7.5 10.5S4.5 18 4.5 10.5a7.5 7.5 0 1115 0z" />
                        </svg>
                        <span className="truncate">{job.location}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {user?.role === 2 && (
                          <div className="relative group">
                            <button
                              onClick={() => handleApply(job.id)}
                              disabled={appliedJobIds.has(job.id)}
                              className={`text-xs px-3 py-1.5 rounded border transition cursor-pointer ${
                                appliedJobIds.has(job.id)
                                  ? "text-[#BEBBB4] border-[#DDD9D2] cursor-not-allowed"
                                  : "text-[#C94F2C] border-[#C94F2C] hover:bg-[#C94F2C] hover:text-white"
                              }`}
                            >
                              {appliedJobIds.has(job.id) ? "Applied" : "Apply"}
                            </button>
                            {appliedJobIds.has(job.id) && (
                              <div className="absolute hidden group-hover:block bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 text-xs text-white bg-[#1A1917] rounded shadow whitespace-nowrap">
                                Already applied
                              </div>
                            )}
                          </div>
                        )}

                        <button
                          onClick={() => navigate(`/jobs/${job.id}`)}
                          className="text-xs px-3 py-1.5 rounded border border-[#DDD9D2] text-[#1A1917] hover:bg-[#F0EDE7] transition cursor-pointer"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="fixed bottom-0 left-0 w-full flex justify-center items-center py-3 bg-white border-t border-[#DDD9D2]">
              <button
                onClick={handlePrev}
                disabled={jobsData.page === 1}
                className={`w-8 h-8 flex items-center justify-center rounded border text-sm font-medium mx-1 cursor-pointer ${
                  jobsData.page === 1
                    ? "text-[#BEBBB4] border-[#DDD9D2] cursor-not-allowed"
                    : "text-[#1A1917] border-[#DDD9D2] hover:bg-[#F0EDE7]"
                }`}
              >
                &#x2039;
              </button>

              <button
                disabled
                className="w-8 h-8 flex items-center justify-center rounded border text-sm font-semibold bg-[#F0EDE7] text-[#C94F2C] border-[#DDD9D2] mx-1"
              >
                {jobsData.page}
              </button>

              <button
                onClick={handleNext}
                disabled={jobsData.page === jobsData.total_pages}
                className={`w-8 h-8 flex items-center justify-center rounded border text-sm font-medium mx-1 cursor-pointer ${
                  jobsData.page === jobsData.total_pages
                    ? "text-[#BEBBB4] border-[#DDD9D2] cursor-not-allowed"
                    : "text-[#1A1917] border-[#DDD9D2] hover:bg-[#F0EDE7]"
                }`}
              >
                &#x203A;
              </button>
            </div>
          </>
        )}

        {showApplicantsModal && (
          <ApplicantsModal
            applicants={applicants}
            onClose={() => setShowApplicantsModal(false)}
            isRecruiter={user?.role === 0}
          />
        )}
      </div>
    </>
  );
};

export default JobsList;
