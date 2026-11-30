export const ADMIN_PHONE = "09355191018";

export function isAdminPhone(phone: string) {
  return phone.replace(/\D/g, "") === ADMIN_PHONE;
}
