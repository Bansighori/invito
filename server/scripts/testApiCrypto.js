
const {
  generateAESKey,
  encryptData,
  decryptData
} = require("../utils/apiCrypto");

// Original data
const originalData = {
  name: "Bansi",
  email: "bansi@example.com",
  role: "user",
  project: "Invito"
};

// Generate AES key
const aesKey = generateAESKey();

console.log("\nOriginal Data:");
console.log(originalData);

// Encrypt
const encryptedPayload = encryptData(
  originalData,
  aesKey
);

console.log("\nEncrypted Payload:");
console.log(encryptedPayload);

// Decrypt
const decryptedData = decryptData(
  encryptedPayload,
  aesKey
);

console.log("\nDecrypted Data:");
console.log(decryptedData);

// Compare
console.log(
  "\nEncryption Test:",
  JSON.stringify(originalData) === JSON.stringify(decryptedData)
    ? "SUCCESS"
    : "FAILED"
);
