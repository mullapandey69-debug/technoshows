import type { User } from "@supabase/supabase-js";

/**
 * Single source of truth for the admin account on the client.
 *
 * This only controls what the admin UI shows. The real enforcement is the
 * row-level-security policies in supabase/migrations/20261028000000_homepage_popup.sql,
 * which check the same email in the signed JWT. If this address ever changes,
 * update those policies too.
 */
export const ADMIN_EMAIL = "technoproboizz@gmail.com";

/**
 * True only for the admin address AND a confirmed email. Requiring confirmation
 * stops an unconfirmed sign-up that merely claims the address from seeing the panel.
 */
export function isAdminUser(user: Pick<User, "email" | "email_confirmed_at"> | null | undefined): boolean {
  if (!user?.email || !user.email_confirmed_at) return false;
  return user.email.trim().toLowerCase() === ADMIN_EMAIL;
}
