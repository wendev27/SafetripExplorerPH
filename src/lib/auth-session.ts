export type AppRole = "user" | "admin" | "superadmin";

export interface SessionToken {
  id?: string;
  role?: string;
  userRole?: AppRole;
}

/**
 * Refresh authorization claims from an authoritative user lookup.
 * A missing user loses all role claims.
 */
export async function refreshTokenRole(
  token: SessionToken,
  findRole: (userId: string) => Promise<AppRole | null>,
) {
  if (!token.id) {
    delete token.role;
    delete token.userRole;
    return token;
  }

  const currentRole = await findRole(token.id);

  if (!currentRole) {
    delete token.role;
    delete token.userRole;
    return token;
  }

  token.role = currentRole;
  token.userRole = currentRole;
  return token;
}
