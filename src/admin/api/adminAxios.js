
import axios from "axios";
import installEncryptionInterceptors from "../../api/encryptionInterceptors";

const adminApi = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD
      ? "/api"
      : "http://localhost:5000/api"),
});

// Attach admin authentication token.
adminApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("invitoAdminToken");

    config.headers = config.headers || {};

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Install automatic request encryption and response decryption.
installEncryptionInterceptors(adminApi);

export default adminApi;
