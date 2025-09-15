# Multi-Tenant SaaS Notes Application

A secure, multi-tenant notes application built with Next.js, PostgreSQL, and deployed on Vercel.

## Features

- Multi-tenancy with strict data isolation
- JWT-based authentication
- Role-based access control (Admin/Member)
- Subscription plans (Free/Pro) with feature gating
- Complete CRUD operations for notes
- Responsive frontend built with Next.js

## Multi-Tenancy Approach

This application uses a **shared schema with tenant_id column** approach:

- All tenants share the same database and tables
- Each row in tenant-specific tables includes a `tenantId` column
- All database queries include a `tenantId` filter to ensure data isolation
- This approach provides a good balance between isolation and operational efficiency

## Test Accounts

The following test accounts are available (all with password: `password`):

- Admin: admin@acme.test (Acme tenant)
- Member: user@acme.test (Acme tenant) 
- Admin: admin@globex.test (Globex tenant)
- Member: user@globex.test (Globex tenant)

## API Endpoints

- `GET /health` - Health check endpoint
- `GET/POST /api/notes` - List and create notes
- `GET/PUT/DELETE /api/notes/:id` - Read, update, and delete notes
- `POST /api/tenants/:slug/upgrade` - Upgrade tenant to Pro plan (Admin only)

## Local Development

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables in `.env.local`
4. Initialize database: `npm run db:push`
5. Seed test data: `npm run db:seed`
6. Run development server: `npm run dev`

## Deployment

1. Push code to GitHub repository
2. Connect repository to Vercel
3. Configure environment variables in Vercel dashboard
4. Deploy application

## Technology Stack

- Frontend: Next.js with React
- Backend: Next.js API Routes
- Database: PostgreSQL with Prisma ORM
- Authentication: NextAuth.js with JWT
- Deployment: Vercel
