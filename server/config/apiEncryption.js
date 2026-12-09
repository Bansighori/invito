
const fs = require("fs");
const path = require("path");

const secretsFolder = path.join(__dirname, "../secrets");

const privateKeyPath = path.join(
  secretsFolder,
  "api-private.pem"
);

const publicKeyPath = path.join(
  secretsFolder,
  "api-public.pem"
);

const privateKey = process.env.API_PRIVATE_KEY
  ? process.env.API_PRIVATE_KEY.replace(/\\n/g, "\n")
  : fs.existsSync(privateKeyPath)
    ? fs.readFileSync(privateKeyPath, "utf8")
    : null;

const publicKey = process.env.API_PUBLIC_KEY
  ? process.env.API_PUBLIC_KEY.replace(/\\n/g, "\n")
  : fs.existsSync(publicKeyPath)
    ? fs.readFileSync(publicKeyPath, "utf8")
    : null;

if (!privateKey) {
  throw new Error("API private key not found!");
}

if (!publicKey) {
  throw new Error("API public key not found!");
}

module.exports = {
  privateKey,
  publicKey,
};
