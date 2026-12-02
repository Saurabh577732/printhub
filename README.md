# PrintHub: online printing business (MERN)

Customers upload documents, books, photos and certificates, see an exact price, pay (Razorpay) and track the order.
Staff manage orders, prices, services, coupons, payments, refunds and reports. A Super Admin manages admin accounts.

```
printhub/
├── client/   React + Vite + Tailwind (port 5173)
└── server/   Express + MongoDB (port 5000)
```

## 1. Install (Windows)

Install these once: **Node.js 20 or newer** (nodejs.org) and either **MongoDB Community** (local) or a free **MongoDB Atlas** cluster.

Open **PowerShell** in the `printhub` folder.

### MongoDB
- **Local:** install MongoDB Community Server and tick "Install as a Service". Then your connection string is `mongodb://127.0.0.1:27017/printhub`.
- **Atlas:** create a free cluster, add a database user, allow your IP under Network Access, click Connect > Drivers and copy the string. Put your database name before the `?`, e.g. `mongodb+srv://user:pass@cluster0.xxxx.mongodb.net/printhub?retryWrites=true&w=majority`.

### Backend
```powershell
cd server
npm install
copy .env.example .env
notepad .env
```
In `.env` set at least: `MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (any two long random strings), and the `SUPERADMIN_*` values.
Create random secrets with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

```powershell
npm run seed                # sample services, prices, coupons, demo customer
npm run create-superadmin   # creates the first Super Admin from .env
npm run dev                 # API on http://localhost:5000
```

### Frontend (second PowerShell window)
```powershell
cd client
npm install
npm run dev                 # http://localhost:5173
```
The dev server forwards `/api` to port 5000, so cookies work without extra setup.

### Razorpay test keys (for online payment)
Sign up at razorpay.com, switch the dashboard to **Test Mode**, open Settings > API Keys > Generate Key. Put `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `server/.env` and restart the server. Without keys, everything works except online payment (COD and pay-at-store still work).

### Email
Leave `SMTP_HOST` empty and emails are printed in the server console (reset links appear there). For real email add SMTP details (Gmail needs an app password).

## 2. Logins

| Role | URL | Login |
|---|---|---|
| Customer | /login | `customer@printhub.local` / `Customer@123` (from seed), or register |
| Super Admin | /admin/login | the `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` you set |
| Admin | /admin/login | created by the Super Admin under Admin management |

Change the Super Admin password after first login by editing `.env` and using a new account, or reset it with the forgot-password flow.

## 3. Test the whole flow

1. **Register/login.** Open `/register`, create an account, refresh the page: you stay logged in.
2. **Upload.** Go to Upload documents, drop a PDF (page count appears automatically). Try a `.exe` renamed to `.pdf`: it is rejected.
3. **Configure.** Click Choose print options, change size/colour/sides/binding/copies and watch the price change. Add to cart.
4. **Coupon and checkout.** In Checkout apply `WELCOME10`. Choose pickup + pay at store (no Razorpay needed), place the order.
5. **Online payment.** Choose Pay online. In the Razorpay window use UPI `success@razorpay`, or card `4111 1111 1111 1111`, any future expiry, any CVV. The order moves to Payment Confirmed.
6. **Admin.** Log in at `/admin/login`. Open Orders, click "Mark: Order Accepted" and onward. The customer's tracking page updates and an email is sent.
7. **Refund.** Admin > Payments > Refund on the paid order.
8. **Admins.** As Super Admin create an admin with only "Manage orders". Log in as that admin: only Orders and Support appear, and the API returns 403 for other areas.
9. **Unit tests (no database needed):** `cd server && npm test`.

## 4. How it fits together

- **Auth:** 15-minute access token + 7-day refresh token in HTTP-only cookies. The client refreshes silently and restores the session on page load.
- **Prices:** `Pricing` (per printed side) and `WebsiteSettings.pricing` (binding, lamination, packaging, delivery, tax, double-sided discount). All editable in the admin panel. The server alone calculates totals (`server/services/priceService.js`).
  `Printing = price per side x pages x copies` (minus the double-sided discount); `Binding = per copy`; `Lamination = per page x copies`; then coupon discount, packaging, delivery (free above a threshold), tax.
- **Files:** stored in `server/uploads` under random names, never served statically. Downloads go through `/api/files/:id/download`, which checks that you own the file or are staff with MANAGE_ORDERS (and logs staff downloads). Type is checked by extension, MIME type and file signature. Set `SCAN_COMMAND` to run an antivirus (for example ClamAV: `clamscan --no-summary {file}`). Files are deleted automatically after the retention period (default 30 days).
- **Permissions:** `MANAGE_ORDERS, MANAGE_CUSTOMERS, MANAGE_PRICING, MANAGE_PAYMENTS, MANAGE_SERVICES, VIEW_REPORTS, MANAGE_ADMINS`. Every admin route checks one on the server; the Super Admin has all. Admin accounts are managed only by the Super Admin.
- **Payments:** the server creates the Razorpay order from the stored order total, and confirms payment only after verifying the HMAC signature. Card details never touch this app.

## 5. Troubleshooting

| Problem | Fix |
|---|---|
| `Missing environment variables` | You did not create `server/.env` from `.env.example`. |
| `Could not connect to MongoDB` | Local: start the "MongoDB" Windows service. Atlas: allow your IP, check user/password (URL-encode special characters). |
| Login works but refreshing logs you out | Open the site via `http://localhost:5173`, not by IP; keep `CLIENT_URL` equal to that address. |
| `Online payment is not configured` | Add Razorpay test keys to `.env` and restart the server. |
| No price shows on Configure | No price exists for that size/paper/colour. Add it in Admin > Pricing (names must match the service exactly). |
| Port already in use | Change `PORT` in `server/.env` and the proxy target in `client/vite.config.js`. |
| Word file shows "Pages in this file" box | Expected. Only PDFs and images are counted automatically. |
| PowerShell blocks npm | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once. |

## 6. Deployment

- **Database:** MongoDB Atlas.
- **API:** any Node host (Render, Railway, a VPS). Set `NODE_ENV=production`, all `.env` values, and `CLIENT_URL` to your site URL. Uploaded files live on local disk, so use a host with a persistent disk (or add object storage before scaling to several servers).
- **Frontend:** `cd client && npm run build`, host the `dist` folder (Netlify, Vercel, Nginx). Set `VITE_API_URL=https://your-api.example.com/api` before building. Cookies use `SameSite=None; Secure` in production, so both sites need HTTPS. Serving both under one domain (Nginx proxying `/api`) is simplest.
- Switch Razorpay to live keys only after completing their KYC.
- Back up MongoDB and `server/uploads`.

## 7. Known limits (be aware before going live)

- Razorpay webhooks are not implemented: if a customer closes the browser right after paying, the payment is not auto-confirmed. Add a webhook (`payment.captured`) for production.
- Word (.doc/.docx) pages are entered by the customer. Convert server-side with LibreOffice if you want automatic counts.
- Privacy and Terms pages contain sample text. Have them reviewed.
- Cloudinary is not wired in; storage is local disk.
- This codebase was syntax-checked, but not run end-to-end against a live MongoDB and Razorpay in the environment where it was generated. Follow the test steps above after installing.
