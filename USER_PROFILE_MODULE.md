# User Profile Module - Documentation

## Overview

Modul User Profile memungkinkan admin untuk mengelola informasi profil mereka dan mengubah password.

## Features

### 1. **Update Profile Information**

- Username
- Email
- Full Name
- Role (Read-only, hanya admin yang bisa mengubah)

### 2. **Change Password**

- Verify current password
- Set new password (minimum 8 characters)
- Confirm new password

## File Structure

```
src/
├── pages/
│   ├── admin/
│   │   └── settings/
│   │       └── profile.astro          # User Profile Page
│   └── api/
│       └── user/
│           ├── profile.js             # Update Profile API
│           └── change-password.js     # Change Password API
└── components/
    └── admin/
        └── Sidebar.astro              # Updated with User Profile submenu
```

## API Endpoints

### 1. Update Profile - `PUT /api/user/profile`

**Request Body:**

```json
{
  "username": "newusername",
  "email": "newemail@example.com",
  "fullname": "John Doe"
}
```

**Response Success (200):**

```json
{
  "success": true,
  "message": "Profile updated successfully",
  "user": {
    "id": 1,
    "username": "newusername",
    "email": "newemail@example.com",
    "fullname": "John Doe",
    "role": "admin"
  }
}
```

**Response Error (400):**

```json
{
  "success": false,
  "message": "Username already exists"
}
```

**Validations:**

- Username and email are required
- Username must be unique (excluding current user)
- Email must be unique (excluding current user)

---

### 2. Change Password - `POST /api/user/change-password`

**Request Body:**

```json
{
  "current_password": "oldpassword123",
  "new_password": "newpassword123"
}
```

**Response Success (200):**

```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

**Response Error (400):**

```json
{
  "success": false,
  "message": "Current password is incorrect"
}
```

**Validations:**

- Current password and new password are required
- New password must be at least 8 characters
- Current password must match database
- Password is hashed using bcrypt (10 salt rounds)

---

## UI Components

### Profile Information Card

- **Icon**: User icon for visual context
- **Fields**:
  - Username (editable)
  - Email (editable)
  - Full Name (editable)
  - Role (disabled, read-only)
- **Button**: "Update Profile"

### Change Password Card

- **Icon**: Lock icon for security context
- **Fields**:
  - Current Password (password input)
  - New Password (password input, min 8 chars)
  - Confirm New Password (password input)
- **Button**: "Change Password"
- **Validation**: Client-side password match check

---

## Security Features

1. **Authentication Required**

   - Only authenticated users can access `/admin/settings/profile`
   - API endpoints check `locals.user` for authentication

2. **Password Security**

   - Current password verification before change
   - Bcrypt hashing with 10 salt rounds
   - Minimum 8 characters requirement

3. **Unique Constraints**

   - Username uniqueness check (excluding current user)
   - Email uniqueness check (excluding current user)

4. **Input Validation**
   - Server-side validation for all inputs
   - Client-side validation for password confirmation
   - XSS protection through proper encoding

---

## User Experience

### Success Flow

1. User navigates to Settings → User Profile
2. Updates desired fields
3. Clicks "Update Profile" or "Change Password"
4. Success toast notification appears
5. Form data is preserved (profile) or cleared (password)

### Error Handling

1. Server validation errors displayed via toast
2. Network errors caught and displayed
3. Loading states on buttons during request
4. Disabled state prevents multiple submissions

---

## Usage Example

### Accessing the Page

```
Navigate to: /admin/settings/profile
Or click: Settings → User Profile in sidebar
```

### Updating Profile

1. Enter new username, email, or fullname
2. Click "Update Profile"
3. Wait for success notification
4. Changes are immediately reflected

### Changing Password

1. Enter current password
2. Enter new password (min 8 chars)
3. Confirm new password
4. Click "Change Password"
5. Form clears on success

---

## Database Schema

### Users Table (Required Fields)

```sql
users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255) NOT NULL,
  fullname VARCHAR(255),
  role VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)
```

---

## Testing Checklist

### Profile Update

- [ ] Update username successfully
- [ ] Update email successfully
- [ ] Update fullname successfully
- [ ] Prevent duplicate username
- [ ] Prevent duplicate email
- [ ] Show error for missing required fields
- [ ] Show success toast on update
- [ ] Preserve data in form after update

### Password Change

- [ ] Change password with correct current password
- [ ] Reject incorrect current password
- [ ] Enforce minimum 8 character requirement
- [ ] Validate password confirmation match
- [ ] Clear form after successful change
- [ ] Show error for mismatched passwords
- [ ] Hash password before storing

### UI/UX

- [ ] Loading state on buttons
- [ ] Disabled buttons during submission
- [ ] Toast notifications for success/error
- [ ] Responsive layout on mobile
- [ ] Icons display correctly
- [ ] Role field is disabled
- [ ] Form validation messages clear

---

## Troubleshooting

### Common Issues

**1. "Unauthorized" Error**

- **Cause**: User not logged in or session expired
- **Solution**: Re-login to admin panel

**2. "Username already exists"**

- **Cause**: Another user has that username
- **Solution**: Choose a different username

**3. "Current password is incorrect"**

- **Cause**: Wrong password entered
- **Solution**: Verify current password

**4. Password fields won't accept input**

- **Cause**: Browser autocomplete interference
- **Solution**: Clear browser cache or use incognito mode

---

## Future Enhancements

1. **Profile Picture Upload**

   - Add avatar field
   - Image upload functionality
   - Display in sidebar and header

2. **Two-Factor Authentication**

   - Enable 2FA option
   - QR code generation
   - Backup codes

3. **Email Verification**

   - Send verification email on email change
   - Confirm new email before update

4. **Password Strength Indicator**

   - Visual password strength meter
   - Suggestions for strong passwords

5. **Activity Log**
   - Track profile changes
   - Display last login time
   - Show login history

---

## Dependencies

- `bcryptjs`: Password hashing
- `@lucide/astro`: Icons (User, Mail, Lock, Shield)
- `@/lib/db`: Database connection
- `@/layouts/AdminLayout.astro`: Page layout
- `@/components/ui/*`: UI components

---

**Created**: December 13, 2025  
**Version**: 1.0.0  
**Module**: User Profile Management
