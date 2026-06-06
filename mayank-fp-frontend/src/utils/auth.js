
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import { API_BASE_URL } from "../config";


export const getToken = () => Cookies.get("auth_token");
export const removeToken = () => Cookies.remove("auth_token");
export const isAuthenticated = () => !!getToken();
export const validateEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const ROLE_CODES = {
  Admin: 0,
  Recruiter: 1,
  Candidate: 2,
};
export const getUserFromToken = async () => {
  const token = Cookies.get("auth_token");
  if (!token) return null;

  try {
    const response = await axios.get(`${API_BASE_URL}/user/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (err) {
    // console.error("❌ Failed to fetch user from token", err);
    return null;
  }
};

export const isLoggedIn = () => !!Cookies.get("auth_token");