/**
 * Who may create accounts. Set ADMIN_EMAIL (comma-separated) in the environment to change it;
 * without it the owner's address is the only admin. Everyone else can only sign in.
 */
export const ADMIN_EMAILS = (process.env.ADMIN_EMAIL ?? "kvish318@gmail.com")
  .split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

export const isAdminEmail = (email: string | null | undefined) => !!email && ADMIN_EMAILS.includes(email.trim().toLowerCase());
