import bcrypt from "bcryptjs";
import { normalizeIndianMobile } from "@/lib/msg91";

export function publicCustomer(row) {
  if (!row) return null;
  return {
    id: row.id || null,
    phone: row.phone || "",
    name: row.name || "",
    address: row.address || "",
    pincode: row.pincode || ""
  };
}

export function validatePassword(password) {
  const value = String(password || "");
  if (value.length < 6) return "Password must be at least 6 characters.";
  if (value.length > 72) return "Password is too long.";
  return "";
}

export function validatePincode(pincode) {
  const pin = String(pincode || "").replace(/\D/g, "");
  if (!/^\d{6}$/.test(pin)) return "Enter a valid 6-digit PIN code.";
  return "";
}

export function normalizeSignupFields(body) {
  const phone = normalizeIndianMobile(body.phone);
  const name = String(body.name || "").trim();
  const address = String(body.address || "").trim();
  const pincode = String(body.pincode || "").replace(/\D/g, "").slice(0, 6);
  const password = String(body.password || "");
  return { phone, name, address, pincode, password };
}

export async function hashCustomerPassword(password) {
  return bcrypt.hash(String(password), 10);
}

export async function verifyCustomerPassword(password, passwordHash) {
  if (!passwordHash) return false;
  return bcrypt.compare(String(password || ""), String(passwordHash));
}
