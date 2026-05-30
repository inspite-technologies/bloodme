// axiosInstance.js (No change needed in the setupInterceptors function)

import axios from "axios";

export const baseURL =
  import.meta.env.API_URL || "http://localhost:3000"


const createAxiosInstance = (baseURL, defaultHeaders = {}) => {
  return axios.create({
    baseURL,
    headers: {
      "Content-Type": "application/json",
      ...defaultHeaders,
    },
    withCredentials: true,
  });
};

// Function to setup interceptors
const setupInterceptors = (instance) => {
  instance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.token = `${token}`; 
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  instance.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      if (error.response && error.response.status === 401) {
        console.log("Unauthorized, logging out...");

        localStorage.clear();
        window.location.href = "/login";
        // redirect to login page
      }
      return Promise.reject(error);
    }
  );
};

export const ADMIN_INSTANCE = createAxiosInstance(`${baseURL}/admin/`);
setupInterceptors(ADMIN_INSTANCE);

export const USER_INSTANCE = createAxiosInstance(`${baseURL}/user/`);
setupInterceptors(USER_INSTANCE);

export const ORGANIZATION_INSTANCE = createAxiosInstance(`${baseURL}/organization/`);
setupInterceptors(ORGANIZATION_INSTANCE);

export const BANNER_INSTANCE = createAxiosInstance(`${baseURL}/banner/`);
setupInterceptors(BANNER_INSTANCE);

export const REQUEST_INSTANCE = createAxiosInstance(`${baseURL}/request/`);
setupInterceptors(REQUEST_INSTANCE);