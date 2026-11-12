# Tenant Invitation System

## Overview
The tenant invitation system allows landlords to invite tenants to access the tenant portal. When a tenant is created, they can be sent an invitation email to sign up and access their portal.

## How It Works

### 1. Creating a Tenant
When you add a new tenant through the Dashboard:
- The tenant record is created with `invitation_status: 'pending'`
- No user account is created yet
- The tenant cannot access the portal until they accept the invitation

### 2. Sending an Invitation
After creating a tenant, you can send them an invitation:
1. Go to the **Tenants** tab in your dashboard
2. Find the tenant in the list
3. Click the **Send** (envelope) icon in the Actions column
4. The tenant will receive an email with a link to sign up

### 3. Tenant Accepts Invitation
When the tenant clicks the invitation link:
1. They are directed to the signup page with their email pre-filled
2. They create a password and complete signup
3. The system automatically links their user account to their tenant record
4. Their `invitation_status` changes to `'accepted'`
5. They can now access the tenant portal

### 4. Invitation Status Badges
In the Tenants table, you'll see status badges:
- **Pending** (Gray): Tenant created but no invitation sent
- **Invited** (Yellow): Invitation sent, waiting for tenant to sign up
- **Active** (Green): Tenant has signed up and can access the portal

## Database Schema

### Tenants Table
New columns added:
- `invitation_status`: `'pending'` | `'sent'` | `'accepted'`
- `invitation_sent_at`: Timestamp when invitation was sent
- `invitation_token`: Unique token for secure invitation tracking
- `user_id`: Links to the auth.users table when tenant signs up

## Technical Details

### Migration
Run the migration file:
```sql
supabase/migrations/20251205_add_tenant_invitation_system.sql
```

This will:
- Add invitation fields to the tenants table
- Create/update triggers to automatically link users when they sign up
- Update existing tenant records with appropriate status

### Email Configuration
The system uses Supabase's built-in authentication email system. Make sure:
1. Email templates are configured in your Supabase project
2. SMTP settings are properly configured
3. Email redirects point to your application URL

### Fallback Method
If admin API is not available, the system falls back to using magic link authentication (`signInWithOtp`).

## Usage Example

```javascript
// In your Dashboard component
import { inviteTenant } from '../store/slices/tenantsSlice'

const handleInviteTenant = async (tenant) => {
  try {
    await dispatch(inviteTenant({
      tenantId: tenant.id,
      tenantEmail: tenant.email,
      tenantName: tenant.name
    })).unwrap()
    
    dispatch(showSuccessMessage(`Invitation sent to ${tenant.name}!`))
  } catch (error) {
    dispatch(showErrorMessage('Failed to send invitation'))
  }
}
```

## Troubleshooting

### Tenant can't access portal after signing up
1. Check if their email in the tenant record exactly matches their signup email
2. Verify the trigger is working: `SELECT * FROM tenants WHERE email = 'tenant@email.com'`
3. Check if `user_id` is populated in the tenant record

### Invitation email not received
1. Check Supabase email logs in the dashboard
2. Verify SMTP configuration
3. Check spam folder
4. Ensure the email template is enabled

### Manual Linking (Emergency)
If automatic linking fails, you can manually link a tenant to a user:

```sql
UPDATE tenants
SET user_id = (SELECT id FROM auth.users WHERE email = 'tenant@email.com'),
    invitation_status = 'accepted'
WHERE email = 'tenant@email.com';
```

## Security Considerations

- Invitation tokens are unique and stored securely
- Only the tenant with the matching email can accept the invitation
- Row Level Security (RLS) policies ensure tenants can only access their own data
- Invitations can be resent if needed

## Future Enhancements

- [ ] Invitation expiration (e.g., 7 days)
- [ ] Custom email templates
- [ ] Bulk invitation sending
- [ ] Invitation history tracking
- [ ] Revoke invitation functionality
