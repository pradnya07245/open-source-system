const HealthRecord = require("../models/health.model");

const createHealthRecord = async (req, res) => {
  try {
    const record = await HealthRecord.create(req.body);

    await redisClient.set(
      `health:${record.userId}:latest`,
      JSON.stringify(record),
      { EX: 300 },
    );

    return res.status(201).json({
      success: true,
      message: "Health record created",
      data: record,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getUserHealthRecords = async (req, res) => {
  try {
    const { userId } = req.params;

    const records = await HealthRecord.find({ userId }).sort({
      recordedAt: -1,
    });

    return res.status(200).json({
      success: true,
      data: records,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getLatestHealthRecord = async (req, res) => {
  try {
    const { userId } = req.params;

    const cachedData = await redisClient.get(`health:${userId}:latest`);

    if (cachedData) {
      return res.status(200).json({
        success: true,
        source: "cache",
        data: JSON.parse(cachedData),
      });
    }

    const record = await HealthRecord.findOne({ userId }).sort({
      recordedAt: -1,
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "No health record found",
      });
    }

    await redisClient.set(`health:${userId}:latest`, JSON.stringify(record), {
      EX: 300,
    });

    return res.status(200).json({
      success: true,
      source: "db",
      data: record,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateHealthRecord = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedRecord = await HealthRecord.findByIdAndUpdate(id, req.body, {
      new: true,
    });

    if (!updatedRecord) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    await redisClient.set(
      `health:${updatedRecord.userId}:latest`,
      JSON.stringify(updatedRecord),
      { EX: 300 },
    );

    return res.status(200).json({
      success: true,
      message: "Health record updated",
      data: updatedRecord,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteHealthRecord = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await HealthRecord.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    await redisClient.del(`health:${deleted.userId}:latest`);

    return res.status(200).json({
      success: true,
      message: "Health record deleted",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createHealthRecord,
  getUserHealthRecords,
  getLatestHealthRecord,
  updateHealthRecord,
  deleteHealthRecord,
};
