export const ROLES = ["user", "partner", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const PARTNER_CATEGORIES = [
  "hotel", "restaurant", "cafe", "resort", "mall", "parking", "charging_operator", "petrol_pump", "office", "hospital", "individual", "other",
] as const;
export const PARTNER_STATUSES = ["draft", "submitted", "under_review", "approved", "rejected", "suspended"] as const;
export const LOCATION_STATUSES = ["pending", "approved", "rejected", "inactive"] as const;
export const AMENITIES = ["food", "restroom", "wifi", "parking", "shopping", "lounge"] as const;
export const CONNECTORS = ["CCS2", "CHAdeMO", "Type 2", "GB/T", "Bharat AC-001", "Bharat DC-001", "15A socket (LEV)"] as const;
export const VEHICLE_TYPES = ["2-wheeler", "3-wheeler", "4-wheeler"] as const;
export const CHARGER_STATUSES = ["available", "offline", "maintenance"] as const;
export const BOOKING_STATUSES = ["pending", "confirmed", "checked_in", "completed", "cancelled", "rejected", "no_show", "expired"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export const SLOT_MINUTES = 30;

export const SESSION_COOKIE = "evc_session";
export const homeFor = (role: Role) => `/${role}/dashboard`;
