import React, { useEffect, useState } from "react";
import { deleteJob, getMyJobs, getApplicantsForJob } from "../../api/job";
import { getUserFromToken } from "../../utils/auth";
import { useNavigate } from "react-router-dom";
import ApplicantsModal from "../../components/applications/applicantsModal";
import Breadcrumb from "../../features/Breadcrumb";
import { HomeIcon } from "@heroicons/react/outline";
import Loader from "../../features/Loader";
import usePageTitle from "../../utils/usePageTitle";
const JobList = () => {
  usePageTitle("Jobs - My Jobs", "Manage your posted jobs, view applicants, and update listings.");
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [deletingJobId, setDeletingJobId] = useState(null);
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [currentApplicants, setCurrentApplicants] = useState([]);
  const navigate = useNavigate();
  const breadcrumbItems = [
    { label: <><div className="flex"><HomeIcon className="h-4 w-4 mr-2 text-[#6B6860]" /> Home</div></> },
  ];


  useEffect(() => {
    getUserFromToken()
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  const JOBS_PER_PAGE = 12;

  const fetchJobs = async (pageNum = 1) => {
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await getMyJobs(pageNum, JOBS_PER_PAGE); // pass limit
      setJobs(res.jobs || []);
      setTotalPages(res.total_pages || 1);
      setPage(res.page || 1);
    } catch {
      setError("Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchJobs(page);
  }, [page]);

  const handleDelete = async (jobId) => {
    try {
      setDeletingJobId(jobId);
      await deleteJob(jobId);
      fetchJobs(page);
      setMessage("Job deleted successfully.");
    } catch {
      setMessage("Failed to delete job.");
    } finally {
      setDeletingJobId(null);
      setTimeout(() => setMessage(null), 5000);
    }
  };

  const handleViewApplicants = async (jobId) => {
    try {
      const res = await getApplicantsForJob(jobId);
      setCurrentApplicants(res);
      setShowApplicantsModal(true);
    } catch {
      setMessage("Could not load applicants.");
      setTimeout(() => setMessage(null), 5000);
    }
  };

  if (loading) return <Loader text="LOADING... " />;

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />

      <div className="max-w-6xl mx-auto px-4 pb-24">
        <h1 className="text-xl font-bold text-[#1A1917] mb-6">Your Posted Jobs</h1>
        {jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="text-[#BEBBB4] text-5xl mb-4">📝</div>
            <p className="text-[#6B6860] text-base font-medium mb-3 text-center">
              No jobs posted yet.
            </p>
            <button
              onClick={() => navigate("/jobs/new")}
              className="bg-[#1A1917] hover:bg-[#333] text-white text-sm px-5 py-2.5 rounded-md transition cursor-pointer"
            >
              Post a Job
            </button>
          </div>
        ) : (
          <>
            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {jobs.map((job) => (
                <li
                  key={job.id}
                  className="border border-[#DDD9D2] bg-white rounded-lg p-5 flex flex-col justify-between hover:border-[#C94F2C] transition"
                >
                  <div>
                    <h3 className="text-base font-semibold text-[#1A1917] line-clamp-1">{job.title}</h3>
                    <p className="text-sm text-[#6B6860] mt-1 line-clamp-2">{job.description}</p>
                  </div>

                  <div className="flex justify-between mt-4 pt-3 border-t border-[#F0EDE7] items-center">
                    <div className="flex items-center gap-1.5 text-[#6B6860] text-xs">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5 flex-shrink-0 text-[#C94F2C]">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.5-7.5 10.5-7.5 10.5S4.5 18 4.5 10.5a7.5 7.5 0 1115 0z" />
                      </svg>
                      <span className="line-clamp-1">{job.location}</span>
                    </div>

                    {user?.role === 1 && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewApplicants(job.id)}
                          className="text-xs px-3 py-1.5 rounded border border-[#DDD9D2] text-[#1A1917] hover:bg-[#F0EDE7] whitespace-nowrap flex items-center cursor-pointer transition"
                        >
                          Applicants
                        </button>
                        <button
                          onClick={() => handleDelete(job.id)}
                          disabled={deletingJobId === job.id}
                          className="text-xs px-3 py-1.5 rounded border border-red-200 text-red-500 hover:bg-red-50 whitespace-nowrap flex items-center cursor-pointer disabled:opacity-50 transition"
                        >
                          {deletingJobId === job.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="fixed bottom-0 left-0 w-full flex justify-center items-center py-3 bg-white border-t border-[#DDD9D2]">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className={`w-8 h-8 flex items-center justify-center rounded border text-sm font-medium mx-1 cursor-pointer ${page === 1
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
                {page}
              </button>

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className={`w-8 h-8 flex items-center justify-center rounded border text-sm font-medium mx-1 cursor-pointer ${page === totalPages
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
            applicants={currentApplicants}
            onClose={() => setShowApplicantsModal(false)}
            isRecruiter={user?.role === 1}
            onStatusUpdate={(applicationId, newStatus) => {
              setCurrentApplicants(apps =>
                apps.map(app =>
                  app.id === applicationId
                    ? { ...app, status: newStatus }
                    : app
                )
              );
              setMessage(`Application ${newStatus} successfully`);
              setTimeout(() => setMessage(null), 5000);
            }}
          />
        )}
      </div>
    </>
  );
};

export default JobList;
