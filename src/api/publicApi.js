
import axios from "axios";
import installEncryptionInterceptors from "./encryptionInterceptors";

const publicApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api"
});

// Install encryption for public API requests too.
installEncryptionInterceptors(publicApi);

export default publicApi;
