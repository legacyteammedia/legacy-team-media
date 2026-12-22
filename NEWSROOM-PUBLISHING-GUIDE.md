# Legacy Media Group — Newsroom Operations Guide

## Live newsroom links
- Public website: https://legacyteammedia.github.io/legacy-team-media/
- Newsroom sign-in: https://legacyteammedia.github.io/legacy-team-media/newsroom-app.html
- Contributor applications: https://legacyteammedia.github.io/legacy-team-media/join.html

## Roles and permissions
- **Administrator:** manages contributor accounts and roles, reviews applications, creates and edits stories, and can publish, schedule, archive or delete stories.
- **Editor:** reviews contributor applications and newsroom stories, edits copy and can publish or schedule stories.
- **Reporter:** creates and edits their own drafts, submits stories for review, and responds to editor correction notes. Reporters cannot publish directly.
- Access roles are stored in Supabase Auth app metadata and enforced by database row-level security. Never assign roles through user-editable profile metadata.

## Contributor recruitment
1. Prospective contributors submit the public application form on the Join Us page.
2. Applications are stored privately in the database; only authorised editors and administrators can review them.
3. Use the Applications tab to update status (new, reviewing, shortlisted, accepted or declined) and record internal notes.
4. Use Team Management to invite a contributor or assign an existing account as Reporter or Editor.
5. Do not promise paid employment unless compensation and terms have been approved and communicated in writing. Some opportunities may be voluntary; clarify this before a contributor accepts.

## Publishing workflow
1. A reporter or editor creates a story with headline, category, byline, summary, full copy, image/credit and source links.
2. Reporters save drafts for editorial review. Editors and administrators check facts, names, dates, figures, context, balance, spelling and legal/safety risks.
3. Serious allegations are checked with primary documents and a fair opportunity to respond.
4. The editor confirms image rights, caption and attribution.
5. An editor or administrator publishes only after approval. Published articles are read from the database by the public homepage and article page.
6. Correct errors transparently and update the article when facts change.

## Editorial submission and review workflow

Reporters create stories as drafts and submit completed reports using the **Submit for editorial review** status. Submitted stories move to `in_review` and remain private from the public website. Reporters can view their own submissions; editors and administrators can review all newsroom stories.

Editors and administrators can record feedback in the editorial notes field. If corrections are required, set the story to `needs_revision` and explain the required changes. The reporter can then edit the returned story and submit it again for review. Editors may publish an approved report immediately, schedule it for automatic publication, or archive it. Reporters cannot publish, schedule, archive, or feature stories.

Editorial notes and review metadata are stored with the article. The database policies enforce reporter ownership and prevent reporters from changing a submitted story directly into a published or scheduled state. Only published stories are visible to the public.

## Automatic scheduling
The newsroom now runs an automated publishing job every minute. Stories saved with status `scheduled` and a `published_at` time in the past are automatically changed to `published`; the public homepage and article feed can then display them. The scheduled time is entered in the newsroom using Ghana local time (UTC). Only editors and administrators can schedule stories. Check Supabase Cron job history for `legacy-media-auto-publish` if a scheduled story does not appear. The job should be monitored periodically.

## Newsroom notifications

