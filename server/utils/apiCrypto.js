
const crypto = require("crypto");

const {
  publicKey,
  privateKey
} = require("../config/apiEncryption");

// ======================================
// AES CONFIGURATION
// ======================================

const AES_ALGORITHM = "aes-256-gcm";
const AES_KEY_LENGTH = 32;
const IV_LENGTH = 12;

// ======================================
// GENERATE AES KEY
// ======================================

const generateAESKey = () => {
  return crypto.randomBytes(AES_KEY_LENGTH);
};

// ======================================
// AES ENCRYPTION
// ======================================

const encryptData = (data, aesKey) => {

  const iv = crypto.randomBytes(IV_LENGTH);

  const cipher = crypto.createCipheriv(
    AES_ALGORITHM,
    aesKey,
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(data), "utf8"),
    cipher.final()
  ]);

  const authTag = cipher.getAuthTag();

  return {
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
    encryptedData: encrypted.toString("hex")
  };
};

// ======================================
// AES DECRYPTION
// ======================================

const decryptData = (payload, aesKey) => {

  const iv = Buffer.from(payload.iv, "hex");
  const authTag = Buffer.from(payload.authTag, "hex");
  const encryptedData = Buffer.from(
    payload.encryptedData,
    "hex"
  );

  const decipher = crypto.createDecipheriv(
    AES_ALGORITHM,
    aesKey,
    iv
  );

  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encryptedData),
    decipher.final()
  ]);

  return JSON.parse(decrypted.toString("utf8"));
};

// ======================================
// RSA ENCRYPT AES KEY
// ======================================

const encryptAESKey = (aesKey) => {

  return crypto.publicEncrypt(
    {
      key: publicKey,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: "sha256"
    },
    aesKey
  ).toString("hex");

};

// ======================================
// RSA DECRYPT AES KEY
// ======================================

const decryptAESKey = (encryptedAESKey) => {

  return crypto.privateDecrypt(
    {
      key: privateKey,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: "sha256"
    },
    Buffer.from(encryptedAESKey, "hex")
  );

};

// ======================================
// EXPORT
// ======================================

module.exports = {
  generateAESKey,
  encryptData,
  decryptData,
  encryptAESKey,
  decryptAESKey
};
