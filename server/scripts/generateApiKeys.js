
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

// Backend root directory
const backendRoot = path.join(__dirname, "..");

// Secret folder
const secretsFolder = path.join(backendRoot, "secrets");

// Create secrets folder if it does not exist
if (!fs.existsSync(secretsFolder)) {
  fs.mkdirSync(secretsFolder, { recursive: true });
}

// Generate RSA 3072-bit key pair
const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
  modulusLength: 3072,

  publicKeyEncoding: {
    type: "spki",
    format: "pem"
  },

  privateKeyEncoding: {
    type: "pkcs8",
    format: "pem"
  }
});

// Save private key
const privateKeyPath = path.join(
  secretsFolder,
  "api-private.pem"
);

fs.writeFileSync(privateKeyPath, privateKey, {
  encoding: "utf8",
  mode: 0o600
});

// Save public key
const publicKeyPath = path.join(
  secretsFolder,
  "api-public.pem"
);

fs.writeFileSync(publicKeyPath, publicKey, {
  encoding: "utf8"
});

console.log("RSA key pair generated successfully!");

console.log("Private key:", privateKeyPath);
console.log("Public key:", publicKeyPath);

console.log(
  "IMPORTANT: Never share or commit api-private.pem."
);
