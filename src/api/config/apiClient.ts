import axios, { AxiosInstance } from "axios";

const isDevelopment = import.meta.env.MODE === "development";
let BASE_URL: string;
const API_TIMEOUT = 30000;
if (isDevelopment) {
  BASE_URL = "/api/dashboard";
} else {
  BASE_URL = import.meta.env.VITE_DOMAIN || "https://backend.calandra.be/api/dashboard";
  if (BASE_URL.includes('backend.calandra.be') && BASE_URL.startsWith('http://')) {
    BASE_URL = BASE_URL.replace('http://', 'https://');
  }
}

const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: BASE_URL,
    timeout: API_TIMEOUT,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-Requested-With": "XMLHttpRequest",
      "Cache-Control": "no-cache",
      "Pragma": "no-cache",
    },
    withCredentials: true,
    maxRedirects: isDevelopment ? 5 : 0,
  });

  client.interceptors.request.use(
    (config) => {
      if (isDevelopment) {
        console.log(`🔄 ${config.method?.toUpperCase()} ${config.url}`);
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  client.interceptors.response.use(
    (response) => {
      if (isDevelopment) {
        console.log(`✅ ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`);
      }
      return response;
    },
    (error) => {
      if (isDevelopment) {
        console.error(`❌ ${error.response?.status || 'Network Error'} ${error.config?.method?.toUpperCase()} ${error.config?.url}`, error.response?.data);
      }
      
      if (error.response?.status === 401) {
        if (typeof window !== 'undefined') {
          console.warn('Authentication failed - 401 received');
        }
      }
      return Promise.reject(error);
    }
  );

  return client;
};

const apiClient = createApiClient();

export default apiClient;