The newsroom has an in-app **Notifications** tab for every authorised role. Notifications are generated automatically when a reporter submits or resubmits a story for review (administrators and editors are notified), when an editor returns a story for corrections or publishes/schedules it (the story's reporter is notified), and when a new contributor application arrives (administrators and editors are notified). The notification list displays the latest 50 items and shows an unread count. Users can mark individual notifications or all notifications as read. New notifications are delivered live while the newsroom is open through Supabase Realtime; otherwise they appear the next time the user opens or refreshes the newsroom. Notifications are private to each recipient and the client can update only the read timestamp.

These are in-app notifications only. Email, SMS, WhatsApp and push notifications are not configured.

## Newsroom analytics

The **Analytics** tab is available to administrators and editors. It reports total accessible stories, published stories, stories published in the current month, items awaiting review, six-month publication trends, published stories by category, published output by contributor, and counts across the editorial status pipeline. Metrics are calculated from newsroom article records and follow the signed-in user's database permissions. The dashboard currently measures editorial production, not website visitors, unique readers, page views, or advertising performance. It displays up to the latest 1,000 accessible article records for breakdowns; the total story count is shown separately.

## Categories
Political, Economic, Business, Investigation, International, Sports and Entertainment. Additional categories can be introduced through the category-management workflow when available.

## Story template
- Headline: specific, accurate and not sensationalised.
- Summary: 1–2 sentences explaining the central development.
- Dateline: place and date where relevant.
- Lead: the most important verified information.
- Body: context, evidence, attributed comments, response from affected parties and implications.
- Sources: reliable primary sources first; link documents and statements where possible.
- Author/editor: real names or approved newsroom bylines only.
- Image: licensed/owned image with accurate caption and credit.
- Status: draft / in review / needs revision / scheduled / published / archived.

## Non-negotiable editorial rules
- Never invent or embellish facts, quotes, sources, statistics or eyewitness accounts.
- Never publish AI-generated text or images as verified reporting without human fact-checking and appropriate disclosure.
- Distinguish allegation, opinion and established fact.
- Label paid content and protect editorial independence.
- Do not publish private personal information without a clear public-interest justification and editorial approval.
- Do not publish a story solely to meet a posting schedule.

## Security and privacy
- Never share administrator passwords, Supabase service-role keys or private access tokens.
- Use individual accounts; do not share one newsroom login with reporters.
- Applicant details are confidential recruitment information. Do not export or share them outside authorised hiring/review work.
- Review access when a contributor leaves the organisation.
- Leaked-password protection is currently flagged as disabled in Supabase Auth and should be enabled in the project security settings.

## Current limitations
- The newsroom analytics dashboard now includes editorial output and first-party audience page-view and share-action aggregates. Audience figures begin accumulating after tracking deployment and are not historical.
- Notifications currently appear inside the newsroom only; external email, SMS, WhatsApp and push delivery are not configured.
- The advertising page accepts private advertiser enquiries, which are reviewed in the newsroom commercial pipeline. Enquiry submissions do not create confirmed bookings. Sponsored articles can be classified by editors and administrators and require a sponsor name plus a public disclosure. No online payment processing, automatic ad serving, Google AdSense integration or paid membership is active.
- Official public contact details and formal registration details still need to be supplied before launch.


## Audience discovery and sharing

The public homepage now has a search-focused description, canonical URL, index/follow directives and Open Graph website metadata. Public story cards link to the article slug where available and fall back to the article ID when a story has no slug.

Article pages add an estimated reading time, share links for WhatsApp, Facebook and X, a copy-link action, related published stories, a canonical URL, and NewsArticle structured data. Metadata is updated from the published article record in the browser. Search engines that render JavaScript may process these updates; some social preview crawlers do not execute page JavaScript, so fully unique per-story social preview cards are not guaranteed on this static GitHub Pages setup.

The sitemap generator runs during deployment and hourly. It reads only published, already-due stories through the public Supabase policy and adds their article URLs to the sitemap. The generator uses the public publishable key only; no service-role or secret key is included. The static sitemap and robots.txt remain available at the site root.

These discovery features do not guarantee search ranking, audience growth or traffic. Submit the sitemap in Google Search Console and Bing Webmaster Tools once the organisation has verified ownership of the site. Visitor analytics and newsletter delivery remain separate future integrations.


## Audience measurement

The public homepage and article pages load `audience-analytics.js`, which records privacy-minimised page-view events in Supabase. The browser uses a random session identifier stored in session storage, not a persistent cross-visit identifier. It records the page path and, when available, only the hostname of an external referrer. Same-page reloads are debounced for 30 seconds per browser-tab session. The analytics table does not store names, email addresses, full referrer URLs, query parameters or IP addresses.

The `audience_page_views` table has Row Level Security enabled. Public visitors may insert constrained page-view rows but cannot read, update or delete them. Only authenticated newsroom users whose trusted app metadata role is admin or editor can read the analytics views. The audience dashboard in the newsroom displays page views, approximate tab sessions, daily activity, popular pages and referral hostnames for the last 30 days.

Session counts are approximate browser-tab sessions, not verified unique people. This is a first-party baseline and not a replacement for a specialist analytics platform. The analytics feature is not intended for advertising attribution or demographic profiling. Infrastructure providers may independently process request logs under their own service terms.


Story engagement is also measured at a coarse level: clicks on WhatsApp, Facebook, X and copy-link controls are counted by action type and browser-tab session. The content of a shared message is not collected. The newsroom audience panel displays aggregate share actions for the last 30 days.


## Advertising enquiries and sponsored content

The public advertising page submits campaign enquiries to `public.advertising_enquiries`. Public visitors can insert a consented enquiry but cannot read, update or delete enquiries. Only authenticated newsroom users with trusted `app_metadata.role` values of `admin` or `editor` can read and update the commercial pipeline. New submissions create in-app notifications for administrators and editors.

Commercial statuses are `new`, `contacted`, `negotiating`, `accepted` and `declined`. Internal notes are private to authorised newsroom staff. A submitted enquiry is not a confirmed booking; agree scope, deliverables, price, schedule and payment terms separately.

Articles default to `content_type = editorial`. Editors and administrators may classify content as `sponsored`, but a sponsor name and public disclosure are mandatory. The public article page displays a prominent sponsored-content disclosure. Reporters cannot change the content classification. Payment or sponsorship must never determine independent editorial conclusions, and paid promotion must not be presented as independent reporting.

No payment processor, ad-serving network or AdSense account is connected. Advertising inventory is not sold automatically, and no third-party ads are displayed by this release.


## Campaign payment tracking

The commercial enquiry dashboard includes internal payment-record fields: agreed campaign price in Ghana cedis, amount received, calculated outstanding balance, payment status (`not_quoted`, `unpaid`, `partially_paid`, `paid`, or `refunded`), and an optional receipt or transaction reference. Only authorised editors and administrators can view or update these records. The database checks that payment status agrees with the entered amounts. For a refund, retain the original amount received and mark the record refunded; maintain the refund evidence in the internal reference/notes.

This is a manual bookkeeping status only. No payment gateway, mobile-money checkout, card processing, webhook or automatic bank reconciliation is connected. Staff must verify a payment independently before marking it paid. Never store card numbers, PINs, passwords or mobile-money wallet credentials in newsroom notes.


## Reader discovery updates (Phase 8)

The homepage story finder searches published story headlines, summaries, article text and categories, with category filters and a live result count. Live database stories take precedence over duplicate fallback-feed entries. Sponsored stories carry a visible label on homepage cards and on article pages. Article recommendations prioritise stories from the same category and fall back to recent published stories when needed. The homepage navigation includes an accessible mobile menu.


## Platform security and reliability review (Phase 10)

A database security review confirmed that Row Level Security is enabled on all nine public-schema tables currently used by the platform: articles, categories, profiles, contributor applications, newsroom notifications, advertising enquiries, audience page views, audience engagement events and the newsroom audit log. Existing staff authorization uses trusted Supabase `app_metadata` role claims; public access to private newsroom records remains restricted by the table policies. Two partial indexes were added for the nullable `reviewed_by` foreign-key columns on articles and contributor applications to support review-related lookups and foreign-key maintenance.

The Supabase Security Advisor still reports that leaked-password protection is disabled. This is an Auth project setting that must be enabled in the Supabase Dashboard under Authentication settings / Password Security; it cannot be safely changed through ordinary SQL. Enable the option that checks new passwords against known compromised passwords, then rerun the Security Advisor. Until that is done, this finding remains open. The RLS initialization-plan notices identified in the first review were resolved by moving JWT evaluation into scalar subqueries in the affected policies. The remaining Performance Advisor notice concerns multiple permissive policies that intentionally separate public, editor and reporter access; do not merge them without a policy-by-policy security review. Unused-index notices should not prompt index removal without workload evidence.


## Editorial activity log (Phase 11)

The newsroom includes a restricted **Activity log** for administrators and editors. Database triggers record creation, deletion and material updates to stories, contributor applications and advertising enquiries. The log records the acting account's trusted role claim, record type and ID, action, timestamp and a limited summary of changed fields.

The log deliberately excludes article body text, applicant names/contact details, private application notes, advertiser contact details and internal commercial notes. For advertising enquiries it records pipeline and payment-status changes, not payment credentials or receipt contents. Only authenticated administrators and editors can read the log. The log is generated by database triggers and cannot be edited through the newsroom interface. It displays the latest 100 events.



The Phase 11 activity-log read policy also uses a scalar JWT subquery. The audit table has RLS enabled, no anonymous read privilege, one staff-only read policy and three database triggers. A create/update/delete test was completed and all temporary test records were removed.


## Final platform readiness (Phase 12)

The final readiness review reconfirmed that all nine public-schema tables have Row Level Security enabled, the automatic publishing cron job is active (every minute), the latest Phase 11 website deployment completed successfully, and the newsroom audit log is restricted to authenticated staff. The audit log now has indexes for its creation timestamp, entity lookup and nullable actor foreign key.

Public article access is column-restricted as an additional privacy safeguard. Anonymous visitors can read the published-story fields needed by the public homepage and article page, including sponsorship disclosures, but cannot read internal editorial notes, author account IDs, reviewer IDs or review timestamps. Authenticated newsroom users retain the full article fields required for editorial work. The contributor application insert policy also checks that public submissions use the initial `new` status and leave review metadata and administrator notes empty.

The final live database inventory currently contains seven categories but no article records, contributor applications, advertising enquiries or audit events. There are no scheduled stories waiting to publish. This is a clean starting database, not evidence that the public newsroom has completed an end-to-end editorial launch test. Before announcing a public news launch, publish and verify the first fact-checked stories, confirm the organisation's official contact details and test the contributor and advertising forms through the public website.

The Supabase Security Advisor continues to flag **Leaked Password Protection Disabled**. This is still an outstanding Auth dashboard setting; a password-change or password-strength setting is not sufficient. Enable the compromised-password check in Supabase Auth password security settings and rerun the Security Advisor. The remaining Performance Advisor notices include multiple permissive policies that preserve distinct public, reporter and editor permissions, plus indexes that have not yet been exercised by production traffic. Do not remove those indexes or merge those policies without evidence and a separate security review.

Payments remain manual records only; no payment processor is connected. Unique per-story social preview metadata is still generated in the browser, so some social crawlers may not show the correct story-specific preview. The website deployment workflow validates scripts and publishes the static site, but a real signed-in browser test of every newsroom role and mobile device remains a launch-day operational check.


## Phase 13 — Reader community and social-style engagement

The public article experience now includes a member community area inspired by familiar social platforms while preserving Legacy Media Group's editorial authority.

- Readers can create free accounts or sign in using Supabase Auth.
- Members can like published articles. A member can add or remove their own like; the database prevents duplicate likes per member and article.
- Members can submit comments of up to 1,200 characters. New comments are saved as `pending` and are not publicly visible until approved.
- Public visitors can read approved comments and see like totals. Public access does not expose member account IDs or comment moderation metadata.
- Administrators and editors have a Community moderation tab in the newsroom. They can review pending comments, approve, reject or delete them.
- Reporter and public member accounts cannot moderate comments or publish articles.
- Reader display names and comment text are shown to staff for moderation. Do not include private or sensitive information in comments.
- Account sign-up may require email confirmation depending on the Supabase Auth email configuration. Password guidance in the public form is at least 12 characters.
- RLS is enabled on `article_likes` and `article_comments`. Likes and comments are linked to published articles; comments are restricted to approved public reads and owner/staff review.
- The homepage feed cards now use a social-style post layout and invite readers to open stories and join the discussion.

**Operational note:** The live comment flow requires a real published article and a member account. Test sign-up, email confirmation, like/unlike, comment submission, and staff moderation in the browser before promoting the community features. No public member-created news posts, profile-following system, direct messages, or video reels are enabled in this first community release.
