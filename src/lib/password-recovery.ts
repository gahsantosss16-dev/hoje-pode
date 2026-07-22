const PASSWORD_RECOVERY_KEY = "hoje-pode:password-recovery";

export function isPasswordRecoveryCallbackUrl(): boolean {
  if (typeof window === "undefined") return false;

  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));

  return (
    searchParams.get("type") === "recovery" ||
    hashParams.get("type") === "recovery" ||
    (window.location.pathname === "/reset-password" && searchParams.has("code"))
  );
}

export function markPasswordRecovery(): void {
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(PASSWORD_RECOVERY_KEY, "active");
  }
}

export function clearPasswordRecovery(): void {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(PASSWORD_RECOVERY_KEY);
  }
}

export function isPasswordRecoveryActive(): boolean {
  return (
    typeof window !== "undefined" &&
    window.sessionStorage.getItem(PASSWORD_RECOVERY_KEY) === "active"
  );
}
