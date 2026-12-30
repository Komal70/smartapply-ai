# SmartApply AI — Cloudflare starter

This is a deployable, single-user job matching and application-preparation starter for Cloudflare Pages + Pages Functions + D1 + R2.

## What works
- Profile and job-preference management
- Resume upload to private R2 bucket
- Job creation/import through the protected API
- Explainable keyword-based resume/job match score
- One-click creation of an application queue for all matching jobs
- Duplicate prevention and application status tracking
- CSV export of application records

## Important limitation
This starter does **not** scrape Naukri or submit applications to Naukri. Do not add scraping or browser automation unless Naukri explicitly authorizes the access and workflow. There is no general public Naukri bulk-apply API assumed here. The “Apply to all” action queues matching jobs and opens the job/application links for the user to complete where needed. CAPTCHA, OTP, employer questions and final submission remain user-controlled. A permitted partner/API integration can be added later behind `functions/lib/job-provider.js`.

## 1. Create Cloudflare resources
Create:
- D1 database named `smartapply-db`
- R2 bucket named `smartapply-resumes`

Apply the database schema:
```bash
npx wrangler d1 execute smartapply-db --remote --file=schema.sql
```

## 2. Configure
Edit `wrangler.toml` and replace `YOUR_D1_DATABASE_ID` with the ID shown by Cloudflare.

Set a strong API token:
```bash
npx wrangler pages secret put ADMIN_TOKEN
```
Enter a long random secret when prompted. Do not commit it to GitHub.

## 3. Deploy
Install Node.js LTS, then:
```bash
npm install
npx wrangler pages project create smartapply-ai
npx wrangler pages deploy public --project-name=smartapply-ai
```
For GitHub auto-deployment, connect this repository to Cloudflare Pages. Build command: `exit 0`; build output directory: `public`. Add the D1 binding `DB` and R2 binding `RESUMES` in Pages > Settings > Functions > Bindings. Add `ADMIN_TOKEN` as a Pages secret for Production and Preview as appropriate.

Alternatively, use Wrangler for local development:
```bash
npm run dev
```
Local D1/R2 bindings may require `wrangler pages dev` configuration.

## 4. Protect the site
Before uploading a real CV, protect the Pages hostname with Cloudflare Access (email one-time PIN / allowlisted email). The API token is an additional application-level guard, not a replacement for Access. Use a private GitHub repository. Do not store Naukri passwords, OTPs or session cookies in this app.

## 5. Use
1. Open the deployed site.
2. Paste the `ADMIN_TOKEN` into the Access Token field.
3. Save your profile and job preferences.
4. Upload your resume.
5. Add/import job records. For now this is manual/API-fed data; connect only an authorized job source.
6. Click **Match jobs**, review scores, then **Queue all matching jobs**.
7. Open each queued job and complete the employer/Naukri application as required.

## Job import API
Send a JSON array to `POST /api/jobs/import`:
```json
[
  {
    "source": "manual",
    "external_id": "company-role-001",
    "title": "PHP Developer",
    "company": "Example Ltd",
    "location": "Hyderabad",
    "description": "CakePHP, PHP, PostgreSQL, REST APIs, 4 years experience",
    "experience_min": 3,
    "experience_max": 6,
    "salary_text": "Negotiable",
    "application_url": "https://example.com/careers/job/123"
  }
]
```
The API is protected by `Authorization: Bearer <ADMIN_TOKEN>`.

## Notes
- Matching is a transparent baseline keyword score, not a guarantee of suitability.
- Resume files are stored in R2; metadata is stored in D1. This starter does not parse PDF/DOCX contents automatically. Enter skills and experience in the profile fields for matching.
- Add a proper resume parser, rate limits, audit logs, retention/deletion controls and a verified job-source integration before production use.
