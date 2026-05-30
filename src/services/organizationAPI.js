// /src/services/organizationAPI.js (Corrected)

import { ORGANIZATION_INSTANCE } from "/src/services/axiosInstance.js";

export const getAllOrganizations = async (page = 1, limit = 10) => {
  try {
    // Pass page and limit as URL query parameters
    const response = await ORGANIZATION_INSTANCE.get(
      `/all-organizations?page=${page}&limit=${limit}`
    );
    // The backend should return data, total, page, and pages
    return response.data;
  } catch (error) {
    // You might want to handle the error specific to the component here
    throw error.response?.data || error.message;
  }
};
