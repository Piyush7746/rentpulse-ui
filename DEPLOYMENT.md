# Production Deployment Guide

## Prerequisites

Before deploying to production, ensure you have:

- [ ] Completed all critical fixes from the Production Readiness Review
- [ ] Set up production Supabase project
- [ ] Configured production environment variables
- [ ] Tested the application thoroughly

## Environment Setup

### 1. Create Production Environment File

Create a `.env.production` file (DO NOT commit this):

```env
VITE_SUPABASE_URL=your_production_supabase_url
VITE_SUPABASE_ANON_KEY=your_production_anon_key
VITE_APP_ENV=production
```

### 2. Supabase Configuration

#### Enable Row Level Security (RLS)

Run these SQL commands in your Supabase SQL editor:

```sql
-- Enable RLS on all tables
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE leases ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_history ENABLE ROW LEVEL SECURITY;

-- Properties policies
CREATE POLICY "Users can view their own properties"
  ON properties FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can insert their own properties"
  ON properties FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own properties"
  ON properties FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own properties"
  ON properties FOR DELETE
  USING (auth.uid() = owner_id);

-- Tenants policies
CREATE POLICY "Users can view their own tenants"
  ON tenants FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can insert their own tenants"
  ON tenants FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own tenants"
  ON tenants FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own tenants"
  ON tenants FOR DELETE
  USING (auth.uid() = owner_id);

-- Repeat similar policies for other tables
```

#### Configure Email Templates

1. Go to Supabase Dashboard → Authentication → Email Templates
2. Customize:
   - Confirmation email
   - Password reset email
   - Magic link email

#### Set Up Storage Buckets

```sql
-- Create storage bucket for documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', false);

-- Storage policies
CREATE POLICY "Users can upload their own documents"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own documents"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);
```

## Build Process

### 1. Install Dependencies

```bash
npm ci --production=false
```

### 2. Run Tests (when implemented)

```bash
npm run test
npm run test:coverage
```

### 3. Build for Production

```bash
npm run build
```

This will create an optimized production build in the `dist/` directory.

### 4. Preview Production Build Locally

```bash
npm run preview
```

## Deployment Options

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

4. **Configure Environment Variables**
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Add:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`

5. **Set up Custom Domain** (optional)
   - Go to Vercel Dashboard → Your Project → Settings → Domains
   - Add your custom domain

### Option 2: Netlify

1. **Install Netlify CLI**
   ```bash
   npm i -g netlify-cli
   ```

2. **Login to Netlify**
   ```bash
   netlify login
   ```

3. **Deploy**
   ```bash
   netlify deploy --prod
   ```

4. **Configure Environment Variables**
   - Go to Netlify Dashboard → Site Settings → Build & Deploy → Environment
   - Add environment variables

### Option 3: AWS S3 + CloudFront

1. **Build the app**
   ```bash
   npm run build
   ```

2. **Create S3 Bucket**
   - Enable static website hosting
   - Set bucket policy for public read

3. **Upload to S3**
   ```bash
   aws s3 sync dist/ s3://your-bucket-name --delete
   ```

4. **Create CloudFront Distribution**
   - Point to S3 bucket
   - Configure SSL certificate
   - Set up custom domain

## Post-Deployment Checklist

### Security

- [ ] HTTPS is enforced
- [ ] Environment variables are set correctly
- [ ] RLS policies are enabled and tested
- [ ] API keys are rotated from development
- [ ] CORS is properly configured
- [ ] CSP headers are set

### Performance

- [ ] Run Lighthouse audit (score > 90)
- [ ] Check bundle size
- [ ] Verify lazy loading works
- [ ] Test on slow 3G connection
- [ ] Check Time to Interactive < 3.5s

### Functionality

- [ ] Test user registration
- [ ] Test user login
- [ ] Test all CRUD operations
- [ ] Test file uploads
- [ ] Test payment flows
- [ ] Test email notifications
- [ ] Test on mobile devices
- [ ] Test on different browsers

### Monitoring

- [ ] Set up error tracking (Sentry)
- [ ] Set up analytics (Google Analytics)
- [ ] Set up uptime monitoring
- [ ] Configure alerts for errors
- [ ] Set up performance monitoring

## Monitoring & Maintenance

### Error Tracking with Sentry

1. **Install Sentry**
   ```bash
   npm install @sentry/react
   ```

2. **Configure Sentry**
   ```javascript
   // src/main.jsx
   import * as Sentry from "@sentry/react"

   Sentry.init({
     dsn: "your-sentry-dsn",
     environment: import.meta.env.VITE_APP_ENV,
     integrations: [
       new Sentry.BrowserTracing(),
       new Sentry.Replay()
     ],
     tracesSampleRate: 1.0,
     replaysSessionSampleRate: 0.1,
     replaysOnErrorSampleRate: 1.0
   })
   ```

### Analytics

1. **Google Analytics 4**
   ```bash
   npm install react-ga4
   ```

2. **Configure**
   ```javascript
   import ReactGA from "react-ga4"
   
   ReactGA.initialize("G-XXXXXXXXXX")
   ```

### Uptime Monitoring

Use services like:
- UptimeRobot (free)
- Pingdom
- StatusCake

## Rollback Procedure

If issues are detected in production:

1. **Immediate Rollback**
   ```bash
   # Vercel
   vercel rollback
   
   # Netlify
   netlify rollback
   ```

2. **Investigate Issues**
   - Check error logs
   - Review recent changes
   - Test in staging environment

3. **Fix and Redeploy**
   - Fix the issue
   - Test thoroughly
   - Deploy again

## Continuous Deployment

### GitHub Actions (Recommended)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm run test
      
      - name: Build
        run: npm run build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

## Support & Maintenance

### Regular Tasks

- **Daily**: Monitor error rates and performance
- **Weekly**: Review user feedback and bug reports
- **Monthly**: Update dependencies, security audit
- **Quarterly**: Performance optimization review

### Backup Strategy

- Supabase automatic backups (enabled by default)
- Export critical data weekly
- Store backups in separate location

## Troubleshooting

### Common Issues

1. **White screen after deployment**
   - Check browser console for errors
   - Verify environment variables
   - Check build logs

2. **API calls failing**
   - Verify Supabase URL and key
   - Check CORS settings
   - Verify RLS policies

3. **Slow performance**
   - Check bundle size
   - Verify lazy loading
   - Check database queries

### Getting Help

- Supabase Discord: https://discord.supabase.com
- GitHub Issues: Create issue in your repository
- Documentation: https://supabase.com/docs

---

**Last Updated**: November 2025
