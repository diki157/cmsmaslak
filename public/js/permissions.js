/**
 * Client-side Permission Utilities
 * Use this in <script> tags to check permissions dynamically
 */

// Global permission checker
window.hasPermission = function (module, action) {
  if (!window.userPermissions) return false;
  const perms = window.userPermissions[module];
  return perms && perms.includes(action);
};

// Check if user is admin
window.isAdmin = function () {
  return window.userData?.role === "admin";
};

// Can user perform action (with admin bypass)
window.canUser = function (module, action) {
  return window.isAdmin() || window.hasPermission(module, action);
};

// Get all permissions for a module
window.getModulePermissions = function (module) {
  if (window.isAdmin()) return ["read", "create", "update", "delete"];
  return window.userPermissions?.[module] || [];
};

// Check multiple permissions (ANY)
window.hasAnyPermission = function (checks) {
  if (window.isAdmin()) return true;
  return checks.some((check) =>
    window.hasPermission(check.module, check.action)
  );
};

// Check multiple permissions (ALL)
window.hasAllPermissions = function (checks) {
  if (window.isAdmin()) return true;
  return checks.every((check) =>
    window.hasPermission(check.module, check.action)
  );
};

// Show/hide elements based on permission
window.initPermissionUI = function () {
  // Find all elements with data-permission attribute
  document.querySelectorAll("[data-permission]").forEach((el) => {
    const permission = el.getAttribute("data-permission");
    if (!permission) return;

    try {
      const [module, action] = permission.split(":");
      if (!module || !action) return;

      if (!window.canUser(module, action)) {
        el.style.display = "none";
        el.disabled = true;
      }
    } catch (e) {
      console.error("Permission check error:", e);
    }
  });

  // Find all elements with data-permission-any
  document.querySelectorAll("[data-permission-any]").forEach((el) => {
    const permissions = el.getAttribute("data-permission-any");
    if (!permissions) return;

    try {
      const checks = permissions.split(",").map((p) => {
        const [module, action] = p.trim().split(":");
        return { module, action };
      });

      if (!window.hasAnyPermission(checks)) {
        el.style.display = "none";
        el.disabled = true;
      }
    } catch (e) {
      console.error("Permission check error:", e);
    }
  });

  // Find all elements with data-permission-all
  document.querySelectorAll("[data-permission-all]").forEach((el) => {
    const permissions = el.getAttribute("data-permission-all");
    if (!permissions) return;

    try {
      const checks = permissions.split(",").map((p) => {
        const [module, action] = p.trim().split(":");
        return { module, action };
      });

      if (!window.hasAllPermissions(checks)) {
        el.style.display = "none";
        el.disabled = true;
      }
    } catch (e) {
      console.error("Permission check error:", e);
    }
  });
};

// Auto-init on page load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", window.initPermissionUI);
} else {
  window.initPermissionUI();
}

// Re-init on Astro page transitions
document.addEventListener("astro:page-load", window.initPermissionUI);
