const User = require("../models/User");
const TenantProfile = require("../models/TenantProfile");
const Application = require("../models/Application");
const SavedProperty = require("../models/SavedProperty");
const Property = require("../models/Property");
const UniversalTenantApplication = require("../models/UniversalTenantApplication");
const VisitRequest = require("../models/VisitRequest");
const Schedule = require("../models/Schedule");
const PreferredTenant = require("../models/PreferredTenant");
const { calculateMatchPercentage } = require("../utils/matchCalculator");
const { uploadToCloudinary } = require("../utils/cloudinary");

// Get Profile
const getProfile = async (req, res) => {
  try {
    const profile = await TenantProfile.findOne({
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
    const { fullName, address, dob } = req.body;

    let profile = await TenantProfile.findOne({ userId: req.user._id });
    if (profile) {
      return res.status(400).json({
        success: false,
        message: "Profile already exists",
      });
    }

    // Update user details if provided
    if (fullName) {
      await User.findByIdAndUpdate(req.user._id, { fullName });
    }

    profile = await TenantProfile.create({
      userId: req.user._id,
      address,
      dob,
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
// const updateProfile = async (req, res) => {
//   try {
//     const { fullName, address, dob } = req.body;

//     // Update user details if provided
//     if (fullName) {
//       await User.findByIdAndUpdate(req.user._id, { fullName });
//     }

//     const profile = await TenantProfile.findOneAndUpdate(
//       { userId: req.user._id },
//       { address, dob, updatedAt: new Date() },
//       { new: true, runValidators: true }
//     );

//     if (!profile) {
//       return res.status(404).json({
//         success: false,
//         message: "Profile not found",
//       });
//     }

//     res.json({
//       success: true,
//       message: "Profile updated successfully",
//       data: profile,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

const updateProfile = async (req, res) => {
  try {
    const {
      fullName,
      address,
      dob,
      personalDetails,
      workStatus,
      propertyPreferences,
      preferences,
      rentalHistory,
      documents,
      videoIntroUrl,
      isProfileComplete,
    } = req.body;

    // Update user details if provided
    if (fullName) {
      await User.findByIdAndUpdate(req.user._id, { fullName });
    }

    // Build update object dynamically
    const updateData = {
      updatedAt: new Date(),
    };
    if (address) updateData.address = address;
    if (dob) updateData.dob = dob;
    if (personalDetails) updateData.personalDetails = personalDetails;
    if (workStatus) updateData.workStatus = workStatus;
    if (propertyPreferences)
      updateData.propertyPreferences = propertyPreferences;
    if (preferences) updateData.preferences = preferences;
    if (rentalHistory) updateData.rentalHistory = rentalHistory;
    if (documents) updateData.documents = documents;
    if (videoIntroUrl) updateData.videoIntroUrl = videoIntroUrl;
    if (isProfileComplete !== undefined)
      updateData.isProfileComplete = isProfileComplete;

    const profile = await TenantProfile.findOneAndUpdate(
      { userId: req.user._id },
      updateData,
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

// Update Personal Details
const updatePersonalDetails = async (req, res) => {
  try {
    const { personalDetails } = req.body;

    const profile = await TenantProfile.findOneAndUpdate(
      { userId: req.user._id },
      { personalDetails, updatedAt: new Date() },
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
      message: "Personal details updated successfully",
      data: profile.personalDetails,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Property Preferences
const updatePropertyPreferences = async (req, res) => {
  try {
    const { propertyPreferences } = req.body;

    const profile = await TenantProfile.findOneAndUpdate(
      { userId: req.user._id },
      { propertyPreferences, updatedAt: new Date() },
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
      message: "Property preferences updated successfully",
      data: profile.propertyPreferences,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Lifestyle Preferences
const updatePreferences = async (req, res) => {
  try {
    const { preferences } = req.body;

    const profile = await TenantProfile.findOneAndUpdate(
      { userId: req.user._id },
      { preferences, updatedAt: new Date() },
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
      message: "Lifestyle preferences updated successfully",
      data: profile.preferences,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Rental History
const updateRentalHistory = async (req, res) => {
  try {
    const { rentalHistory } = req.body;

    const profile = await TenantProfile.findOneAndUpdate(
      { userId: req.user._id },
      { rentalHistory, updatedAt: new Date() },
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
      message: "Rental history updated successfully",
      data: profile.rentalHistory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Upload Document
const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No document uploaded",
      });
    }

    const { docName } = req.body;

    const result = await uploadToCloudinary(
      req.file.buffer,
      "tenant_documents",
      "raw"
    );

    const profile = await TenantProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    profile.documents.push({
      docName,
      docUrl: result.secure_url,
    });

    await profile.save();

    res.json({
      success: true,
      message: "Document uploaded successfully",
      document: {
        docName,
        docUrl: result.secure_url,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Upload Video Intro
const uploadVideoIntro = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No video uploaded",
      });
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      "video_intros",
      "video"
    );

    await TenantProfile.findOneAndUpdate(
      { userId: req.user._id },
      { videoIntroUrl: result.secure_url, updatedAt: new Date() }
    );

    res.json({
      success: true,
      message: "Video intro uploaded successfully",
      videoUrl: result.secure_url,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Dashboard Summary
const getDashboard = async (req, res) => {
  try {
    const tenantId = req.user._id;

    if (!tenantId) {
      return res
        .status(400)
        .json({ success: false, message: "tenantId is required" });
    }
    const [
      pendingRequestsCount,
      requestedVisitsCount,
      scheduledVisitsCount,
      savedPropertiesCount,
    ] = await Promise.all([
      VisitRequest.countDocuments({ tenant: tenantId, status: "pending" }),

      VisitRequest.countDocuments({ tenant: tenantId }),

      VisitRequest.countDocuments({ tenant: tenantId, status: "scheduled" }),

      SavedProperty.countDocuments({ tenant: tenantId }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        pendingRequests: pendingRequestsCount,
        totalVisitRequests: requestedVisitsCount,
        scheduledVisits: scheduledVisitsCount,
        savedProperties: savedPropertiesCount,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch tenant stats",
      error: error.message,
    });
  }
};

const createscheduleVisitRequest = async (req, res) => {
  try {
    const tenantId = req.user._id;
    const { property, scheduledDate, slots, status, notes } = req.body;
    const propertyDoc = await Property.findById(property);
    console.log("propertyDoc", propertyDoc);

    if (!propertyDoc) {
      return res
        .status(404)
        .json({ success: false, message: "Property not found" });
    }

    const landlordId = propertyDoc?.owner;
    console.log("landlordId", landlordId);

    if (!tenantId || !property || !scheduledDate || !slots.length === 0) {
      return res.status(400).json({
        success: false,
        message: "property,scheduledDate, and scheduledTime are required",
      });
    }

    const existingSlot = await VisitRequest.findOne({
      tenant: tenantId,
      property,
      scheduledDate,
      slots: {
        $elemMatch: {
          scheduledTime: { $in: slots.map((s) => s.scheduledTime) },
        },
      },
      status: { $in: ["pending", "scheduled"] },
    });

    if (existingSlot) {
      return res.status(409).json({
        success: false,
        message: "You already have a visit request for this exact time slot.",
      });
    }

    const visitRequest = await VisitRequest.create({
      tenant: tenantId,
      landlord: landlordId,
      property,
      scheduledDate,
      slots,
      notes,
      status: status,
    });

    return res.status(201).json({
      success: true,
      message: "Visit request scheduled successfully",
      data: visitRequest,
    });
  } catch (error) {
    console.error("Error scheduling visit request:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to schedule visit request",
      error: error.message,
    });
  }
};

const getVisitRequestStatus = async (req, res) => {
  try {
    const tenantId = req.user._id;
    const { status } = req.query;

    const filter = { tenant: tenantId };
    if (status) {
      filter.status = status;
    }

    const visitRequests = await VisitRequest.find(filter)
      .populate("landlord", "name email")
      .populate("property", "title location");

    res.status(200).json({
      success: true,
      data: visitRequests,
    });
  } catch (error) {
    console.error("Error fetching tenant visit requests:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch visit requests",
      error: error.message,
    });
  }
};

const RescheduleRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { scheduledDate, time, slots } = req.body;
    const tenantId = req.user._id;

    if (!scheduledDate || (!time && !slots)) {
      return res.status(400).json({
        success: false,
        message: "scheduledDate and time of slots are required",
      });
    }

    const visit = await VisitRequest.findById(requestId).populate(
      "property",
      "tenant"
    );

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit request not found",
      });
    }

    if (visit?.tenant?.toString() !== tenantId.toString()) {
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
    visit.status = "pending";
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
    const tenantId = req.user._id;

    const visit = await VisitRequest.findById(requestId);
    if (!visit) {
      return res
        .status(404)
        .json({ success: false, message: "Visit request not found" });
    }

    if (visit.tenant.toString() !== tenantId.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });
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
    const tenantId = req.user._id;

    const visit = await VisitRequest.findById(requestId);
    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit request not found",
      });
    }

    if (visit.tenant.toString() !== tenantId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to reject this reschedule",
      });
    }

    visit.status = "rejected";
    visit.updatedAt = new Date();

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

const getApplications = async (req, res) => {
  try {
    const { applicationId } = req.params; // UniversalTenantApplication._id

    const application = await UniversalTenantApplication.findById(
      applicationId
    ).populate("applicationId");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: application,
      tenantProfile: application.applicationId,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};
const createApplication = async (req, res) => {
  try {
    const userId = req.user._id;
    const { personalDetails, workStatus } = req.body;

    let tenantProfile = await TenantProfile.findOne({ userId });
    if (!tenantProfile) {
      return res.status(404).json({
        success: false,
        message: "TenantProfile not found. Please create profile first.",
      });
    }

    let application;

    if (tenantProfile.applicationId) {
      application = await UniversalTenantApplication.findById(
        tenantProfile.applicationId
      );
    }

    if (!application) {
      application = new UniversalTenantApplication({
        applicationId: tenantProfile._id,
      });
      await application.save();

      tenantProfile.applicationId = application._id;
      await tenantProfile.save();
    }

    application.personalDetails = personalDetails;
    application.workStatus = workStatus;

    await application.save();

    res.status(201).json({
      success: true,
      message: "Step 1 saved",
      data: application,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const updateApplicationStep2 = async (req, res) => {
  try {
    const userId = req.user._id;
    const { propertyPreferences, rentalHistory, preferences, documents } =
      req.body;

    const tenantProfile = await TenantProfile.findOne({ userId }).populate(
      "applicationId"
    );
    if (!tenantProfile)
      return res.status(404).json({
        success: false,
        message: "TenantProfile not found.",
      });

    const application = tenantProfile.applicationId;
    if (!application)
      return res.status(404).json({
        success: false,
        message: "Application not found. Please complete step 1 first.",
      });

    if (propertyPreferences)
      application.propertyPreferences = propertyPreferences;
    if (rentalHistory) application.rentalHistory = rentalHistory;
    if (preferences) application.preferences = preferences;
    if (documents) application.documents = documents;

    await application.save();

    res.status(200).json({
      success: true,
      message: "Step 2 saved",
      data: application,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const updateApplicationStep3 = async (req, res) => {
  try {
    const userId = req.user._id;
    const { videoIntroUrl } = req.body;

    // Fetch tenant profile and populate application
    const tenantProfile = await TenantProfile.findOne({ userId }).populate(
      "applicationId"
    );

    if (!tenantProfile) {
      return res
        .status(404)
        .json({ success: false, message: "TenantProfile not found." });
    }

    const application = tenantProfile.applicationId;
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found. Please complete step 1 first.",
      });
    }

    application.videoIntroUrl = videoIntroUrl;
    application.isCompleted = true;

    await application.save();

    res.status(200).json({
      success: true,
      message: "Step 3 saved & application completed",
      data: application,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const getApplicationStatus = async (req, res) => {
  try {
    const { propertyId } = req.params;

    const application = await Application.findOne({
      tenant: req.user._id,
      property: propertyId,
    }).populate("property", "title");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.json({
      success: true,
      data: application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Reapply Application
const reapplyApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (application.tenant.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
    }

    application.status = "pending";
    application.appliedAt = new Date();
    await application.save();

    res.json({
      success: true,
      message: "Application resubmitted successfully",
      data: application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Saved Properties
const getSavedProperties = async (req, res) => {
  try {
    const savedProperties = await SavedProperty.find({ tenant: req.user._id })
      .populate("property")
      .sort({ savedAt: -1 });

    res.json({
      success: true,
      data: savedProperties,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Save Property
const saveProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    // Check if already saved
    const existingSaved = await SavedProperty.findOne({
      tenant: req.user._id,
      property: propertyId,
    });

    if (existingSaved) {
      return res.status(400).json({
        success: false,
        message: "Property already saved",
      });
    }

    const savedProperty = await SavedProperty.create({
      tenant: req.user._id,
      property: propertyId,
    });

    res.status(201).json({
      success: true,
      message: "Property saved successfully",
      data: savedProperty,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Unsave Property
const unsaveProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;

    const result = await SavedProperty.findOneAndDelete({
      tenant: req.user._id,
      property: propertyId,
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Saved property not found",
      });
    }

    res.json({
      success: true,
      message: "Property unsaved successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getProfile,
  createProfile,
  updateProfile,
  uploadProfilePhoto,
  updatePersonalDetails,
  updatePropertyPreferences,
  updatePreferences,
  updateRentalHistory,
  uploadDocument,
  uploadVideoIntro,
  getDashboard,
  getApplications,
  createApplication,
  updateApplicationStep2,
  updateApplicationStep3,
  getApplicationStatus,
  reapplyApplication,
  getSavedProperties,
  saveProperty,
  unsaveProperty,
  createscheduleVisitRequest,
  getVisitRequestStatus,
  acceptRescheduleRequest,
  rejectRescheduleRequest,
  RescheduleRequest,
};
