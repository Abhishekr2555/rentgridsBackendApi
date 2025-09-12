  const mongoose = require("mongoose");

  const preferredTenantSchema = new mongoose.Schema({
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
    tenantTypes: [
      {
        type: String,
        enum: [
          "Family",
          "Bachelor Male",
          "Bachelor Female",
          "Working Professionals",
          "Students",
        ],
      },
    ],
    moveInDate: {
      type: Date,
      required: true,
    },
    leaseDurationPreference: {
      type: String,
      enum: ["6 Months", "1 Year", "2 Years", "Flexible"],
      required: true,
    },
    numberOfOccupants: {
      type: Number,
      min: 1,
      required: true,
    },

    agePreference: {
      type: Number,
      required: true,
    },
    genderPreferences: {
      type: String,
      enum: ["Male", "Female", "Any"],
      required: true,
    },

    languagePreferences: [
      {
        type: String,
      },
    ],

    petsAllowed: {
      type: Boolean,
      default: true,
    },

    smokingAllowed: {
      type: Boolean,
      default: false,
    },

    coupleFriendly: {
      type: Boolean,
      default: false,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  });

  preferredTenantSchema.index({ landlord: 1, property: 1 });

  module.exports = mongoose.model("PreferredTenant", preferredTenantSchema);
