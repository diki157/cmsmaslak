import { getDB } from "./db";

/**
 * Check if user has specific permission
 * @param userId - User ID
 * @param module - Module name (e.g: 'articles', 'users')
 * @param action - Action name (e.g: 'create', 'read', 'update', 'delete')
 * @returns Promise<boolean>
 */
export async function hasPermission(
  userId: number,
  module: string,
  action: string
): Promise<boolean> {
  try {
    const pool = await getDB();
    if (!pool) return false;

    const [rows] = await pool.query(
      `
      SELECT COUNT(*) as count
      FROM users u
      INNER JOIN user_roles r ON u.role = r.slug
      INNER JOIN role_permissions rp ON r.id = rp.role_id
      INNER JOIN permissions p ON rp.permission_id = p.id
      WHERE u.id = ? AND p.module = ? AND p.action = ?
    `,
      [userId, module, action]
    );

    return rows[0]?.count > 0;
  } catch (error) {
    console.error("Permission check error:", error);
    return false;
  }
}

/**
 * Check if user has ANY of the specified permissions
 * @param userId - User ID
 * @param checks - Array of {module, action} objects
 * @returns Promise<boolean>
 */
export async function hasAnyPermission(
  userId: number,
  checks: Array<{ module: string; action: string }>
): Promise<boolean> {
  for (const check of checks) {
    if (await hasPermission(userId, check.module, check.action)) {
      return true;
    }
  }
  return false;
}

/**
 * Check if user has ALL of the specified permissions
 * @param userId - User ID
 * @param checks - Array of {module, action} objects
 * @returns Promise<boolean>
 */
export async function hasAllPermissions(
  userId: number,
  checks: Array<{ module: string; action: string }>
): Promise<boolean> {
  for (const check of checks) {
    if (!(await hasPermission(userId, check.module, check.action))) {
      return false;
    }
  }
  return true;
}

/**
 * Get all permissions for a user
 * @param userId - User ID
 * @returns Promise<Array<{module: string, action: string}>>
 */
export async function getUserPermissions(userId: number) {
  try {
    const pool = await getDB();
    if (!pool) return [];

    const [rows] = await pool.query(
      `
      SELECT DISTINCT p.module, p.action, p.name, p.description
      FROM users u
      INNER JOIN user_roles r ON u.role = r.slug
      INNER JOIN role_permissions rp ON r.id = rp.role_id
      INNER JOIN permissions p ON rp.permission_id = p.id
      WHERE u.id = ?
      ORDER BY p.module, p.action
    `,
      [userId]
    );

    return rows;
  } catch (error) {
    console.error("Get user permissions error:", error);
    return [];
  }
}

/**
 * Get user permissions grouped by module
 * @param userId - User ID
 * @returns Promise<Object>
 */
export async function getUserPermissionsByModule(userId: number) {
  const permissions = await getUserPermissions(userId);

  return permissions.reduce((acc, perm) => {
    if (!acc[perm.module]) {
      acc[perm.module] = [];
    }
    acc[perm.module].push(perm.action);
    return acc;
  }, {} as Record<string, string[]>);
}

/**
 * Check if user can perform action - with role bypass for admin
 * @param userId - User ID or user object with role
 * @param module - Module name
 * @param action - Action name
 * @returns Promise<boolean>
 */
export async function canUser(
  userIdOrObject: number | { id: number; role: string },
  module: string,
  action: string
): Promise<boolean> {
  // If user object provided and is admin, grant access
  if (typeof userIdOrObject === "object" && userIdOrObject.role === "admin") {
    return true;
  }

  const userId =
    typeof userIdOrObject === "number" ? userIdOrObject : userIdOrObject.id;

  return await hasPermission(userId, module, action);
}

/**
 * Get user's role info with permissions count
 * @param userId - User ID
 * @returns Promise<Object | null>
 */
export async function getUserRole(userId: number) {
  try {
    const pool = await getDB();
    if (!pool) return null;

    const [rows] = await pool.query(
      `
      SELECT 
        r.*,
        COUNT(DISTINCT rp.permission_id) as permission_count
      FROM users u
      INNER JOIN user_roles r ON u.role = r.slug
      LEFT JOIN role_permissions rp ON r.id = rp.role_id
      WHERE u.id = ?
      GROUP BY r.id
    `,
      [userId]
    );

    return rows[0] || null;
  } catch (error) {
    console.error("Get user role error:", error);
    return null;
  }
}

/**
 * Permission constants for easy reference
 */
export const PERMISSIONS = {
  ARTICLES: {
    READ: { module: "articles", action: "read" },
    CREATE: { module: "articles", action: "create" },
    UPDATE: { module: "articles", action: "update" },
    DELETE: { module: "articles", action: "delete" },
  },
  CATEGORIES: {
    READ: { module: "categories", action: "read" },
    CREATE: { module: "categories", action: "create" },
    UPDATE: { module: "categories", action: "update" },
    DELETE: { module: "categories", action: "delete" },
  },
  USERS: {
    READ: { module: "users", action: "read" },
    CREATE: { module: "users", action: "create" },
    UPDATE: { module: "users", action: "update" },
    DELETE: { module: "users", action: "delete" },
  },
  ROLES: {
    READ: { module: "roles", action: "read" },
    CREATE: { module: "roles", action: "create" },
    UPDATE: { module: "roles", action: "update" },
    DELETE: { module: "roles", action: "delete" },
  },
  SETTINGS: {
    READ: { module: "settings", action: "read" },
    UPDATE: { module: "settings", action: "update" },
  },
  PAGES: {
    READ: { module: "pages", action: "read" },
    CREATE: { module: "pages", action: "create" },
    UPDATE: { module: "pages", action: "update" },
    DELETE: { module: "pages", action: "delete" },
  },
  GALLERY: {
    READ: { module: "gallery", action: "read" },
    CREATE: { module: "gallery", action: "create" },
    UPDATE: { module: "gallery", action: "update" },
    DELETE: { module: "gallery", action: "delete" },
  },
  VIDEOS: {
    READ: { module: "videos", action: "read" },
    CREATE: { module: "videos", action: "create" },
    UPDATE: { module: "videos", action: "update" },
    DELETE: { module: "videos", action: "delete" },
  },
  PRODUCTS: {
    READ: { module: "products", action: "read" },
    CREATE: { module: "products", action: "create" },
    UPDATE: { module: "products", action: "update" },
    DELETE: { module: "products", action: "delete" },
  },
} as const;
