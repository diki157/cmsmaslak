# 🎭 User Role Management Guide

## Overview

User Role system memungkinkan Anda membuat custom role dengan permissions berbeda untuk mengatur akses user di CMS.

---

## 📋 Table of Contents

1. [Create Custom Role](#create-custom-role)
2. [Edit Role](#edit-role)
3. [Delete Role](#delete-role)
4. [Assign Role to User](#assign-role-to-user)
5. [Role Priority System](#role-priority-system)
6. [Default Roles](#default-roles)

---

## 1. Create Custom Role

### **Step-by-Step:**

1. **Navigate ke Role Management**

   - Login ke Admin Panel
   - Click menu **"User & Role"** di sidebar
   - Click sub-menu **"User Roles"**

2. **Open Add Role Form**

   - Click button **"Add Role"** (pojok kanan atas)
   - Modal form akan muncul

3. **Fill Form:**

   **a. Name** (Required)

   - Nama role yang user-friendly
   - Contoh: "Content Moderator", "SEO Specialist", "Guest Writer"

   **b. Slug** (Required)

   - Auto-generate dari Name
   - Hanya lowercase, numbers, dan hyphens
   - Contoh: "content-moderator", "seo-specialist", "guest-writer"
   - **Penting:** Slug harus unique!

   **c. Description** (Optional)

   - Deskripsi singkat tentang role
   - Contoh: "Can moderate comments and manage content quality"

   **d. Priority** (Optional, default: 100)

   - Angka untuk menentukan urutan role
   - **Lower number = Higher priority**
   - Contoh:
     - Admin: 1 (highest)
     - Moderator: 40
     - Editor: 50
     - Author: 75
     - Contributor: 90 (lowest)

4. **Save**
   - Click **"Save"** button
   - Success notification akan muncul
   - Role baru akan muncul di table

---

## 2. Edit Role

### **Steps:**

1. Di **User Roles** page
2. Find role yang ingin di-edit di table
3. Click **"Edit"** button di column Actions
4. Modal form akan muncul dengan data existing
5. Modify fields yang ingin diubah
6. Click **"Save"**

### **What Can Be Edited:**

- ✅ Name
- ✅ Slug (hati-hati, ini akan affect user assignments)
- ✅ Description
- ✅ Priority

---

## 3. Delete Role

### **Steps:**

1. Di **User Roles** page
2. Find role yang ingin di-delete
3. Click **"Delete"** button
4. Confirmation dialog akan muncul
5. Confirm deletion

### **⚠️ Important Notes:**

- **Cannot delete role yang masih assigned ke users**
- System akan check terlebih dahulu
- Error message akan muncul jika role masih dipakai
- **Solution:** Re-assign users ke role lain terlebih dahulu

---

## 4. Assign Role to User

### **Via Users Page:**

1. **Navigate to Users**

   - Click menu **"User & Role"**
   - Click sub-menu **"Users"**

2. **Add New User with Role:**

   - Click **"Add User"** button
   - Fill form:
     - Username
     - Email
     - Full Name
     - **Role** (dropdown) ← Select from your custom roles!
     - Password
   - Click **"Save"**

3. **Edit Existing User's Role:**
   - Find user in table
   - Click **"Edit"** button
   - Change **Role** dropdown to new role
   - Click **"Save"**

### **Role Dropdown:**

- Shows all available roles dari `user_roles` table
- Sorted by priority (highest first)
- Live update ketika roles di-add/edit/delete

---

## 5. Role Priority System

### **How Priority Works:**

```
Priority: 1 (Highest)
    ↓
Priority: 10
    ↓
Priority: 50
    ↓
Priority: 100 (Default/Lowest)
```

### **Use Cases:**

**Scenario 1: Create VIP Roles**

```
Admin (1)
Super Editor (25) ← New VIP role
Editor (50)
Author (75)
```

**Scenario 2: Department-based Roles**

```
Editor-in-Chief (5)
News Editor (30)
Sports Editor (35)
Entertainment Editor (40)
Regular Editor (50)
```

**Scenario 3: Permission Levels**

```
Full Access (1)
Can Publish (40)
Can Edit (60)
Can Draft (80)
Read Only (100)
```

---

## 6. Default Roles

System sudah include 4 default roles:

### **Admin** (Priority: 1)

- **Slug:** `admin`
- **Description:** Full system access
- **Typical Use:** System administrator

### **Editor** (Priority: 50)

- **Slug:** `editor`
- **Description:** Can create and edit articles
- **Typical Use:** Content editor

### **Author** (Priority: 75)

- **Slug:** `author`
- **Description:** Can create own articles only
- **Typical Use:** Article writer

### **Contributor** (Priority: 90)

- **Slug:** `contributor`
- **Description:** Can submit articles for review
- **Typical Use:** Guest writer

---

## 📝 Best Practices

### **1. Role Naming:**

- Use clear, descriptive names
- Avoid abbreviations
- Be consistent with naming convention

### **2. Slug Creation:**

- Keep it short but meaningful
- Use hyphens for multi-word roles
- Don't change slug after users are assigned

### **3. Priority Assignment:**

- Leave gaps between priorities (e.g: 10, 20, 30)
- Easier to insert new roles later
- Example: If you have 10 and 30, you can add 20 later

### **4. Description:**

- Always add description
- Helps team understand role purpose
- Include key permissions/responsibilities

---

## 🎯 Example Custom Roles

### **For News Website:**

| Name            | Slug            | Priority | Description               |
| --------------- | --------------- | -------- | ------------------------- |
| Editor-in-Chief | editor-in-chief | 5        | Oversees all content      |
| News Editor     | news-editor     | 30       | Manages news section      |
| Journalist      | journalist      | 60       | Creates news articles     |
| Intern          | intern          | 85       | Limited publishing rights |

### **For Magazine:**

| Name            | Slug            | Priority | Description              |
| --------------- | --------------- | -------- | ------------------------ |
| Managing Editor | managing-editor | 10       | Full editorial control   |
| Section Editor  | section-editor  | 35       | Manages specific section |
| Staff Writer    | staff-writer    | 65       | Regular contributor      |
| Freelancer      | freelancer      | 88       | External contributor     |

### **For Blog:**

| Name          | Slug          | Priority | Description         |
| ------------- | ------------- | -------- | ------------------- |
| Blog Owner    | blog-owner    | 1        | Full system control |
| Co-Author     | co-author     | 55       | Can publish posts   |
| Guest Blogger | guest-blogger | 92       | Submit for approval |

---

## ⚙️ Technical Details

### **Database Table: `user_roles`**

```sql
CREATE TABLE user_roles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  priority INT DEFAULT 100,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### **Relationship with Users:**

```sql
-- users.role references user_roles.slug
SELECT u.*, r.name as role_name
FROM users u
LEFT JOIN user_roles r ON u.role = r.slug;
```

---

## 🔧 Troubleshooting

### **Problem: Cannot delete role**

**Solution:** Check if role is assigned to users

```sql
SELECT COUNT(*) FROM users WHERE role = 'role-slug';
```

### **Problem: Slug already exists**

**Solution:** Choose a different slug

### **Problem: Role not showing in dropdown**

**Solution:**

1. Refresh the Users page
2. Check if role was created successfully
3. Verify role exists in database

---

## 📚 API Endpoints

### **Get All Roles:**

```
GET /api/roles
```

### **Create Role:**

```
POST /api/roles
Body: {
  name: "Role Name",
  slug: "role-slug",
  description: "Description",
  priority: 50
}
```

### **Update Role:**

```
PUT /api/roles
Body: {
  id: 1,
  name: "Updated Name",
  ...
}
```

### **Delete Role:**

```
DELETE /api/roles
Body: { id: 1 }
```

---

## ✅ Summary

**Custom Role in 3 Steps:**

1. 🎯 Navigate: User & Role → User Roles
2. ➕ Click "Add Role" → Fill form
3. 💾 Save → Role ready to use!

**Assign Role to User:**

1. 👤 Navigate: User & Role → Users
2. ✏️ Add/Edit user → Select role from dropdown
3. 💾 Save → Done!

---

**🎉 You now have full control over user roles in your CMS!**

For questions or issues, check the troubleshooting section or contact support.
