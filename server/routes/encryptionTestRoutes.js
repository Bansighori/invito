
const express = require("express");

const router = express.Router();

router.get("/get", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Encrypted GET request successful",
    receivedData: req.body
  });
});

router.post("/post", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Encrypted POST request successful",
    receivedData: req.body
  });
});

module.exports = router;
