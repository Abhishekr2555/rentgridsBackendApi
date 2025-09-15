const User = require("../models/User");
const LandlordProfile = require("../models/LandlordProfile");
const VisitRequest = require("../models/VisitRequest");
const PreferredTenant = require("../models/PreferredTenant");
const Property = require("../models/Property");
const Schedule = require("../models/Schedule");
const { uploadToCloudinary } = require("../utils/cloudinary");

// Get Profile
const getProfile = async (req, res) => {
  try {
    const profile = await LandlordProfile.findOne({
      userId: req.user._id,
    }).populate("userId", "fullName emailId phonenumber profilePhoto");

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create Profile
const createProfile = async (req, res) => {
  try {
    const { dob, propertyType } = req.body;

    let profile = await LandlordProfile.findOne({ userId: req.user._id });
    if (profile) {
      return res.status(400).json({
        success: false,
        message: "Profile already exists",
      });
    }

    profile = await LandlordProfile.create({
      userId: req.user._id,
      dob,
      propertyType,
    });

    res.status(201).json({
      success: true,
      message: "Profile created successfully",
      data: profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Profile
const updateProfile = async (req, res) => {
  try {
    const { fullName, dob, propertyType } = req.body;

    // Update user details if provided
    if (fullName) {
      await User.findByIdAndUpdate(req.user._id, { fullName });
    }

    const profile = await LandlordProfile.findOneAndUpdate(
      { userId: req.user._id },
      { dob, propertyType, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Upload Profile Photo
const uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No photo uploaded",
      });
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      "profile_photos",
      "image"
    );

    await User.findByIdAndUpdate(req.user._id, {
      profilePhoto: result.secure_url,
    });

    res.json({
      success: true,
      message: "Profile photo uploaded successfully",
      photoUrl: result.secure_url,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Visit Requests
const getVisitRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { landlord: req.user._id };
    if (status) {
      query.status = status;
    }

    const visitRequests = await VisitRequest.find(query)
      .populate("tenant", "fullName emailId phonenumber")
      .populate("property", "title location images")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await VisitRequest.countDocuments(query);

    res.json({
      success: true,
      data: {
        visitRequests,
        pagination: {
          current: parseInt(page),
          total: Math.ceil(total / limit),
          hasNext: page * limit < total,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Visit Request
const updateVisitRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action, date, time, note } = req.body;

    const visitRequest = await VisitRequest.findById(requestId);
    if (!visitRequest) {
      return res.status(404).json({
        success: false,
        message: "Visit request not found",
      });
    }

    if (visitRequest.landlord.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
    }

    let updateData = { updatedAt: new Date() };

    switch (action) {
      case "accept":
        updateData.status = "accepted";
        break;
      case "reject":
        updateData.status = "rejected";
        break;
      case "complete":
        updateData.status = "completed";
        break;
      case "schedule":
        updateData.status = "scheduled";
        updateData.scheduledDate = new Date(date);
        updateData.notes = note;
        updateData.slots = [
          ...(updateData.slots ?? []),
          { scheduledTime: time },
        ];

        await Schedule.create({
          tenant: visitRequest.tenant,
          landlord: visitRequest.landlord,
          property: visitRequest.property,
          date,
          time,
          status: "scheduled",
          notes: note,
        });
        break;
      default:
        return res.status(400).json({
          success: false,
          message: "Invalid action",
        });
    }

    const updatedRequest = await VisitRequest.findByIdAndUpdate(
      requestId,
      updateData,
      { new: true }
    );

    res.json({
      success: true,
      message: `Visit request ${action}ed successfully`,
      data: updatedRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const RescheduleVisitRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { scheduledDate, time, slots } = req.body;
    const landlordId = req.user._id;

    if (!scheduledDate || (!time && !slots)) {
      return res.status(400).json({
        success: false,
        message: "scheduledDate and time of slots are required",
      });
    }

    const visit = await VisitRequest.findById(requestId).populate(
      "property",
      "landlord"
    );

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit request not found",
      });
    }

    if (visit?.landlord?.toString() !== landlordId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to reschedule this visit",
      });
    }

    const startOfDay = new Date(scheduledDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(scheduledDate);
    endOfDay.setHours(23, 59, 59, 999);

    const newSlots = slots?.length ? slots : [{ scheduledTime: time }];
    const scheduledTimes = newSlots.map((s) => s.scheduledTime.trim());

    const existingDate = new Date(visit.scheduledDate);
    existingDate.setHours(0, 0, 0, 0);

    const sameDate = existingDate.getTime() === startOfDay.getTime();
    const sameSlots =
      visit.slots.length === newSlots.length &&
      visit.slots.every((slot) =>
        scheduledTimes.includes(slot.scheduledTime.trim())
      );

    if (sameDate && sameSlots) {
      return res.status(400).json({
        success: false,
        message:
          "Same Date Same slot again can not Reschedule. Please choose a different time.",
      });
    }

    visit.scheduledDate = startOfDay;
    visit.slots = newSlots;
    visit.status = "scheduled";
    visit.updatedAt = new Date();

    await visit.save();

    return res.status(200).json({
      success: true,
      message: "Visit rescheduled successfully",
      data: visit,
    });
  } catch (error) {
    console.error("Error rescheduling visit:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to reschedule visit",
      error: error.message,
    });
  }
};

const acceptRescheduleRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const landlordId = req.user._id;

    const visit = await VisitRequest.findById(requestId);
    if (!visit) {
      return res
        .status(404)
        .json({ success: false, message: "Visit request not found" });
    }

    if (visit?.landlord.toString() !== landlordId.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });
    }

    if (visit.status === "rejected") {
      return res.status(400).json({
        success: false,
        message:
          "This visit request has already been rejected and cannot be updated again.",
      });
    }

    visit.status = "scheduled";
    visit.updatedAt = new Date();

    await visit.save();

    res.status(200).json({
      success: true,
      message: "Reschedule accepted successfully",
      data: visit,
    });
  } catch (error) {
    console.error("Error accepting reschedule:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const rejectRescheduleRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const landlordId = req.user._id;

    const visit = await VisitRequest.findById(requestId);
    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit request not found",
      });
    }

    if (visit?.landlord.toString() !== landlordId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to reject this reschedule",
      });
    }

    visit.status = "rejected";
    visit.updatedAt = new Date();

    if (visit.status === "rejected") {
      return res.status(400).json({
        success: false,
        message:
          "This visit has been rejected and cannot be rescheduled again.",
      });
    }

    await visit.save();

    res.status(200).json({
      success: true,
      message: "Reschedule rejected successfully",
      data: visit,
    });
  } catch (error) {
    console.error("Error rejecting reschedule:", error);
    res.status(500).json({
      success: false,
      message: "Failed to reject rescheduled visit",
      error: error.message,
    });
  }
};

