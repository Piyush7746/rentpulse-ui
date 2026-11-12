# Quick Start: Fix Tenant Portal Access

## The Problem
Your tenant "Harman Sidhu" (hsp@g.com) can't access the tenant portal because their tenant record isn't linked to a user account.

## The Solution
I've implemented a tenant invitation system. Here's how to fix it:

## Step 1: Run the Database Migration (5 minutes)

1. Open your Supabase project dashboard
2. Go to **SQL Editor**
3. Click **New Query**
4. Copy and paste this file's contents:
   ```
   supabase/migrations/20251205_add_tenant_invitation_system.sql
   ```
5. Click **Run**
6. You should see "Success. No rows returned"

## Step 2: Restart Your Dev Server

```bash
# Stop your current server (Ctrl+C)
# Then restart:
npm run dev
```

## Step 3: Send the Invitation

1. Open your app: `http://localhost:5173`
2. Log in as landlord
3. Go to **Tenants** tab
4. Find "Harman Sidhu" in the list
5. You'll see a new **Status** column showing "Pending"
6. Click the purple **Send** icon (📧) in the Actions column
7. You should see: "Invitation sent to Harman Sidhu!"
8. Status will change to "Invited" (yellow badge)

## Step 4: Tenant Signs Up

Have Harman:
1. Check email at hsp@g.com
2. Click the invitation link in the email
3. Create a password
4. Complete signup

OR if they already have an account:
1. Just log in at `http://localhost:5173/auth`
2. The system will auto-link them

## Step 5: Verify Access

1. Have Harman go to: `http://localhost:5173/tenant-portal`
2. Log in with: hsp@g.com and their password
3. They should now see their dashboard with lease info!

## Alternative: Manual Fix (If Harman Already Has an Account)

If Harman already created an account with hsp@g.com, run this in Supabase SQL Editor:

```sql
UPDATE tenants
SET user_id = (SELECT id FROM auth.users WHERE email = 'hsp@g.com'),
    invitation_status = 'accepted'
WHERE email = 'hsp@g.com';
```

Then have them log in to the tenant portal.

## Verify It Worked

In your Tenants tab, you should see:
- ✅ Status badge changed to "Active" (green)
- ✅ No more "Send" button (already accepted)

## Bonus: Document Upload Restriction

I also fixed your earlier request:
- Lease document uploads are now restricted to **2MB**
- Users get a clear error message if file is too large
- Updated in `LeaseForm.jsx`

## Need Help?

Check these files for more details:
- `IMPLEMENTATION_SUMMARY.md` - Full implementation details
- `TENANT_INVITATION_SYSTEM.md` - Complete documentation
- `debug_tenant_link.sql` - SQL queries to debug issues

## Common Issues

**Q: Invitation email not received?**
A: Check Supabase Dashboard → Authentication → Logs. Also check spam folder.

**Q: Still getting "not associated with tenant" error?**
A: Run the debug SQL script to check if user_id is set correctly.

**Q: Want to test with a new tenant?**
A: Create a new tenant, send invitation, and test the full flow!

---

That's it! The system is ready to use. 🎉
