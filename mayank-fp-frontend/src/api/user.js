
import axios from "axios";
import { API_BASE_URL } from "../config";

const BASE_URL = `${API_BASE_URL}/user`;

export const allUsers = (payload) => axios.post(`${BASE_URL}/`, payload);

export const getUserById = async (userId) => {
  try {
    const res = await axios.get(`${BASE_URL}/${userId}`);
    return res.data;
  } catch (err) {
    throw err;
  }
};