
const express = require("express");

const router = express.Router();

const {
  publicKey
} = require("../config/apiEncryption");

// ========================================
// GET PUBLIC KEY
// ========================================

router.get("/public-key", (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: "Public key fetched successfully",
      publicKey: publicKey
    });

  } catch (error) {
    console.error("Public key error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch public key"
    });
  }
});

module.exports = router;
