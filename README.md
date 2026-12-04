# TenantOS – Multi-Tenant SaaS Management Platform

\<p align="center">   \<strong>One Platform. Multiple Businesses. Complete Isolation.\</strong> \</p>

\<p align="center">   A modern, scalable, white-label SaaS platform designed to help multiple organizations manage their operations through a single application with secure tenant isolation, dynamic role-based access control, customizable branding, and usage-based billing. \</p>

---

## 🚀 Project Overview

**TenantOS** is a multi-tenant Business-to-Business (B2B) SaaS platform that allows multiple organizations to use the same application while maintaining independent data, users, permissions, configurations, and branding.

Instead of developing separate applications for every company, TenantOS provides a centralized platform where each organization gets its own secure and customizable workspace.

The platform is designed around tenant isolation, scalable architecture, authentication, dynamic authorization, and subscription management.

## 🎯 Key Features

### 1. Multi-Tenant Architecture

- Supports multiple organizations on a single platform.
- Independent tenant environments.
- Tenant-specific database isolation.
- Secure tenant identification and routing.
- Prevents unauthorized cross-tenant data access.

### 2. Authentication & Security

- Secure user registration and login.
- JWT-based authentication.
- Access token and refresh token support.
- Protected application routes.
- Tenant membership verification.

### 3. Role-Based Access Control (RBAC)

- Dynamic role management.
- Custom roles and permissions.
- Role-based dashboard access.
- Permission-based feature restrictions.
- Organization-level user management.

### 4. White-Label Customization

- Organization-specific branding.
- Custom logos and themes.
- Tenant-specific application appearance.
- Independent organization settings.

### 5. Usage Tracking & Billing

- Tenant-level usage monitoring.
- Usage and subscription management.
- Metered billing architecture.
- Stripe test-mode integration.

### 6. Administration & Monitoring

- Organization dashboard.
- User management.
- Roles and permissions management.
- Audit logs.
- Company settings.
- Profile and security settings.

## 🛠️ Technology Stack

| Layer          | Technologies             |
| -------------- | ------------------------ |
| Frontend       | React.js, Vite           |
| Routing        | React Router             |
| Styling        | Styled Components        |
| Backend        | Node.js, Express.js      |
| Database       | MongoDB                  |
| ODM            | Mongoose                 |
| Authentication | JWT                      |
| Authorization  | Custom RBAC              |
| Payments       | Stripe (Test Mode)       |
| API            | REST API                 |
| Testing        | API and Security Testing |

## 🏗️ System Architecture

TenantOS follows a centralized tenant registry with tenant-specific databases.

**Request lifecycle:**

1. User accesses the application through an organization-specific domain.
2. Backend identifies and validates the tenant.
3. Authentication verifies the user's identity.
4. Membership verification checks whether the user belongs to the tenant.
5. The application selects the corresponding tenant database.
6. RBAC middleware validates user permissions.
7. Authorized requests access tenant-specific resources.
8. The response is returned to the user.

```text
                 TENANTOS PLATFORM
                         |
             +-----------+-----------+
             |           |           |
          Tenant A    Tenant B    Tenant C
             |           |           |
          Users       Users       Users
          Roles       Roles       Roles
          Data        Data        Data
          Branding    Branding    Branding
             |           |           |
             +-----------+-----------+
                         |
                  Backend API
                         |
              Tenant Identification
                         |
                Authentication
                         |
                  RBAC Security
                         |
                Database Routing
                         |
                 MongoDB Storage
```

## 📂 Project Structure

```text
TenantOS/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       │   ├── Register.jsx
│       │   ├── Login.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Users.jsx
│       │   ├── RolesPermissions.jsx
│       │   ├── Branding.jsx
│       │   ├── BillingUsage.jsx
│       │   ├── AuditLogs.jsx
│       │   ├── CompanySettings.jsx
│       │   └── ProfileSecurity.jsx
│       ├── routes/
│       ├── services/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   │   ├── tenantMiddleware.js
│   │   ├── authMiddleware.js
│   │   └── permissionMiddleware.js
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── server.js
│
├── .gitignore
└── README.md
```

*Note: This represents the intended project organization; adjust filenames to match the actual implementation.*

## ⚙️ Installation & Setup

### Prerequisites

- Node.js (v18 or later)
- MongoDB
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/TenantOS.git
cd TenantOS
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/tenantos_master
JWT_SECRET=your_secret_key
JWT_REFRESH_SECRET=your_refresh_secret
STRIPE_SECRET_KEY=your_stripe_test_secret
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend in your browser:

```text
http://localhost:5173
```

## 📊 Main Application Modules

| Module              | Description                           |
| ------------------- | ------------------------------------- |
| Registration        | Create organization and user accounts |
| Login               | Secure user authentication            |
| Dashboard           | Organization overview and analytics   |
| User Management     | Add, update, and manage users         |
| Roles & Permissions | Configure dynamic RBAC                |
| Branding            | Customize organization appearance     |
| Billing & Usage     | Monitor usage and subscriptions       |
| Audit Logs          | Track important system activities     |
| Company Settings    | Manage organization configuration     |
| Profile & Security  | Manage user profile and security      |

## 🔐 Security Considerations

- JWT-based authentication.
- Server-side tenant identification.
- Tenant membership verification.
- Role and permission validation.
- Tenant-specific data isolation.
- Protected API endpoints.
- Cross-tenant access prevention.
- Environment-based secret management.

## 🧪 Testing

The project is designed to support:

- Authentication API testing.
- Tenant isolation testing.
- RBAC permission testing.
- Cross-tenant access testing.
- API validation testing.
- Billing integration testing.

## 🔮 Future Enhancements

- Advanced analytics and reporting.
- Automated subscription management.
- More granular permission controls.
- Custom domain support.
- Email notifications.
- Cloud deployment.
- Advanced audit and monitoring tools.
- Horizontal scaling and performance optimization.

## 💡 Why TenantOS?

Traditional software solutions often require separate deployments for different organizations.

TenantOS addresses this challenge through a shared SaaS platform with independent tenant environments.

It aims to provide:

- Scalability
- Data isolation
- Customization
- Centralized management
- Secure access control
- Reduced infrastructure complexity

## 👨‍💻 Project Information

**Project Name:** TenantOS
**Project Type:** Multi-Tenant B2B SaaS Platform
**Architecture:** Multi-Tenant Architecture
**Development:** Full-Stack Web Development
**Domain:** Software as a Service (SaaS)

---

\<p align="center">
&#x20; \<strong>TenantOS – Powering Multiple Businesses Through One Platform.\</strong>
\</p>
