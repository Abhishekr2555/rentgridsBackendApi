const calculateMatchPercentage = (landlordCriteria, tenantData) => {
  let totalWeight = 0;
  let matchedWeight = 0;
  const weightPerField = 1;

  if (landlordCriteria.tenantTypes?.length) {
    totalWeight += weightPerField;
    const intersection = landlordCriteria.tenantTypes.filter((type) =>
      tenantData.tenantTypes?.includes(type)
    );
    matchedWeight += intersection.length / landlordCriteria.tenantTypes.length;
  }

  if (landlordCriteria.moveInDate) {
    totalWeight += weightPerField;
    const landlordDate = new Date(landlordCriteria.moveInDate);
    const tenantDate = new Date(tenantData.moveInDate);
    if (
      landlordDate.getFullYear() === tenantDate.getFullYear() &&
      landlordDate.getMonth() === tenantDate.getMonth()
    ) {
      matchedWeight += 1;
    }
  }

  if (landlordCriteria.leaseDurationPreference) {
    totalWeight += weightPerField;
    if (
      landlordCriteria.leaseDurationPreference ===
      tenantData.leaseDurationPreference
    ) {
      matchedWeight += 1;
    }
  }

  if (landlordCriteria.numberOfOccupants) {
    totalWeight += weightPerField;
    if (
      Math.abs(
        landlordCriteria.numberOfOccupants - tenantData.numberOfOccupants
      ) <= 1
    ) {
      matchedWeight += 1;
    }
  }

  if (landlordCriteria.agePreference) {
    totalWeight += weightPerField;
    const age = tenantData.age;
    if (
      age >= landlordCriteria.agePreference.min &&
      age <= landlordCriteria.agePreference.max
    ) {
      matchedWeight += 1;
    }
  }

  if (landlordCriteria.genderPreferences?.length) {
    totalWeight += weightPerField;
    if (landlordCriteria.genderPreferences.includes(tenantData.gender))
      matchedWeight += 1;
  }

  if (landlordCriteria.languagePreferences?.length) {
    totalWeight += weightPerField;
    const intersection = landlordCriteria.languagePreferences.filter((lang) =>
      tenantData.languagePreferences?.includes(lang)
    );
    matchedWeight +=
      intersection.length / landlordCriteria.languagePreferences.length;
  }

  if (typeof landlordCriteria.petsAllowed === "boolean") {
    totalWeight += weightPerField;
    if (landlordCriteria.petsAllowed === tenantData.petsAllowed)
      matchedWeight += 1;
  }

  if (typeof landlordCriteria.smokingAllowed === "boolean") {
    totalWeight += weightPerField;
    if (landlordCriteria.smokingAllowed === tenantData.smokingAllowed)
      matchedWeight += 1;
  }

  if (typeof landlordCriteria.coupleFriendly === "boolean") {
    totalWeight += weightPerField;
    if (landlordCriteria.coupleFriendly === tenantData.coupleFriendly)
      matchedWeight += 1;
  }

  return Math.round((matchedWeight / totalWeight) * 100);
};

module.exports = { calculateMatchPercentage };
