const mongoose = require("mongoose");

const visitRequestSchema = new mongoose.Schema({
  tenant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  landlord: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Property",
    required: true,
  },
  status: {
    type: String,
    enum: [
      "pending",
      "accepted",
      "rejected",
      "scheduled",
      "completed",
    ],
    default: "pending",
  },
  scheduledDate: {
    type: Date,
    required: true,
  },
  slots: [
    {
      scheduledTime: {
        type: String,
        required: true,
        match: /^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/i,
      },
    },
  ],
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

visitRequestSchema.index({ landlord: 1, status: 1 });
visitRequestSchema.index({ tenant: 1, status: 1 });
visitRequestSchema.index(
  { tenant: 1, property: 1, scheduledDate: 1, scheduledTime: 1 },
  { unique: true }
);

module.exports = mongoose.model("VisitRequest", visitRequestSchema);
