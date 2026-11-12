# Tenant Maintenance Request Permissions - Quick Setup

## What This Does
Allows tenants to **edit** and **delete** their own maintenance requests from the tenant portal.

## SQL to Run in Supabase

**Go to:** Supabase Dashboard → SQL Editor → New Query

**Paste and run this:**

```sql
-- Allow tenants to update their own maintenance requests
CREATE POLICY "Tenants can update their own maintenance requests"
  ON maintenance_requests FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE tenants.id = maintenance_requests.tenant_id
      AND tenants.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE tenants.id = maintenance_requests.tenant_id
      AND tenants.user_id = auth.uid()
    )
  );

-- Allow tenants to delete their own maintenance requests
CREATE POLICY "Tenants can delete their own maintenance requests"
  ON maintenance_requests FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE tenants.id = maintenance_requests.tenant_id
      AND tenants.user_id = auth.uid()
    )
  );
```

## What Tenants Can Now Do

✅ **Edit** their maintenance requests (title, description, priority, category)
✅ **Delete** their maintenance requests completely
✅ Only for requests with status 'new' or 'in_progress'
✅ Only their own requests (security enforced by database)

## UI Features Added

- **Edit button** (blue pencil icon) - Opens form with existing data
- **Delete button** (red trash icon) - Shows confirmation dialog
- Buttons only appear for 'new' or 'in_progress' requests
- Form title changes to "Edit Maintenance Request" when editing

## Test It

1. Run the SQL above in Supabase
2. Login as tenant at `/tenant-portal`
3. Submit a maintenance request
4. You'll see Edit and Delete buttons
5. Click Edit to modify the request
6. Click Delete to remove it (with confirmation)

---

**That's it!** Once you run the SQL, tenants have full control over their maintenance requests.
