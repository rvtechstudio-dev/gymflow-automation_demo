// Determine membership status based on remaining days until expiry
export function calculateStatus(daysLeft) {
  if (daysLeft < 0) return "Overdue";
  if (daysLeft <= 5) return "Expiring";
  return "Active";
}

// Format numeric values as Indian Rupees (INR)
export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

// Add a specified number of days to a YYYY-MM-DD date string
export function addDaysToDate(dateStr, daysToAdd) {
  const base = new Date(dateStr);
  if (Number.isNaN(base.getTime())) return dateStr;
  base.setDate(base.getDate() + Number(daysToAdd));
  return base.toISOString().slice(0, 10);
}

// Validate standard email format
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(String(email || "").trim());
}

// Validate 10-digit Indian mobile number and block obvious dummy/repeated patterns
export function isValidPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  let tenDigit = "";

  if (digits.length === 10) {
    tenDigit = digits;
  } else if (digits.length === 12 && digits.startsWith("91")) {
    tenDigit = digits.slice(2);
  } else {
    return false;
  }

  // Must start with 6, 7, 8, or 9
  if (!/^[6-9]\d{9}$/.test(tenDigit)) return false;

  // Reject all identical digits (e.g., 9999999999) or repeating 2-digit patterns (e.g., 9898989898)
  if (/^(\d)\1{9}$/.test(tenDigit)) return false;
  if (/^(\d{2})\1{4}$/.test(tenDigit)) return false;

  return true;
}

// Format Indian phone number cleanly as +91 XXXXX XXXXX
export function formatIndianPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  const tenDigit = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  if (tenDigit.length !== 10) return String(phone || "").trim();
  return `+91 ${tenDigit.slice(0, 5)} ${tenDigit.slice(5)}`;
}