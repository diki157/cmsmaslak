import { defineMiddleware } from "astro:middleware";
import { getUserPermissionsByModule } from "@/lib/permissions";

export const onRequest = defineMiddleware(async (context, next) => {
  const { url, cookies, redirect } = context;
  const path = url.pathname;

  // Helper function to set user from session
  const setUserFromSession = async (session) => {
    if (session?.value) {
      try {
        const userData = JSON.parse(session.value);

        // Check if session has expired (2 days)
        if (userData.expiresAt && Date.now() > userData.expiresAt) {
          console.log(
            "Session expired for user:",
            userData.email || userData.username
          );
          return false; // Session expired
        }

        context.locals.user = userData;

        // Load user permissions into context
        if (userData.id) {
          try {
            const permissions = await getUserPermissionsByModule(userData.id);
            context.locals.permissions = permissions;
          } catch (e) {
            console.error("Failed to load permissions:", e);
            context.locals.permissions = {};
          }
        }

        return true;
      } catch (e) {
        console.error("Failed to parse session:", e);
        return false;
      }
    }
    return false;
  };

  // Protect /admin routes
  if (path.startsWith("/admin")) {
    const session = cookies.get("admin_session");

    // Allow access to login page
    if (path === "/admin/login") {
      if (session?.value) {
        return redirect("/admin/dashboard");
      }
      return next();
    }

    // Redirect to login if not authenticated for other admin pages
    if (!session?.value) {
      return redirect("/admin/login");
    }

    // Set user data to locals from session
    if (!(await setUserFromSession(session))) {
      return redirect("/admin/login");
    }
  }

  // Also set user for authenticated API routes
  if (path.startsWith("/api/user/") || path.startsWith("/api/")) {
    const session = cookies.get("admin_session");
    await setUserFromSession(session);
    // Don't redirect, let the API handle unauthorized responses
  }

  return next();
});