const createPreferredTenant = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const {
      tenantTypes,
      moveInDate,
      leaseDurationPreference,
      numberOfOccupants,
      agePreference,
      genderPreferences,
      languagePreferences,
      petsAllowed,
      smokingAllowed,
      coupleFriendly,
    } = req.body;

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to set preferences for this property",
      });
    }

    const existingCriteria = await PreferredTenant.findOne({
      landlord: req.user._id,
      property: propertyId,
    });

    if (existingCriteria) {
      return res.status(400).json({
        success: false,
        message: "Preferred tenant criteria already exists for this property",
      });
    }

    const preferredTenant = await PreferredTenant.create({
      landlord: req.user._id,
      property: propertyId,
      tenantTypes,
      moveInDate,
      leaseDurationPreference,
      numberOfOccupants,
      agePreference,
      genderPreferences,
      languagePreferences,
      petsAllowed,
      smokingAllowed,
      coupleFriendly,
    });

    res.status(201).json({
      success: true,
      message: "Preferred tenant created successfully",
      data: preferredTenant,
    });
  } catch (error) {
    console.error("Error creating preferred tenant:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

const getPreferredTenantsByPropertyID = async (req, res) => {
  try {
    const { propertyId } = req.params;

    const preferredTenant = await PreferredTenant.findOne({
      property: propertyId,
    }).sort({ updatedAt: -1 });

    if (!preferredTenant) {
      return res.status(404).json({
        success: false,
        message: "No preferred tenant criteria found for this property",
      });
    }

    res.status(200).json({
      success: true,
      data: preferredTenant,
    });
  } catch (error) {
    console.error("Error fetching preferred tenant:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

const updatePreferredTenant = async (req, res) => {
  try {
    const { preferredTenantId, propertyId } = req.params;

    const allowedUpdates = [
      "tenantTypes",
      "moveInDate",
      "leaseDurationPreference",
      "numberOfOccupants",
      "agePreference",
      "genderPreferences",
      "languagePreferences",
      "petsAllowed",
      "smokingAllowed",
      "coupleFriendly",
    ];

    const updates = Object.fromEntries(
      allowedUpdates
        .filter((field) => req.body[field] !== undefined)
        .map((field) => [field, req.body[field]])
    );

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    updates.updatedAt = new Date();

    const updatedPreferredTenant = await PreferredTenant.findOneAndUpdate(
      { _id: preferredTenantId, landlord: req.user._id, property: propertyId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedPreferredTenant) {
      return res.status(404).json({
        success: false,
        message: "Preferred tenant not found for this property or unauthorized",
      });
    }

    res.status(200).json({
      success: true,
      message: "Preferred tenant updated successfully",
      data: updatedPreferredTenant,
    });
  } catch (error) {
    console.error("PATCH PreferredTenant Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const deletePreferredTenant = async (req, res) => {
  try {
    const { propertyId } = req.params;

    const deleted = await PreferredTenant.findOneAndDelete({
      property: propertyId,
      landlord: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Preferred tenant not found or unauthorized",
      });
    }

    res.status(200).json({
      success: true,
      message: "Preferred tenant criteria deleted successfully",
      data: deleted,
    });
  } catch (error) {
    console.error("Error deleting preferred tenant:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting preferred tenant",
    });
  }
};

module.exports = {
  getProfile,
  createProfile,
  updateProfile,
  uploadProfilePhoto,
  getVisitRequests,
  updateVisitRequest,
  RescheduleVisitRequest,
  createPreferredTenant,
  getPreferredTenantsByPropertyID,
  updatePreferredTenant,
  deletePreferredTenant,
  acceptRescheduleRequest,
  rejectRescheduleRequest,
};
