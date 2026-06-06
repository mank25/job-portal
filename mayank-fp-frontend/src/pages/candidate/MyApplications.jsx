import React, { useEffect, useState } from "react";
import { getMyApplications } from "../../api/job";
import { getUserFromToken } from "../../utils/auth";
import { useNavigate } from "react-router-dom";
import Breadcrumb from "../../features/Breadcrumb";
import { HomeIcon } from "@heroicons/react/outline";
import Loader from "../../features/Loader";
import usePageTitle from "../../utils/usePageTitle";

const MyApplications = () => {
  usePageTitle(
    "Applications - My Applications",
    "View jobs you've applied to and track application statuses."
  );

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const breadcrumbItems = [
    {
      label: (
        <div className="flex">
          <HomeIcon className="h-4 w-4 mr-2 text-[#6B6860]" /> Home
        </div>
      ),
      link: "/alljobs",
    },
    { label: "My Applications" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userData = await getUserFromToken();
        setUser(userData);

        if (userData?.role !== 2) {
          setError("Access denied. Only candidates can view this page.");
          setLoading(false);
          return;
        }

        const res = await getMyApplications();
        setApplications(Array.isArray(res) ? res : []);
      } catch (err) {
        setError("Failed to load applications.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getJobStatusLabel = (status) => {
    switch (status) {
      case 0:
        return "Open";
      case 1:
        return "Closed";
      default:
        return "Unknown";
    }
  };

  if (loading) return <Loader text="LOADING..." />;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <div className="max-w-6xl mx-auto px-4 py-4 pb-10">
        <h1 className="text-xl font-bold text-[#1A1917] mb-6">My Applications</h1>

        {applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
            <div className="text-5xl mb-4 text-[#BEBBB4]">📭</div>
            <p className="text-[#6B6860] text-base mb-3">
              You haven't applied to any jobs yet.
            </p>
            <button
              onClick={() => navigate("/alljobs")}
              className="bg-[#1A1917] cursor-pointer hover:bg-[#333] text-white text-sm px-5 py-2.5 rounded-md transition"
            >
              Browse Jobs
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {applications.map((app, index) => {
              const job = app.job || {};
              const isDeleted = Boolean(job.deleted_at);

              return (
                <li
                  key={index}
                  className={`border rounded-lg p-5 flex flex-col justify-between transition ${isDeleted
                      ? "bg-[#F9F7F4] border-[#DDD9D2] opacity-60 pointer-events-none"
                      : "bg-white border-[#DDD9D2] hover:border-[#C94F2C]"
                    }`}
                >
                  <div>
                    <h3 className={`text-base font-semibold line-clamp-1 ${isDeleted ? "text-[#BEBBB4]" : "text-[#1A1917]"}`}>
                      {job.title || "Untitled Job"}
                    </h3>
                    <p className={`text-sm mt-1 line-clamp-2 ${isDeleted ? "text-[#BEBBB4]" : "text-[#6B6860]"}`}>
                      {job.description || "No description provided"}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F0EDE7] text-xs space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[#6B6860]">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5 flex-shrink-0 text-[#C94F2C]">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.5-7.5 10.5-7.5 10.5S4.5 18 4.5 10.5a7.5 7.5 0 1115 0z" />
                      </svg>
                      <span className="line-clamp-1">{job.location || "No location"}</span>
                    </div>

                    {!isDeleted && (
                      <>
                        <p className="text-[#6B6860]">
                          <span className="font-medium text-[#1A1917]">Job: </span>
                          {getJobStatusLabel(job.status)}
                        </p>
                        <p className="text-[#6B6860]">
                          <span className="font-medium text-[#1A1917]">Status: </span>
                          <span className={
                            app.status === "accepted" ? "text-green-600 font-medium"
                            : app.status === "rejected" ? "text-red-500 font-medium"
                            : app.status === "applied" ? "text-[#C94F2C] font-medium"
                            : "text-[#6B6860]"
                          }>
                            {app.status || "Unknown"}
                          </span>
                        </p>
                      </>
                    )}

                    {isDeleted && (
                      <div className="flex items-center mt-2 text-red-500 text-xs font-medium">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.75h.008v.008H12v-.008z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12a7.5 7.5 0 1115 0 7.5 7.5 0 01-15 0z" />
                        </svg>
                        This job has been removed
                      </div>
                    )}
                  </div>

                  {!isDeleted && (
                    <button
                      onClick={() => navigate(`/jobs/${job.id}`)}
                      className="mt-4 border border-[#DDD9D2] cursor-pointer text-[#1A1917] text-xs px-4 py-2 rounded hover:bg-[#F0EDE7] transition"
                    >
                      View Job
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
};

export default MyApplications;
