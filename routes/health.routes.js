const express = require("express");
const router = express.Router();

const {
  createHealthRecord,
  getUserHealthRecords,
  getLatestHealthRecord,
  updateHealthRecord,
  deleteHealthRecord,
} = require("../controllers/health.controller");

router.post("/", createHealthRecord);
router.get("/user/:userId", getUserHealthRecords);
router.get("/latest/:userId", getLatestHealthRecord);
router.put("/:id", updateHealthRecord);
router.delete("/:id", deleteHealthRecord);

module.exports = router;
