
import axios from "axios";
import { API_BASE_URL } from "../config";

const BASE_URL = `${API_BASE_URL}/auth`;

export const signupUser = (payload) => axios.post(`${BASE_URL}/signup`, payload);
export const loginUser = (payload) => axios.post(`${BASE_URL}/login`, payload);
export const forget_password = (payload) => axios.post(`${BASE_URL}/forgot-password`, payload);
