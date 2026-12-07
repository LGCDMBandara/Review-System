# Review Management System

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Firebase Firestore and Authentication · jsPDF · Lucide icons

| URL | Who | What |
| --- | --- | --- |
| `/` | Everyone | Review submission form (English and Sinhala labels) |
| `/admin/login` | Admins | Email and password sign-in |
| `/admin/dashboard` | Admins | Reviews, search, filters, PDF export |

## Setup

You need **Node.js 20.9 or newer** and a Google account.

### 1. Install

```bash
npm install
```

### 2. Create the Firebase project

In the [Firebase Console](https://console.firebase.google.com):

1. **Add project.**
2. **Project settings → General → Your apps → Web (`</>`)**. Register the app and keep the config values shown.
3. **Firestore Database → Create database**. Keep the database ID `(default)`, choose **production mode**, and pick a nearby region such as `asia-south1` (Mumbai). The region cannot be changed later.
4. **Authentication → Get started → Sign-in method → Email/Password → Enable.**

### 3. Add your keys

```bash
cp .env.local.example .env.local      # Windows: copy .env.local.example .env.local
```

Fill in the values from step 2.

### 4. Publish the security rules

```bash
npx firebase-tools login
npx firebase-tools use --add          # select your project
npm run deploy:rules
```

Or paste the contents of `firestore.rules` into **Firestore Database → Rules** and click **Publish**.

### 5. Create the first admin

1. **Authentication → Users → Add user.** Enter an email and a strong password. Copy the **User UID**.
2. **Firestore Database → Data → Start collection.** Collection ID: `admins`. Document ID: **the User UID**. Add any field, for example `email` (string).

Both parts are required. A login without an `admins` document is rejected. To remove an admin, delete that document.

### 6. Run

```bash
npm run dev          # http://localhost:3000
```

## Deploy

The easiest host is [Vercel](https://vercel.com): push the project to a Git repository, import it, add the variables from `.env.local` under **Settings → Environment Variables**, and deploy. Redeploy after changing any variable.

For your own server: `npm run build && npm start`.

## Check the security rules before going live

Use **Firestore Database → Rules → Rules Playground**:

| Request (not signed in) | Expected |
| --- | --- |
| get `/reviews/test` | Denied |
| delete `/reviews/test` | Denied |
| get `/admins/test` | Denied |

Then, in the running app, submit a review (should succeed) and sign in as admin (should list it).

## Spam protection (recommended)

The form is public by design, so a script could send many fake reviews. The rules limit the shape and size of each one, but not the number. To block most automated abuse, turn on **App Check**:

1. In Google Cloud, create a **reCAPTCHA Enterprise** website key for your domain.
2. Firebase Console → **App Check → Apps**: register the web app with that key.
3. Set `NEXT_PUBLIC_RECAPTCHA_ENTERPRISE_SITE_KEY` and redeploy.
4. After App Check metrics show your traffic as verified, click **Enforce** for Firestore.

Add `localhost` to the key's domains if you want to test locally after enforcing.

## Database structure

```
reviews/{autoId}
  name        string      1–100 characters
  epfNumber   string      A–Z, 0–9, "/" or "-", up to 15
  reviewType  string      "Good" | "Bad"
  shift       string      "morning" (06:00–14:00) | "evening" (14:00–22:00)
  comment     string      up to 1000 characters
  createdAt   timestamp   set by the Firebase server

admins/{userUID}
  email       string      for your reference only
```

No custom indexes are needed.

| Action on `reviews` | Public | Admin |
| --- | --- | --- |
| Create (validated) | Yes | Yes |
| Read | No | Yes |
| Update or delete | No | No |

You can still delete records by hand in the Firebase Console.

## Project structure

```
├── .env.local.example
├── .gitignore
├── firebase.json
├── firestore.rules
├── next.config.ts
├── package.json
├── postcss.config.mjs            Tailwind plugin
├── tsconfig.json
└── src
    ├── app
    │   ├── globals.css           Tailwind theme (colours, fonts, shared classes)
    │   ├── icon.svg
    │   ├── layout.tsx
    │   ├── not-found.tsx
    │   ├── page.tsx              Public form page
    │   └── admin
    │       ├── layout.tsx        Auth provider
    │       ├── page.tsx          Redirects to the dashboard
    │       ├── login/page.tsx
    │       └── dashboard/page.tsx
    ├── components
    │   ├── FormField.tsx
    │   ├── ReviewForm.tsx
    │   ├── SetupNotice.tsx
    │   ├── SuccessModal.tsx
    │   ├── Toast.tsx
    │   └── admin
    │       ├── AdminShell.tsx    Sidebar and mobile menu
    │       ├── Dashboard.tsx
    │       ├── FiltersBar.tsx
    │       ├── Pagination.tsx
    │       ├── ReviewTypeBadge.tsx
    │       ├── ReviewsTable.tsx  Table on wide screens, cards on smaller ones
    │       └── StatsCards.tsx
    ├── hooks
    │   ├── useAuth.tsx
    │   └── useReviews.ts
    ├── lib
    │   ├── dates.ts
    │   ├── filters.ts
    │   ├── firebase.ts
    │   ├── pdf.ts
    │   ├── reviews.ts            All Firestore reads and writes
    │   └── validation.ts
    └── types/review.ts
```

Tailwind CSS 4 is configured in `src/app/globals.css`, so there is no `tailwind.config.js`.

## Good to know

- **Time zone:** dates are shown and filtered in Sri Lanka time (`src/lib/dates.ts`).
- **Sinhala in PDFs:** jsPDF cannot shape Sinhala, so Sinhala cells are drawn as high-resolution images. They print correctly but their text cannot be searched or copied.
- **Large volumes:** the dashboard loads every review so that search can match partial names. Each load and each export reads all documents, which counts against your Firestore quota. Beyond a few thousand records, add a date-range limit to the query.
- **EPF numbers are not verified** against an employee list, so anyone can type any name or number.
- **Sessions:** admin sign-in ends when the browser tab is closed.
- **`npm audit`:** at the time of writing it reports `@grpc/grpc-js` inside the Firebase SDK. Firestore uses it only in Node.js, not in the browser, where this app runs it. Do not run `npm audit fix --force`, which downgrades Firebase to an old major version. Update `firebase` when a fixed release is out.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "Firebase is not configured" | Check `.env.local`, then restart `npm run dev` |
| Submit fails | Publish the rules (step 4) and confirm the database exists |
| "This account does not have admin access" | The `admins` document ID must exactly equal the User UID |
| Submit fails after enabling App Check | Check the site key and its allowed domains |
