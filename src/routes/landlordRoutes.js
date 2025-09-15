const express = require("express");
const {
  getProfile,
  createProfile,
  updateProfile,
  uploadProfilePhoto,
  getVisitRequests,
  updateVisitRequest,
  createPreferredTenant,
  getPreferredTenantsByPropertyID,
  updatePreferredTenant,
  deletePreferredTenant,
  RescheduleVisitRequest,
  acceptRescheduleRequest,
  rejectRescheduleRequest
} = require("../controllers/landlordController");
const { auth, requireRole } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

// Apply auth middleware to all landlord routes
router.use(auth);
router.use(requireRole(["landlord"]));

// Profile Routes
router.get("/profile", getProfile);
router.post("/profile", createProfile);
router.put("/profile", updateProfile);
router.post("/profile/photo", upload.single("photo"), uploadProfilePhoto);

// Visit Requests
router.get("/visit-requests", getVisitRequests);
router.patch("/visit-requests/:requestId", updateVisitRequest);

// Reschedule Visit Request
router.patch('/visit-requests/:requestId/reschedule', RescheduleVisitRequest);

// Preferred Tenants
router.post("/property/:propertyId/preferred-tenants", createPreferredTenant);
router.get("/property/:propertyId/preferred-tenants", getPreferredTenantsByPropertyID);
router.patch(
  "/property/:propertyId/preferred-tenants/:preferredTenantId",
  updatePreferredTenant
);
router.delete("/property/:propertyId/preferred-tenants", deletePreferredTenant);

// Acceept or Reject Reschedule Request From Tenant
router.patch("/visit-requests/:requestId/accept-reschedule", acceptRescheduleRequest);
router.patch("/visit-requests/:requestId/reject-reschedule", rejectRescheduleRequest);

module.exports = router;
