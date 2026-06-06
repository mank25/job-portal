import React, { useState } from "react";
import { X } from "lucide-react";
import { updateApplicationStatus } from "../../api/applications";

const ApplicantsModal = ({ applicants, onClose, onStatusUpdate, isRecruiter }) => {
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState(null);

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>

      <div className="relative w-full max-w-4xl bg-white rounded-lg shadow-lg max-h-[85vh] overflow-y-auto px-[20px]">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h1 className="text-lg font-semibold text-gray-800">
            Applicants for this job
          </h1>
          <button className="text-gray-500 hover:text-gray-800" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="flex items-center pt-[20px]">
          <p className="text-sm px-[20px] text-gray-500">
            Total <span className="font-medium">{applicants.length}</span> applications
          </p>
        </div>

        <div className="p-6 bg-gray-200 my-6">
          {applicants.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <div className="w-20 h-20 flex items-center justify-center bg-gray-100 rounded-full">📄</div>
              <p className="mt-4 text-lg font-medium">No applications available!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {applicants.map((app) => {
                const user = app.user;
                return (
                  <div key={app.id} className="border border-gray-200 bg-gray-50 rounded-md p-4 hover:shadow-sm transition">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-medium text-blue-700 text-sm">
                        {user.name?.[0]?.toUpperCase() || "U"}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>

                    <div className="mb-2">
                      <p className="text-xs font-semibold text-gray-700">Skills</p>
                      <p className="text-gray-600 text-xs">
                        {Array.isArray(user.skills) ? user.skills.join(", ") : "N/A"}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t">
                      <p className="text-sm text-gray-600">
                        Status:{" "}
                        <span
                          className={`font-medium ${
                            app.status === "accepted"
                              ? "text-green-600"
                              : app.status === "rejected"
                              ? "text-red-600"
                              : "text-gray-600"
                          }`}
                        >
                          {app.status || "applied"}
                        </span>
                      </p>

                      <div className="flex items-center gap-2">
                        {isRecruiter ? (
                          <>
                            <select
                              value={app.status || "applied"}
                              onChange={async (e) => {
                                const newStatus = e.target.value;
                                if (newStatus === app.status) return;

                                setUpdatingId(app.id);
                                try {
                                  await updateApplicationStatus(app.id, newStatus);
                                  if (onStatusUpdate) onStatusUpdate(app.id, newStatus);
                                } catch (err) {
                                  
                                  setError("Failed to update status. Please try again.");
                                }
                                setUpdatingId(null);
                              }}
                              disabled={updatingId === app.id}
                              className={`text-sm px-3 py-1 rounded border ${
                                updatingId === app.id
                                  ? "opacity-50 cursor-not-allowed"
                                  : "border-gray-300 hover:border-gray-400 cursor-pointer"
                              }`}
                            >
                              <option value="applied">Applied</option>
                              <option value="accepted">Accept</option>
                              <option value="rejected">Reject</option>
                            </select>

                            {updatingId === app.id && (
                              <span className="text-xs text-gray-500">Updating...</span>
                            )}
                          </>
                        ) : (
                          <span
                            className={`text-sm px-3 py-1 rounded ${
                              app.status === "accepted"
                                ? "bg-green-100 text-green-800"
                                : app.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {app.status || "applied"}
                          </span>
                        )}
                      </div>

                      {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicantsModal;
