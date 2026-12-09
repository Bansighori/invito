
const {
  generateAESKey,
  encryptAESKey,
  decryptAESKey
} = require("../utils/apiCrypto");

// Generate original AES key
const originalAESKey = generateAESKey();

console.log("Original AES Key:");
console.log(originalAESKey.toString("hex"));

// Encrypt AES key using RSA public key
const encryptedAESKey = encryptAESKey(
  originalAESKey
);

console.log("\nEncrypted AES Key:");
console.log(encryptedAESKey);

// Decrypt AES key using RSA private key
const decryptedAESKey = decryptAESKey(
  encryptedAESKey
);

console.log("\nDecrypted AES Key:");
console.log(decryptedAESKey.toString("hex"));

// Compare original and decrypted keys
console.log(
  "\nRSA Test:",
  originalAESKey.equals(decryptedAESKey)
    ? "SUCCESS"
    : "FAILED"
);
