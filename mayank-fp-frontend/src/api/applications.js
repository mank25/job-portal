
import axios from "axios";
import { getToken } from "../utils/auth";
import { API_BASE_URL } from "../config";

const BASE_URL = `${API_BASE_URL}/`;

export const updateApplicationStatus = (applicationId, status) => {
    const token = getToken();
    return axios.patch(
        `${BASE_URL}applications/${applicationId}/status`,
        { status },
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
};