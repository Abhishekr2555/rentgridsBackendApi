const express = require("express");
const {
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
  RescheduleRequest
} = require("../controllers/tenantController");
const { auth, requireRole } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

// Apply auth middleware to all tenant routes
router.use(auth);
router.use(requireRole(["tenant"]));

// Profile Routes
router.get("/profile", getProfile);
router.post("/profile", createProfile);
router.put("/profile", updateProfile);
router.post("/profile/photo", upload.single("photo"), uploadProfilePhoto);

// Profile Sections
router.patch("/personal-details", updatePersonalDetails);
router.put("/property-preferences", updatePropertyPreferences);
router.put("/preferences", updatePreferences);
router.put("/rental-history", updateRentalHistory);

// Documents & Media
router.post("/documents", upload.single("file"), uploadDocument);
router.post("/video-intro", upload.single("video"), uploadVideoIntro);

// Dashboard & Applications
// router.get('/dashboard/summary', getDashboardSummary);
router.get("/applications/:applicationId", getApplications);
router.post("/applications/step1", createApplication);
router.patch("/applications/step2", updateApplicationStep2);
router.patch("/applications/step3", updateApplicationStep3);
// router.get('/applications/:propertyId/status', getApplicationStatus);
// router.post('/applications/:applicationId/reapply', reapplyApplication);

// Saved Properties
router.get("/saved-properties", getSavedProperties);
router.post("/saved-properties/:propertyId", saveProperty);
router.delete("/saved-properties/:propertyId", unsaveProperty);

// Total Counter State
router.get("/dashboard", getDashboard);

//Schedule Visit Request
router.post("/visit-requests", createscheduleVisitRequest);

//Visit Request Status
router.get("/visit-requests", getVisitRequestStatus);

// Reschedule Visit Request
router.patch("/visit-requests/:requestId/reschedule", RescheduleRequest);

// Accetpt and Reject Reschedule Request From Landlord
router.patch("/visit-requests/:requestId/accept-reschedule", acceptRescheduleRequest);
router.patch("/visit-requests/:requestId/reject-reschedule", rejectRescheduleRequest);
module.exports = router;
