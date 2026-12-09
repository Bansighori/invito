
// ==========================================
// API ENCRYPTION UTILITY
// ==========================================

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "/api"
    : "http://localhost:5000/api");

// ==========================================
// HEX CONVERSION
// ==========================================

const bufferToHex = (buffer) => {

  return Array.from(new Uint8Array(buffer))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");

};

const hexToBuffer = (hex) => {

  if (
    typeof hex !== "string" ||
    hex.length % 2 !== 0 ||
    !/^[0-9a-f]*$/i.test(hex)
  ) {
    throw new Error("Invalid hexadecimal data");
  }

  return Uint8Array.from(
    hex.match(/.{2}/g) || [],
    byte => parseInt(byte, 16)
  );

};

// ==========================================
// GET BACKEND PUBLIC KEY
// ==========================================

let cachedPublicKey = null;

const getPublicKey = async () => {

  if (cachedPublicKey) {
    return cachedPublicKey;
  }

  const response = await fetch(
    `${API_BASE_URL}/encryption/public-key`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch RSA public key");
  }

  const result = await response.json();

  const pem = result.publicKey;

  if (
    typeof pem !== "string" ||
    !pem.includes("BEGIN PUBLIC KEY")
  ) {
    throw new Error("Invalid RSA public key response");
  }

  const base64 = pem
    .replace(/-----BEGIN PUBLIC KEY-----/g, "")
    .replace(/-----END PUBLIC KEY-----/g, "")
    .replace(/\s/g, "");

  const binary = atob(base64);

  const keyBytes = Uint8Array.from(
    binary,
    char => char.charCodeAt(0)
  );

  cachedPublicKey = await window.crypto.subtle.importKey(
    "spki",
    keyBytes,
    {
      name: "RSA-OAEP",
      hash: "SHA-256"
    },
    false,
    ["encrypt"]
  );

  return cachedPublicKey;

};

// ==========================================
// ENCRYPT AES KEY USING RSA PUBLIC KEY
// ==========================================

const encryptAESKey = async (aesKey) => {

  const publicKey = await getPublicKey();

  const encryptedKey = await window.crypto.subtle.encrypt(
    {
      name: "RSA-OAEP"
    },
    publicKey,
    aesKey
  );

  return bufferToHex(encryptedKey);

};

// ==========================================
// ENCRYPT REQUEST BODY USING AES-256-GCM
// ==========================================

export const encryptRequestBody = async (data) => {

  // Generate random AES key
  const rawAESKey = window.crypto.getRandomValues(
    new Uint8Array(32)
  );

  // Import AES key
  const aesKey = await window.crypto.subtle.importKey(
    "raw",
    rawAESKey,
    {
      name: "AES-GCM"
    },
    false,
    ["encrypt", "decrypt"]
  );

  // Generate random IV
  const iv = window.crypto.getRandomValues(
    new Uint8Array(12)
  );

  // Convert JSON to bytes
  const jsonData = new TextEncoder().encode(
    JSON.stringify(data)
  );

  // Encrypt request data
  // Web Crypto appends the 16-byte authentication tag
  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
      tagLength: 128
    },
    aesKey,
    jsonData
  );

  const encryptedBytes = new Uint8Array(encryptedBuffer);

  // Separate encrypted data and authentication tag
  const encryptedData = encryptedBytes.slice(0, -16);
  const authTag = encryptedBytes.slice(-16);

  // Encrypt AES key using RSA
  const encryptedKey = await encryptAESKey(rawAESKey);

  return {
    aesKey,

    payload: {
      encryptedKey,
      iv: bufferToHex(iv),
      authTag: bufferToHex(authTag),
      encryptedData: bufferToHex(encryptedData)
    }
  };

};

// ==========================================
// DECRYPT BACKEND RESPONSE
// ==========================================

export const decryptResponseBody = async (
  payload,
  aesKey
) => {

  if (
    !payload ||
    typeof payload.iv !== "string" ||
    typeof payload.authTag !== "string" ||
    typeof payload.encryptedData !== "string"
  ) {
    throw new Error("Invalid encrypted response");
  }

  const iv = hexToBuffer(payload.iv);

  const authTag = hexToBuffer(payload.authTag);

  const encryptedData = hexToBuffer(
    payload.encryptedData
  );

  if (
    iv.length !== 12 ||
    authTag.length !== 16 ||
    encryptedData.length === 0
  ) {
    throw new Error("Invalid encrypted response structure");
  }

  // Join encrypted data + authentication tag
  const combined = new Uint8Array(
    encryptedData.length + authTag.length
  );

  combined.set(encryptedData);
  combined.set(authTag, encryptedData.length);

  // Decrypt response
  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv,
      tagLength: 128
    },
    aesKey,
    combined
  );

  const decryptedText = new TextDecoder().decode(
    decryptedBuffer
  );

  return JSON.parse(decryptedText);

};
