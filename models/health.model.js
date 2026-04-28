const mongoose = require("mongoose");

const HealthRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    heartRate: {
      type: Number,
      min: 30,
      max: 220,
    },

    temperature: {
      type: Number,
      min: 90,
      max: 110,
    },

    bloodPressure: {
      systolic: {
        type: Number,
        min: 70,
        max: 200,
      },
      diastolic: {
        type: Number,
        min: 40,
        max: 130,
      },
    },

    oxygenLevel: {
      type: Number,
      min: 50,
      max: 100,
    },

    status: {
      type: String,
      enum: ["Normal", "Warning", "Critical"],
      default: "Normal",
    },

    deviceId: {
      type: String, 
    },

    notes: {
      type: String, 
    },

    recordedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true, 
  },
);

HealthRecordSchema.index({ userId: 1, recordedAt: -1 });

module.exports = mongoose.model("HealthRecord", HealthRecordSchema);
