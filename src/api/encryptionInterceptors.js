
import {
  encryptRequestBody,
  decryptResponseBody
} from "../utils/apiEncryption";

const isEncryptedPayload = (data) => {
  return (
    data &&
    typeof data.iv === "string" &&
    typeof data.authTag === "string" &&
    typeof data.encryptedData === "string"
  );
};

const installEncryptionInterceptors = (axiosInstance) => {
  axiosInstance.interceptors.request.use(
    async (config) => {
      if (config.url?.includes("/encryption/public-key")) {
        return config;
      }

      // Allow multipart file uploads to pass through.
      // Do not manually set Content-Type; the browser
      // will add the correct multipart boundary.
      if (
        typeof FormData !== "undefined" &&
        config.data instanceof FormData
      ) {
        return config;
      }

      // Allow binary Blob requests to pass through.
      if (
        typeof Blob !== "undefined" &&
        config.data instanceof Blob
      ) {
        return config;
      }

      const originalData = config.data ?? {};

      const { aesKey, payload } =
        await encryptRequestBody(originalData);

      config._apiAesKey = aesKey;

      if (
        config.method?.toLowerCase() === "get" ||
        config.method?.toLowerCase() === "head"
      ) {
        config.headers = config.headers || {};

        config.headers["x-encrypted-key"] =
          payload.encryptedKey;

        config.headers["x-encrypted-iv"] =
          payload.iv;

        config.headers["x-encrypted-auth-tag"] =
          payload.authTag;

        config.headers["x-encrypted-data"] =
          payload.encryptedData;

        config.data = undefined;
      } else {
        config.data = payload;
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  const decryptResponse = async (response) => {
    if (!response || !response.data) {
      return response;
    }

    const aesKey = response.config?._apiAesKey;

    if (!isEncryptedPayload(response.data)) {
      return response;
    }

    if (!aesKey) {
      throw new Error(
        "AES key missing for response decryption"
      );
    }

    response.data = await decryptResponseBody(
      response.data,
      aesKey
    );

    return response;
  };

  axiosInstance.interceptors.response.use(
    decryptResponse,
    async (error) => {
      if (error.response) {
        try {
          error.response = await decryptResponse(
            error.response
          );
        } catch (decryptError) {
          return Promise.reject(decryptError);
        }
      }

      return Promise.reject(error);
    }
  );
};

export default installEncryptionInterceptors;
