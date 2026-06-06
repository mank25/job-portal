
import axios from "axios";
import Cookies from "js-cookie";
import { getToken } from "../utils/auth";
import { API_BASE_URL } from "../config";

const BASE_URL = API_BASE_URL;

const getAuthHeaders = () => {
  const token = Cookies.get("auth_token");
  return {
    Authorization: `Bearer ${token}`,
  };
};

export const getMyJobs = async (page = 1, perPage = 10) => {
  const response = await axios.get(`${BASE_URL}/jobs`, {
    headers: getAuthHeaders(),
    params: {
      page,
      perPage,
    },
  });

  return response.data; // contains jobs, page, total_pages, etc.
};
export const createJob = async (jobData) => {
  const res = await axios.post(`${BASE_URL}/jobs/`, jobData, {
    headers: getAuthHeaders(),
  });
  return res.data;
};
export const getAllJobs = async (page = 1, perPage = 10) => {
  try {
    const response = await axios.get(`${BASE_URL}/jobs/getjobs/all`, {
      params: { page, per_page: perPage },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteJob = async (jobId) => {
  const response = await axios.delete(`${BASE_URL}/jobs/${jobId}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const getJobById = async (jobId) => {
  const res = await axios.get(`${BASE_URL}/jobs/${jobId}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const updateJob = async (jobId, updatedData) => {
  const res = await axios.patch(`${BASE_URL}/jobs/${jobId}`, updatedData, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const applyToJob = async (jobId) => {
  const res = await axios.post(
    `${BASE_URL}/jobs/apply/${jobId}`,
    {},
    {
      headers: getAuthHeaders(),
    }
  );
  return res.data;
};

export const getApplicantsForJob = async (jobId) => {
  const res = await axios.get(`${BASE_URL}/jobs/${jobId}/application`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const getMyApplications = async () => {
  const token = getToken();
  const res = await axios.get(`${BASE_URL}/applications`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};
