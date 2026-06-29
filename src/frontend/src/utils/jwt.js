const CLAIM_NAMES = {
  id: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier",
  name: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name",
  email: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress",
  role: "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
  exp: "exp",
};

function decodeBase64Url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const normalized = padded.padEnd(Math.ceil(padded.length / 4) * 4, "=");
  return decodeURIComponent(
    atob(normalized)
      .split("")
      .map((character) =>
        `%${character.charCodeAt(0).toString(16).padStart(2, "0")}`,
      )
      .join(""),
  );
}

export function parseJwt(token) {
  if (!token) {
    return null;
  }

  try {
    const [, payload] = token.split(".");
    return JSON.parse(decodeBase64Url(payload));
  } catch (error) {
    console.error("JWT parsing failed", error);
    return null;
  }
}

export function getUserFromToken(token) {
  const payload = parseJwt(token);

  if (!payload) {
    return null;
  }

  if (payload[CLAIM_NAMES.exp] && payload[CLAIM_NAMES.exp] * 1000 <= Date.now()) {
    return null;
  }

  const id = Number(payload[CLAIM_NAMES.id]);

  if (!Number.isFinite(id)) {
    return null;
  }

  return {
    id,
    name: payload[CLAIM_NAMES.name] || "Unknown User",
    email: payload[CLAIM_NAMES.email] || "",
    role: payload[CLAIM_NAMES.role] || "User",
    expiresAt: payload[CLAIM_NAMES.exp]
      ? new Date(payload[CLAIM_NAMES.exp] * 1000).toISOString()
      : null,
  };
}
