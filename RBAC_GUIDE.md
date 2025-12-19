# 🔐 RBAC System Implementation Guide

## Overview

Complete Role-Based Access Control (RBAC) system dengan permission management yang granular. Kontrol akses user per module dan action (Create, Read, Update, Delete).

---

## 📚 Table of Contents

1. [Architecture](#architecture)
2. [Setup & Migration](#setup--migration)
3. [Permission Management UI](#permission-management-ui)
4. [Server-Side Usage](#server-side-usage)
5. [Client-Side Usage](#client-side-usage)
6. [Component Usage](#component-usage)
7. [API Protection](#api-protection)
8. [Examples](#examples)

---

## Architecture

### Database Schema

```sql
-- Permissions table
CREATE TABLE permissions (
  id INT PRIMARY KEY,
  module VARCHAR(100),     -- e.g: 'articles', 'users'
  action VARCHAR(50),      -- 'create', 'read', 'update', 'delete'
  name VARCHAR(255),       -- Human readable name
  description TEXT
);

-- Role-Permission junction table
CREATE TABLE role_permissions (
  id INT PRIMARY KEY,
  role_id INT,             -- FK to user_roles
  permission_id INT,       -- FK to permissions
  UNIQUE(role_id, permission_id)
);
```

### Permission Structure

```
12 Modules × 4 Actions = 48 Permissions

Modules:
├─ articles
├─ categories
├─ tags
├─ authors
├─ pages
├─ gallery
├─ videos
├─ products
├─ users
├─ roles
├─ menus
└─ settings

Actions per Module:
├─ read    (View/List)
├─ create  (Create new)
├─ update  (Edit existing)
└─ delete  (Remove)
```

---

## Setup & Migration

### Run Migration Script

```bash
node create-permissions-system.js
```

This creates:

- ✅ `permissions` table with 48 default permissions
- ✅ `role_permissions` table
- ✅ Admin role gets ALL permissions
- ✅ Editor role gets limited permissions

---

## Permission Management UI

### Navigate to Permission Manager

```
Admin Panel → User & Role → User Roles → [Click "Permissions"]
```

### UI Features

**Permission Grid:**

```
┌─────────────────────────────────────┐
│  ☑️ Articles                        │
│    ☑️ 👁️ View/List                 │
│    ☑️ ➕ Create                     │
│    ☑️ ✏️ Edit                       │
│    ☐ 🗑️ Delete                     │
└─────────────────────────────────────┘
```

**Controls:**

- **Module Checkbox** - Select/deselect all permissions in module
- **Select All** - Check all permissions
- **Deselect All** - Uncheck all permissions
- **Save Changes** - Persist to database

---

## Server-Side Usage

### Import Permission Helpers

```typescript
import {
  hasPermission,
  canUser,
  getUserPermissions,
  PERMISSIONS,
} from "@/lib/permissions";
```

### Check Single Permission

```typescript
// Check if user can create articles
const canCreate = await hasPermission(userId, "articles", "create");

if (canCreate) {
  // Allow action
} else {
  // Deny action
}
```

### Using Constants

```typescript
// More maintainable with constants
const canDelete = await hasPermission(
  userId,
  PERMISSIONS.ARTICLES.DELETE.module,
  PERMISSIONS.ARTICLES.DELETE.action
);
```

### Admin Bypass

```typescript
// Admin role has automatic access
const canEdit = await canUser(user, "pages", "update");
// Returns true if user.role === 'admin' OR has permission
```

### Get All User Permissions

```typescript
// Get all permissions by module
const permissions = await getUserPermissionsByModule(userId);

console.log(permissions);
// {
//   articles: ['read', 'create', 'update'],
//   users: ['read'],
//   settings: []
// }
```

### In Astro Pages

```astro
---
import { canUser } from "@/lib/permissions";

const user = Astro.locals.user;
const canCreateArticle = await canUser(user, 'articles', 'create');
---

{canCreateArticle && (
  <Button>Create Article</Button>
)}
```

---

## Client-Side Usage

### Available in All Admin Pages

Permissions are automatically injected via `AdminLayout`:

```javascript
// Global variables available:
window.userData; // Current user object
window.userPermissions; // Permissions by module
```

### Permission Check Functions

```javascript
// Check single permission
if (window.hasPermission("articles", "delete")) {
  // Show delete button
}

// Check if admin
if (window.isAdmin()) {
  // Admin-only features
}

// Can user (with admin bypass)
if (window.canUser("users", "create")) {
  // Show create user button
}

// Check ANY permission
if (
  window.hasAnyPermission([
    { module: "articles", action: "create" },
    { module: "pages", action: "create" },
  ])
) {
  // Show "Create Content" menu
}

// Check ALL permissions
if (
  window.hasAllPermissions([
    { module: "settings", action: "read" },
    { module: "settings", action: "update" },
  ])
) {
  // Show settings page
}
```

### Automatic UI Control

Use `data-permission` attributes:

```html
<!-- Single permission -->
<button data-permission="articles:delete">Delete Article</button>

<!-- ANY permission (OR) -->
<div data-permission-any="articles:create, pages:create">
  <button>Create Content</button>
</div>

<!-- ALL permissions (AND) -->
<button data-permission-all="settings:read, settings:update">
  Open Settings
</button>
```

Elements without permission are automatically:

- ✅ Hidden (`display: none`)
- ✅ Disabled (`disabled = true`)

---

## Component Usage

### PermissionGate Component

```astro
---
import PermissionGate from "@/components/permissions/PermissionGate.astro";
---

<!-- Show button only if user can create articles -->
<PermissionGate module="articles" action="create">
  <Button>Create Article</Button>
</PermissionGate>

<!-- With fallback message -->
<PermissionGate
  module="users"
  action="delete"
  fallback="You don't have permission to delete users"
>
  <Button variant="destructive">Delete User</Button>
</PermissionGate>

<!-- Nested permissions -->
<PermissionGate module="settings" action="read">
  <Card>
    <CardHeader>Settings</CardHeader>
    <CardContent>
      <PermissionGate module="settings" action="update">
        <Button>Save Settings</Button>
      </PermissionGate>
    </CardContent>
  </Card>
</PermissionGate>
```

---

## API Protection

### Protect API Endpoints

```javascript
// src/pages/api/articles.js
import { canUser } from "@/lib/permissions";

export async function POST({ request, locals }) {
  const user = locals.user;

  // Check permission
  if (!(await canUser(user, "articles", "create"))) {
    return new Response(JSON.stringify({ error: "Permission denied" }), {
      status: 403,
    });
  }

  // Process request
  // ...
}

export async function DELETE({ request, locals }) {
  const user = locals.user;

  if (!(await canUser(user, "articles", "delete"))) {
    return new Response(JSON.stringify({ error: "Permission denied" }), {
      status: 403,
    });
  }

  // Delete article
  // ...
}
```

### Reusable Permission Middleware

```javascript
// lib/apiPermissionCheck.js
export async function requirePermission(user, module, action) {
  if (!(await canUser(user, module, action))) {
    return new Response(JSON.stringify({ error: "Insufficient permissions" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }
  return null;
}

// Usage in API
import { requirePermission } from "@/lib/apiPermissionCheck";

export async function PUT({ locals }) {
  const permCheck = await requirePermission(locals.user, "articles", "update");
  if (permCheck) return permCheck; // Return 403 error

  // Continue with update
}
```

---

## Examples

### Example 1: Article Management

```astro
---
// pages/admin/articles.astro
import { canUser } from "@/lib/permissions";
import PermissionGate from "@/components/permissions/PermissionGate.astro";

const user = Astro.locals.user;
const canCreate = await canUser(user, 'articles', 'create');
const canEdit = await canUser(user, 'articles', 'update');
const canDelete = await canUser(user, 'articles', 'delete');
---

<AdminLayout title="Articles">
  <div class="flex justify-between">
    <h1>Articles</h1>

    <!-- Only show if user can create -->
    <PermissionGate module="articles" action="create">
      <Button href="/admin/articles/create">Create Article</Button>
    </PermissionGate>
  </div>

  <table>
    {articles.map(article => (
      <tr>
        <td>{article.title}</td>
        <td>
          <!-- Edit button -->
          <PermissionGate module="articles" action="update">
            <button data-id={article.id}>Edit</button>
          </PermissionGate>

          <!-- Delete button -->
          <PermissionGate module="articles" action="delete">
            <button data-id={article.id} class="text-destructive">
              Delete
            </button>
          </PermissionGate>
        </td>
      </tr>
    ))}
  </table>
</AdminLayout>
```

### Example 2: Conditional Sidebar Menu

```astro
---
// components/admin/Sidebar.astro
const permissions = Astro.locals.permissions || {};
const canReadArticles = permissions.articles?.includes('read');
const canReadUsers = permissions.users?.includes('read');
const canReadSettings = permissions.settings?.includes('read');
---

<nav>
  {canReadArticles && (
    <a href="/admin/articles">Articles</a>
  )}

  {canReadUsers && (
    <a href="/admin/users">Users</a>
  )}

  {canReadSettings && (
    <a href="/admin/settings">Settings</a>
  )}
</nav>
```

### Example 3: Client-Side Dynamic UI

```html
<script>
  // Show/hide features based on permissions
  function initArticleButtons() {
    const createBtn = document.getElementById("create-article-btn");
    const deleteButtons = document.querySelectorAll(".delete-article-btn");

    // Check create permission
    if (!window.canUser("articles", "create")) {
      createBtn.style.display = "none";
    }

    // Check delete permission
    if (!window.canUser("articles", "delete")) {
      deleteButtons.forEach((btn) => {
        btn.style.display = "none";
      });
    }
  }

  // Or use data attributes (automatic)
  // <button data-permission="articles:create">Create</button>
  // <button data-permission="articles:delete">Delete</button>
</script>
```

---

## Permission Matrix Examples

### Content Moderator Role

```
Module      │ Read │ Create │ Update │ Delete
────────────┼──────┼────────┼────────┼────────
Articles    │  ✅  │   ❌   │   ✅   │   ❌
Categories  │  ✅  │   ❌   │   ❌   │   ❌
Tags        │  ✅  │   ✅   │   ✅   │   ❌
Users       │  ❌  │   ❌   │   ❌   │   ❌
Settings    │  ❌  │   ❌   │   ❌   │   ❌
```

### SEO Specialist Role

```
Module      │ Read │ Create │ Update │ Delete
────────────┼──────┼────────┼────────┼────────
Articles    │  ✅  │   ❌   │   ✅   │   ❌
Pages       │  ✅  │   ❌   │   ✅   │   ❌
Categories  │  ✅  │   ❌   │   ❌   │   ❌
Tags        │  ✅  │   ✅   │   ✅   │   ✅
```

### Junior Editor Role

```
Module      │ Read │ Create │ Update │ Delete
────────────┼──────┼────────┼────────┼────────
Articles    │  ✅  │   ✅   │   ✅   │   ❌
Categories  │  ✅  │   ❌   │   ❌   │   ❌
Gallery     │  ✅  │   ✅   │   ❌   │   ❌
Videos      │  ✅  │   ❌   │   ❌   │   ❌
```

---

## Testing Permissions

### Test Checklist

1. ✅ Create custom role
2. ✅ Assign specific permissions
3. ✅ Create test user with that role
4. ✅ Login as test user
5. ✅ Verify:
   - Can ONLY see allowed menu items
   - Can ONLY perform allowed actions
   - API calls are blocked if no permission
   - Buttons are hidden if no permission

---

## Best Practices

1. **Always check permissions server-side** - Client checks are UX only
2. **Use PermissionGate component** - Cleaner than inline checks
3. **Protect ALL API endpoints** - Never trust client
4. **Use constants** - `PERMISSIONS.ARTICLES.CREATE` vs hardcoded strings
5. **Admin bypass** - Use `canUser()` instead of `hasPermission()` for admin shortcut
6. **Granular permissions** - Better to have more specific permissions than fewer broad ones

---

## Troubleshooting

### "Permission denied" but user should have access

- Check role is assigned correctly in Users table
- Verify permissions are set in Permission Manager
- Check `role_permissions` table for entries
- Ensure user session is fresh (logout/login)

### Buttons still showing without permission

- Check if using `data-permission` attribute
- Verify `permissions.js` is loaded
- Check browser console for JS errors
- Ensure `window.initPermissionUI()` is called

### Admin can't access anything

- Check if admin role exists in `user_roles`
- Verify `users.role` = 'admin'
- Admin bypass should work automatically via `canUser()`

---

## Summary

**Features Implemented:**

- ✅ 48 default permissions (12 modules × 4 actions)
- ✅ UI for managing role permissions
- ✅ Server-side permission helpers
- ✅ Client-side permission utilities
- ✅ Astro component (PermissionGate)
- ✅ Automatic UI control via data attributes
- ✅ Admin bypass
- ✅ Middleware integration

**Usage Pattern:**

1. Set permissions via UI (`/admin/roles/[id]/permissions`)
2. Check permissions server-side (`canUser()`)
3. Hide UI elements client-side (`PermissionGate` or `data-permission`)
4. Protect API endpoints (permission check in handler)

---

**Complete RBAC system is ready!** 🎉

For questions or advanced usage, refer to:

- `/src/lib/permissions.ts` - Helper functions
- `/public/js/permissions.js` - Client utilities
- `/src/components/permissions/PermissionGate.astro` - Component
