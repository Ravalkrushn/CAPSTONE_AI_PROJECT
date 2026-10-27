# UrbanPulse AI authentication setup

## 1. Database

The backend uses MongoDB through Mongoose. With MongoDB running locally, the
database in Compass will be created automatically when the first document is
inserted.

Copy the template to the environment file, then replace `JWT_SECRET` and
`ADMIN_PASSWORD` with locally managed secrets:

```powershell
Copy-Item backend\.env.example backend\.env
notepad backend\.env
```

The default URI points to `data_base` in local MongoDB. The public
registration endpoint always creates a `CITIZEN`; it never accepts a role.

## 2. Start the applications

```powershell
cd backend
npm run seed:admin
npm run dev
```

In another terminal:

```powershell
npm run dev
```

The browser client uses `http://localhost:5000/api` by default. Set
`VITE_API_URL` when the API is hosted elsewhere.

## 3. Authentication behavior

- Login uses an HttpOnly, SameSite cookie containing a short-lived JWT.
- The backend reads the role from MySQL and chooses the redirect; frontend role
  values are never trusted for authorization.
- Passwords and reset tokens are stored only as hashes.
- Password changes increment `session_version`, invalidating existing sessions.
- Forgot-password responses are intentionally identical for known and unknown
  email addresses. In development, the raw reset token is available only in
  the `X-Development-Reset-Token` response header for local testing; this
  behavior is disabled in production.
- `npm run seed:admin` is idempotent and never overwrites an existing admin
  password.

## 4. API smoke tests

```powershell
Invoke-RestMethod http://localhost:5000/api/health
Invoke-RestMethod http://localhost:5000/api/auth/register -Method Post -ContentType 'application/json' -Body '{"fullName":"Asha Rao","email":"asha@example.com","mobile":"9876543210","password":"SecurePass1","confirmPassword":"SecurePass1","acceptTerms":true}'
```

Exercise login, logout, reset-token expiry/reuse, disabled accounts, and
protected routes with a cookie-aware API client such as Postman.
