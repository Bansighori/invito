
const fs = require("fs");
const path = require("path");

// Location of the backend secrets folder
const secretsFolder = path.join(__dirname, "../secrets");

// Key file paths
const privateKeyPath = path.join(
  secretsFolder,
  "api-private.pem"
);

const publicKeyPath = path.join(
  secretsFolder,
  "api-public.pem"
);

// Check whether both key files exist
if (!fs.existsSync(privateKeyPath)) {
  throw new Error("API private key not found!");
}

if (!fs.existsSync(publicKeyPath)) {
  throw new Error("API public key not found!");
}

// Read keys from files
const privateKey = fs.readFileSync(
  privateKeyPath,
  "utf8"
);

const publicKey = fs.readFileSync(
  publicKeyPath,
  "utf8"
);

// Export keys for backend use
module.exports = {
  privateKey,
  publicKey
};
