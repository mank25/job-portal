// src/components/Job/EmptyState.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

const EmptyState = () => {
  const navigate = useNavigate();

  return (
    <div className="text-center py-20">
      <h1>Your posted jobs will show here!</h1>
      <button onClick={() => navigate("/jobs")} className="btn-blue mt-4 cursor-pointer">
        Post a Job
      </button>
    </div>
  );
};

export default EmptyState;
