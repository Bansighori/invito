
const {
  decryptAESKey,
  decryptData,
  encryptData
} = require("../utils/apiCrypto");

// These routes use multipart/form-data and Multer.
// They are excluded from JSON encryption.
const MULTIPART_UPLOAD_PATHS = [
  "/api/invitations/upload-gallery",
  "/api/invitations/upload-template-photo",
  "/api/invitations/upload-frame-photo"
];

const apiEncryptionMiddleware = (req, res, next) => {
  if (req.method === "OPTIONS") {
    return next();
  }

  if (req.path === "/encryption/public-key") {
    return next();
  }

  const originalPath = req.originalUrl.split("?")[0];

  const isMultipartUpload =
    req.method === "POST" &&
    MULTIPART_UPLOAD_PATHS.includes(originalPath);

  if (isMultipartUpload) {
    return next();
  }

  let aesKey;

  const originalJson = res.json.bind(res);

  res.json = (responseData) => {
    if (!aesKey) {
      return originalJson(responseData);
    }

    try {
      const encryptedResponse = encryptData(
        responseData,
        aesKey
      );

      return originalJson(encryptedResponse);
    } catch (error) {
      console.error(
        "Response encryption error:",
        error.message
      );

      return res.status(500).end();
    }
  };

  try {
    const isReadMethod = ["GET", "HEAD"].includes(req.method);

    let payload;

    if (isReadMethod) {
      payload = {
        encryptedKey: req.headers["x-encrypted-key"],
        iv: req.headers["x-encrypted-iv"],
        authTag: req.headers["x-encrypted-auth-tag"],
        encryptedData: req.headers["x-encrypted-data"]
      };
    } else {
      payload = req.body;
    }

    if (
      !payload ||
      typeof payload.encryptedKey !== "string" ||
      typeof payload.iv !== "string" ||
      typeof payload.authTag !== "string" ||
      typeof payload.encryptedData !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid encrypted request"
      });
    }

    const isHex = (value) =>
      /^[0-9a-f]+$/i.test(value) &&
      value.length % 2 === 0;

    if (
      !isHex(payload.encryptedKey) ||
      !isHex(payload.iv) ||
      !isHex(payload.authTag) ||
      !isHex(payload.encryptedData) ||
      payload.iv.length !== 24 ||
      payload.authTag.length !== 32
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid encrypted request format"
      });
    }

    aesKey = decryptAESKey(payload.encryptedKey);

    if (!Buffer.isBuffer(aesKey) || aesKey.length !== 32) {
      aesKey = undefined;

      return res.status(400).json({
        success: false,
        message: "Invalid AES key"
      });
    }

    const decryptedBody = decryptData(
      {
        iv: payload.iv,
        authTag: payload.authTag,
        encryptedData: payload.encryptedData
      },
      aesKey
    );

    req.body = decryptedBody;

    next();
  } catch (error) {
    console.error(
      "API encryption/decryption error:",
      error.message
    );

    if (aesKey) {
      return res.status(400).json({
        success: false,
        message: "Request decryption failed"
      });
    }

    return res.status(400).json({
      success: false,
      message: "Invalid encryption request"
    });
  }
};

module.exports = apiEncryptionMiddleware;
