# Production and security engineering

## Header

**Governs:** backend architecture, authentication and access control, application security, secrets and privacy, data integrity, resilience and scaling, observability, delivery, and engineering quality. It holds the full-stack technology map and the 106-item production-readiness checklist.

**Loaded when:** the request or repository involves APIs, auth, login, databases, infrastructure, deployment, payments, user data, scaling, a production launch or an audit. It is also loaded whenever a project touches authentication, user data or payments, or is heading to production, even if the request was only about the UI.

**How the supervisor uses it:** in planning, to write the threat model, the security requirements and the gates. In dispatch, by pasting the worker injection block into every backend, infrastructure and data brief, plus the full entries for the checklist items that workstream touches. In verification, by running the fast audit first, then evaluating every relevant checklist item with evidence.

Every item is evaluated when relevant. Security gates are never skipped on quickly built "vibe-coded" apps. Those are exactly the projects where the gates below were never run.

## Contents

1. Part 1: Full-stack technology reference map
2. Part 2: The production-readiness checklist (106 items)
   - 1. Auth & Access Control (16)
   - 2. Application Security & OWASP Defense (17)
   - 3. Secrets, Cryptography & Privacy (10)
   - 4. Database & Data Integrity (13)
   - 5. Resilience, Networking & Scaling (20)
   - 6. Observability, Ops & Delivery (18)
   - 7. Quality, Performance & Craft (12)
3. Part 3: Audit mechanics
4. Budgets and constraints
5. Gates
6. Worker injection block

---

## Part 1: Full-stack technology reference map

- **Frontend:** HTML5, CSS3, JavaScript/TypeScript. Frameworks: React, Vue, Next.js. UI and styling: shadcn/ui, Tailwind CSS, Bootstrap.
- **Backend:** Node.js, Python, TypeScript, PHP, Java.
- **Databases:** PostgreSQL, MySQL, MongoDB.
- **APIs:** REST, GraphQL.

This is a reference map, not a mandate. Match the project's existing stack. When choosing fresh, justify each choice in one line (what it is good at for this project, and what it beat). Do not introduce a second framework, database or API style into a project that already has one unless the plan states why.

---

## Part 2: The production-readiness checklist (106 items)

Every entry has the same four fields: what it is, what good looks like, how to verify it, and the typical failure in fast-built apps.

### 1. Auth & Access Control (16)

#### 1.1 Authentication
- **What it is:** proving who a user or service is before granting any access.
- **What good looks like:** handled by a maintained library or identity provider, not hand-rolled. Every non-public route checks the session on the server. Login returns the same message for an unknown user and a wrong password.
- **How to verify:** request each protected route with no credentials and with an expired credential and expect 401. Confirm the login response and timing do not reveal whether an account exists.
- **Typical failure:** auth is checked only in the client (a hidden button or a route guard) while the API route itself is open.

#### 1.2 Authorization
- **What it is:** deciding what an authenticated identity may do to which resource.
- **What good looks like:** enforced on the server for every request, at the level of the individual record, default deny, in one central policy layer.
- **How to verify:** with two accounts, attempt every read and write of A's resources as B and expect 403 or 404. Call admin endpoints as a lower role.
- **Typical failure:** checking "is logged in" but not "owns this record", or trusting a role or user ID sent by the client.

#### 1.3 Session Management
- **What it is:** creating, maintaining and ending the authenticated state between requests.
- **What good looks like:** random server-issued identifiers of at least 128 bits, rotated on login and on privilege change. Idle and absolute timeouts. Logout and password change invalidate sessions on the server. Users can see and revoke their sessions.
- **How to verify:** log out, replay the old cookie or token and expect 401. Change the password and confirm other sessions end. Confirm the session ID changes at login.
- **Typical failure:** a long-lived token in `localStorage` with no revocation, and a logout that only clears client state.

#### 1.4 Two-Factor Authentication (2FA)
- **What it is:** a second proof of identity beyond the password.
- **What good looks like:** TOTP or WebAuthn offered, with SMS only as a fallback. Enforced for admins. Recovery codes are single-use and stored hashed. The second factor is rate limited and verified on the server before the session is fully granted.
- **How to verify:** complete the password step, then call authenticated endpoints without the second factor and expect denial. Confirm guessing the 6-digit code is blocked after a few attempts. Confirm a recovery code works once.
- **Typical failure:** the 2FA screen is a client-side gate while the session is already fully valid after the password step.

#### 1.5 Magic Links
- **What it is:** passwordless sign-in through a single-use link sent by email.
- **What good looks like:** a random token of at least 128 bits, stored hashed, single use, expiring in 10 to 15 minutes, bound to the requesting email. The response is identical whether or not the email exists. The request endpoint is rate limited.
- **How to verify:** reuse a link and expect rejection. Use one after expiry and expect rejection. Confirm the database stores a hash, not the token.
- **Typical failure:** tokens that never expire or can be reused, or tokens that leak through logs or the `Referer` header.

#### 1.6 Passkeys
- **What it is:** phishing-resistant sign-in using WebAuthn public-key credentials bound to the site's origin.
- **What good looks like:** implemented with a maintained WebAuthn library. The challenge is random, single-use and verified on the server together with the origin and relying-party ID. Several passkeys per account are allowed. There is a recovery path that does not undo the security.
- **How to verify:** replay a previous assertion and expect rejection. Attempt sign-in from a different origin and expect failure. Remove a passkey and confirm it no longer signs in.
- **Typical failure:** skipping challenge or origin verification, or offering no fallback so a lost device locks the user out.

#### 1.7 Single Sign-On (SSO)
- **What it is:** delegating authentication to an identity provider through OIDC or SAML.
- **What good looks like:** a certified library. Issuer, audience, signature, expiry, nonce and state are all validated. Redirect URIs match exactly. Authorization code flow with PKCE. Account linking requires an email the provider has verified. Removing a user at the provider removes access.
- **How to verify:** tamper with the token signature or audience and expect rejection. Alter `state` and expect rejection. Disable the user at the provider and confirm access ends.
- **Typical failure:** not validating `state` or nonce, or auto-linking accounts by an unverified email, which allows account takeover.

#### 1.8 Role-Based Access Control (RBAC)
- **What it is:** granting permissions through roles assigned to users.
- **What good looks like:** roles and permissions defined in one place on the server. Code checks permissions, not role names scattered through handlers. The default role is the least privileged. Role changes are audited and take effect immediately.
- **How to verify:** run a matrix test of every role against every endpoint and compare with the expected allow or deny. Try to set your own role through a profile update and expect rejection.
- **Typical failure:** the role lives in a client-editable field or in a token claim that is never rechecked.

#### 1.9 Row-Level Security (RLS)
- **What it is:** database policies that restrict which rows a given user can read or write.
- **What good looks like:** enabled on every table reachable from a client-facing API, with policies for select, insert, update and delete, tested while signed in as a different user. The service-role key never ships to the client.
- **How to verify:** list tables with RLS disabled (in PostgreSQL, query `pg_tables.rowsecurity`). With user B's token, query A's rows through the client API and expect zero rows. Attempt an insert carrying another user's ID and expect rejection.
- **Typical failure:** RLS left off, or a policy of `true`, on tables exposed through a public client key, so anyone can read the whole table.

#### 1.10 Principle of Least Privilege
- **What it is:** each user, service and credential has only the access it needs.
- **What good looks like:** the application's database user cannot alter the schema or reach other databases. Credentials are separate per service and per environment. Cloud roles are scoped to named resources. Admin access is time-bound. No shared root accounts.
- **How to verify:** list the permissions of the application's database role and cloud roles and look for wildcards, superuser or owner. Confirm production credentials do not work from development machines.
- **Typical failure:** the application connects as the database superuser, or one all-powerful API key is used everywhere.

#### 1.11 Password Reset Flows
- **What it is:** recovering access when a password is forgotten.
- **What good looks like:** a single-use, random, hashed token that expires within about an hour. The same response for known and unknown emails. A reset invalidates existing sessions and other reset tokens and notifies the user. The endpoint is rate limited. No security questions.
- **How to verify:** reuse a token and expect rejection. Use an expired token and expect rejection. Confirm sessions end after a reset. Send a manipulated `Host` header and confirm the link's domain does not change.
- **Typical failure:** the reset link is built from the request's `Host` header, or the token is returned in the API response.

#### 1.12 Brute Force Protection
- **What it is:** limiting repeated guessing of credentials, codes and tokens.
- **What good looks like:** rate limits per account and per IP on login, 2FA, reset and magic-link endpoints. Progressive delays. A challenge after a threshold. New passwords checked against breached-password lists. Alerts on spikes.
- **How to verify:** script 50 wrong logins and observe throttling with 429 well before the end. Confirm the limit holds per account when the IP changes.
- **Typical failure:** no limit at all on login or one-time-code endpoints, or a limit keyed only on IP.

#### 1.13 Account Lockout
- **What it is:** temporarily disabling sign-in after repeated failures.
- **What good looks like:** a temporary lock with increasing duration, not a permanent one. The user is notified. Unlocking goes through a verified channel. The lockout message does not reveal whether the account exists.
- **How to verify:** trigger a lockout and confirm its duration and automatic release. Confirm the correct password is refused during the lock. Confirm the message is generic.
- **Typical failure:** a permanent lockout that lets an attacker lock out any user by knowing their email, or no lockout at all.

#### 1.14 API Keys
- **What it is:** long-lived secrets that identify a client application or integration.
- **What good looks like:** generated with high entropy, shown once, stored hashed, prefixed so scanners can recognize them, scoped to specific permissions, revocable and rotatable, with last-used tracking and per-key rate limits. Never in client-side code or URLs.
- **How to verify:** confirm the database stores only a hash. Revoke a key and expect an immediate 401. Search the client bundle and the repository for key patterns. Confirm keys travel in a header, not the query string.
- **Typical failure:** secret keys embedded in the frontend bundle or the mobile app, stored in plaintext with full access.

#### 1.15 Token Expiration & Refresh
- **What it is:** limiting the lifetime of access credentials and renewing them safely.
- **What good looks like:** short-lived access tokens (about 5 to 15 minutes) with rotating refresh tokens. Reusing an already-rotated refresh token revokes the whole session family. The server validates signature, expiry, issuer, audience and an allowlist of algorithms.
- **How to verify:** use an expired access token and expect 401. Reuse a rotated refresh token and expect the session to be revoked. Change the token's `alg` to `none` and expect rejection.
- **Typical failure:** tokens that never expire, refresh tokens that work forever, or a weak or default signing secret.

#### 1.16 Cookie Flags (`HttpOnly`, `Secure`, `SameSite`)
- **What it is:** attributes that control who can read a cookie and when the browser sends it.
- **What good looks like:** session cookies carry `HttpOnly`, `Secure` and `SameSite=Lax` or `Strict`, with a narrow domain and path, a sensible lifetime, and the `__Host-` prefix where possible.
- **How to verify:** inspect `Set-Cookie` in the response headers. Confirm `document.cookie` does not show the session cookie. Confirm the cookie is not sent over plain HTTP.
- **Typical failure:** a session token readable by JavaScript, so any XSS steals it, or `SameSite=None` with no need for it.

### 2. Application Security & OWASP Defense (17)

#### 2.1 Input Validation
- **What it is:** checking that incoming data matches the expected type, format, length and range.
- **What good looks like:** schema validation at every trust boundary (body, query, path parameters, headers, files) with allowlist rules and length limits, using one shared schema library. Invalid input is rejected, not silently repaired.
- **How to verify:** send wrong types, oversized strings, extra fields, negative numbers and unusual Unicode to each endpoint and expect 400 with a clear error, not 500.
- **Typical failure:** only HTML form attributes validate, which the API never sees.

#### 2.2 Server-Side Data Validation
- **What it is:** re-validating on the server every rule the client enforces, including business rules.
- **What good looks like:** the server is the source of truth for prices, quantities, ownership, totals and state transitions. Client validation exists for user experience only.
- **How to verify:** bypass the UI and call the API with a tampered price, a negative quantity and an out-of-order state change, and expect rejection.
- **Typical failure:** the client sends the price or the discount and the server trusts it.

#### 2.3 SQL Injection
- **What it is:** attacker-controlled input changing the structure of a database query.
- **What good looks like:** parameterized queries only, through placeholders, a query builder or an ORM. No string-built SQL. Dynamic identifiers such as sort columns come from an allowlist.
- **How to verify:** search for string concatenation or template interpolation inside SQL. Send `' OR '1'='1` and `'; --` to every input, including sort and filter parameters. Run a scanner such as sqlmap against a staging system you own.
- **Typical failure:** a raw query that interpolates a search term or an `ORDER BY` parameter.

#### 2.4 XSS (Cross-Site Scripting)
- **What it is:** attacker-supplied script running in another user's browser.
- **What good looks like:** framework auto-escaping left on. No raw HTML sinks (`dangerouslySetInnerHTML`, `v-html`, `innerHTML`) without a sanitizer. User-supplied URLs restricted to `http` and `https`. A CSP as a second line of defense.
- **How to verify:** search for raw HTML sinks. Submit `<img src=x onerror=alert(1)>` and `javascript:` URLs into every stored and reflected field and view them as another user.
- **Typical failure:** rendering user-generated Markdown or rich text as raw HTML.

#### 2.5 CSRF
- **What it is:** a malicious site causing a logged-in user's browser to send a state-changing request.
- **What good looks like:** `SameSite` cookies plus anti-CSRF tokens or strict origin checks on cookie-authenticated state changes. No state changes on GET.
- **How to verify:** from another origin, submit a form or fetch to a state-changing endpoint with the victim's cookies and expect rejection. Confirm GET routes have no side effects.
- **Typical failure:** cookie-based auth with `SameSite=None` and no token, or a GET endpoint that deletes or updates.

#### 2.6 SSRF
- **What it is:** making the server fetch an attacker-chosen URL and reach internal systems.
- **What good looks like:** allowlisted outbound hosts, with internal ranges and cloud metadata addresses blocked. The resolved IP is checked after DNS resolution and again on every redirect.
- **How to verify:** submit URLs pointing at `127.0.0.1`, `169.254.169.254`, internal hostnames, and a public URL that redirects to those, and expect all to be blocked.
- **Typical failure:** "import from URL", webhook or image-proxy features that fetch anything they are given.

#### 2.7 IDOR
- **What it is:** Insecure Direct Object Reference: reaching another user's object by changing an identifier.
- **What good looks like:** every object lookup is scoped by the authenticated user or tenant. Unguessable IDs are extra protection, not the control.
- **How to verify:** request user A's resource while authenticated as user B, for every resource type and method, and get a 403 or 404.
- **Typical failure:** `GET /api/invoices/123` returns any invoice to any logged-in user.

#### 2.8 Mass Assignment
- **What it is:** binding request fields directly to a model, letting clients set fields they should not control.
- **What good looks like:** an explicit allowlist of writable fields on every write endpoint, with input schemas kept separate from database models. Fields such as `role`, `is_admin`, `owner_id`, `balance` and `verified` are set only by server logic.
- **How to verify:** add `role`, `is_admin`, `user_id` and `price` to create and update payloads and confirm they are ignored or rejected.
- **Typical failure:** passing the request body straight into an ORM create or update call.

#### 2.9 Command Injection
- **What it is:** user input being interpreted by a system shell.
- **What good looks like:** no shell commands assembled from user input. Where an external program is needed, it is called with an argument array and no shell, with arguments validated against an allowlist, under minimal operating-system privileges.
- **How to verify:** search for `exec`, `system`, `shell=True`, backticks and `child_process.exec`. Send `; id`, `$(id)` and `| id` to inputs that reach them.
- **Typical failure:** building a command string for a media, image, git or PDF tool from a filename or URL.

#### 2.10 Path Traversal
- **What it is:** escaping an intended directory through `../` or absolute paths in a file parameter.
- **What good looks like:** user input is never used as a path. IDs map to stored paths. Where unavoidable, the canonical path is resolved and confirmed to stay under the base directory.
- **How to verify:** request `../../etc/passwd`, its URL-encoded and double-encoded forms, and absolute paths, and expect rejection.
- **Typical failure:** a download or template endpoint that joins a base path with a query parameter.

#### 2.11 Open Redirects
- **What it is:** a redirect endpoint that sends users to an attacker-controlled URL.
- **What good looks like:** allowlisted redirect targets: relative paths, or hosts compared exactly against a list. `//host`, backslash and scheme tricks are rejected.
- **How to verify:** set `?next=https://evil.example`, `//evil.example` and `/\evil.example` on login and logout redirects and confirm each falls back to the default.
- **Typical failure:** redirecting to whatever the `next` parameter contains after login.

#### 2.12 Clickjacking
- **What it is:** framing the application invisibly so a user clicks something they cannot see.
- **What good looks like:** `Content-Security-Policy: frame-ancestors 'none'` (or named origins), with `X-Frame-Options: DENY` as a fallback for older browsers.
- **How to verify:** load the application in an iframe on another origin and confirm the browser refuses. Check the headers on HTML responses.
- **Typical failure:** neither header is set.

#### 2.13 Content Security Policy (CSP)
- **What it is:** a response header that restricts which sources of script, style and other content the browser will load.
- **What good looks like:** `default-src 'self'`, scripts allowed through nonces or hashes, no `unsafe-inline` or `unsafe-eval` wherever feasible, `object-src 'none'`, `base-uri 'self'`, and `frame-ancestors`. Rolled out in report-only mode first with reports collected.
- **How to verify:** read the header and run it through a CSP evaluator. Confirm an injected inline script is blocked in the browser console.
- **Typical failure:** no CSP, or one with `unsafe-inline` and wildcard sources that blocks nothing.

#### 2.14 Security Headers
- **What it is:** the set of response headers that harden browser behaviour.
- **What good looks like:** HSTS with a max-age of at least one year, `X-Content-Type-Options: nosniff`, a referrer policy, a permissions policy that disables unused features, and `frame-ancestors` against clickjacking. CORS restricted to known origins and never a wildcard with credentials.
- **How to verify:** run `curl -I` against the site and compare with the list. Send a request with a foreign `Origin` header and inspect the CORS response.
- **Typical failure:** defaults left as shipped, or CORS that reflects any origin with credentials allowed.

#### 2.15 File Upload Security
- **What it is:** safely accepting files from users.
- **What good looks like:** type validated by content, size limits enforced before buffering, randomized server-side names, storage outside the web root or in object storage, never executable. Files are served from a separate origin as attachments, images are re-encoded, and private files use signed, expiring URLs.
- **How to verify:** upload an HTML or SVG file containing script, a renamed executable, an oversized file and a filename containing `../`, and confirm each is rejected or neutralized.
- **Typical failure:** saving the file under its original name into a public folder on the application's own origin.

#### 2.16 Dependency Vulnerabilities
- **What it is:** known flaws in third-party packages and base images.
- **What good looks like:** a committed lockfile. Dependencies audited in CI with the ecosystem's audit tool (for example `npm audit`, `pip-audit` or `osv-scanner`), failing on high severity. Automated update pull requests. Unused dependencies removed. Base images pinned and scanned.
- **How to verify:** run the audit tool now and read the output. Confirm the CI step exists. Check when dependencies were last updated.
- **Typical failure:** dependencies never updated since the project was generated, or no lockfile.

#### 2.17 Penetration Testing
- **What it is:** an authorized, adversarial test of the running system.
- **What good looks like:** planned and scoped in writing, only for systems the user owns or is authorized to test. Run against staging before launch and after major changes. Covers the OWASP Top 10 and business-logic abuse. Findings are tracked to closure and retested.
- **How to verify:** a written scope and authorization exist, a report with severity ratings exists, and each finding has a fix and a retest result.
- **Typical failure:** never done, or a scanner pointed at production or at a third party without permission.

### 3. Secrets, Cryptography & Privacy (10)

#### 3.1 Environment Variables
- **What it is:** configuration injected at runtime instead of written into code.
- **What good looks like:** everything that varies by environment comes from the environment. `.env` files are ignored by git, with a committed example file that holds names only. Values are validated at startup and the application fails fast when one is missing. Only deliberately public values reach the client bundle.
- **How to verify:** run `git ls-files | grep -i env`. Search the built client bundle for secret names and values. Start the application with a variable removed and expect a clear startup error.
- **Typical failure:** `.env` committed, or a secret given a public prefix (such as `NEXT_PUBLIC_` or `VITE_`) so it ships to the browser.

#### 3.2 Secrets Management
- **What it is:** storing and delivering credentials securely.
- **What good looks like:** secrets live in the platform's secret store or a vault. None are in the client bundle, the repository or its history, confirmed with a secret scanner. Access is per service and audited, and each environment has its own secrets.
- **How to verify:** run `gitleaks` or `trufflehog` over the full history. Inspect container image layers and CI logs. List who can read production secrets.
- **Typical failure:** API keys pasted into source "temporarily" and left in git history.

#### 3.3 Secret Rotation
- **What it is:** replacing credentials on a schedule and after exposure.
- **What good looks like:** a rotation path exists for each secret, with an owner and a documented procedure that works without downtime. Rotation happens on a schedule, when someone with access leaves, and immediately after a suspected leak.
- **How to verify:** rotate one secret in staging by following the runbook. Check the age of production keys.
- **Typical failure:** a leaked key cannot be rotated because nobody knows where it is used.

#### 3.4 HTTPS / TLS
- **What it is:** encrypted, authenticated transport for all traffic.
- **What good looks like:** HTTPS everywhere with automatic certificate renewal. HTTP redirects to HTTPS. TLS 1.2 as the minimum and 1.3 preferred. HSTS enabled. No mixed content. Certificate expiry monitored.
- **How to verify:** `curl -I http://<domain>` shows a redirect. Run a TLS test against domains you own. Check the browser console for mixed-content warnings.
- **Typical failure:** an API or internal subdomain served over plain HTTP, or an expired certificate.

#### 3.5 Encryption at Rest
- **What it is:** encrypting stored data so stolen disks or backups are unreadable.
- **What good looks like:** database volumes, object storage and backups are encrypted with managed keys. Highly sensitive fields (third-party tokens, government IDs, health data) are also encrypted in the application with keys held in a key management service.
- **How to verify:** check storage and database encryption settings in the provider console or infrastructure code. Confirm backups are encrypted. Inspect a sensitive column in raw form.
- **Typical failure:** third-party OAuth tokens and API keys stored in plaintext columns.

#### 3.6 Encryption in Transit
- **What it is:** encrypting data moving between all components, not only between browser and server.
- **What good looks like:** TLS between the application and its database, cache, queue and internal services, with certificate verification on. Internal traffic uses private networking.
- **How to verify:** check database connection strings for `sslmode=require` or stricter. Search for flags that disable verification, such as `rejectUnauthorized: false` or `verify=False`.
- **Typical failure:** a database reachable over the public internet without TLS, or verification disabled to make a connection work.

#### 3.7 Hashing vs Encryption
- **What it is:** hashing is one-way (verify without recovering). Encryption is two-way (recover with a key). Choosing the wrong one is a design flaw.
- **What good looks like:** passwords are hashed with a slow, salted algorithm such as Argon2id or bcrypt. They are never encrypted and never run through a fast hash. Data that must be read back is encrypted with authenticated encryption from a vetted library. Integrity checks use an HMAC with constant-time comparison.
- **How to verify:** inspect the stored password format (for example a `$argon2id$` or `$2b$` prefix). Search for MD5, SHA-1 or bare SHA-256 applied to passwords, and for homemade cryptography.
- **Typical failure:** passwords stored with reversible encryption, or hashed with unsalted SHA-256 or MD5.

#### 3.8 Salting
- **What it is:** a unique random value per password, mixed in before hashing, so identical passwords produce different hashes.
- **What good looks like:** a random per-user salt of at least 16 bytes from a cryptographic random source, handled automatically by the password-hashing library.
- **How to verify:** create two test accounts with the same password and confirm the stored hashes differ. Confirm the salt is not a global constant.
- **Typical failure:** one hard-coded salt for all users, or none.

#### 3.9 Audit Logs
- **What it is:** an append-only record of security-relevant actions: who did what, to what, when and from where.
- **What good looks like:** logins and failures, permission changes, data exports, admin actions, deletions and secret access are recorded with actor, target, time, source and outcome. The record is separate from application logs and cannot be altered by the application.
- **How to verify:** perform an admin action and find its record. Confirm the application's database user cannot update or delete audit rows.
- **Typical failure:** no record of who changed a role or exported data.

#### 3.10 Data Privacy (GDPR)
- **What it is:** legal obligations for handling the personal data of people in the EU and UK, with comparable rules elsewhere.
- **What good looks like:** a lawful basis for each purpose, data minimization, export and deletion paths that work, a retention policy, and agreements with processors. Consent is collected before non-essential cookies are set. The privacy policy matches what the system does.
- **How to verify:** run an export and a deletion for a test account and confirm the data is gone from primary stores and from third parties. Load the site fresh and confirm no analytics cookies exist before consent.
- **Typical failure:** analytics and ad trackers firing before consent, or a "delete account" action that only sets a flag.

### 4. Database & Data Integrity (13)

#### 4.1 Database Indexing
- **What it is:** structures that let the database find rows without scanning the whole table.
- **What good looks like:** indexes on foreign keys and on columns used in frequent filters, joins and sorts. Composite indexes ordered to match the queries. Unique indexes enforce uniqueness. Unused indexes are removed.
- **How to verify:** run `EXPLAIN ANALYZE` on the most frequent queries and look for sequential scans on large tables. Review the slow-query log.
- **Typical failure:** no indexes beyond primary keys, which is fine at 100 rows and a timeout at 100,000.

#### 4.2 Database Migrations
- **What it is:** versioned, repeatable changes to the schema.
- **What good looks like:** every schema change is a migration file in version control, applied automatically by the deploy pipeline. Migrations are reversible or written as expand-then-contract, so old and new code both work during a deploy.
- **How to verify:** build a fresh database from migrations alone and compare it with the production schema. Run the latest migration up and down in staging.
- **Typical failure:** the schema is edited by hand in a dashboard, so no two environments match.

#### 4.3 Database Normalization
- **What it is:** organizing tables so each fact is stored once.
- **What good looks like:** third normal form by default, with foreign keys, `NOT NULL`, `CHECK` and unique constraints enforcing integrity in the database. Denormalization only as a measured, documented optimization.
- **How to verify:** look for the same fact stored in two places, comma-separated lists in a column, and missing foreign keys. Query for orphaned rows.
- **Typical failure:** JSON blobs and duplicated columns that drift out of sync.

#### 4.4 Connection Pooling
- **What it is:** reusing a bounded set of database connections.
- **What good looks like:** the pool is sized against the database's limit across all application instances. Serverless deployments use an external pooler. Connections are released on every code path and acquiring one has a timeout.
- **How to verify:** during a load test, watch active connections against the database maximum. Search logs for "too many connections". Confirm serverless functions use the pooled connection string.
- **Typical failure:** a new connection per request or per serverless invocation, exhausting the database under modest traffic.

#### 4.5 Read Replicas
- **What it is:** copies of the database that serve read queries.
- **What good looks like:** used only when measured read load justifies them. Writes go to the primary. The application tolerates replication lag and guarantees that a user reads their own writes. Lag is monitored.
- **How to verify:** confirm the routing in the data layer. Write and immediately read as the same user and check the result. Check the lag metric.
- **Typical failure:** reading from a replica straight after a write and showing stale data, or adding replicas before adding indexes.

#### 4.6 Soft Deletes
- **What it is:** marking rows as deleted (for example with `deleted_at`) instead of removing them.
- **What good looks like:** applied deliberately where recovery or audit is needed. Every query excludes deleted rows by default. Unique constraints account for deleted rows. A purge job hard-deletes after the retention period, so privacy deletion duties are met.
- **How to verify:** soft-delete a record and confirm it disappears from every list, search, count and API. Recreate a record with the same unique key. Confirm the purge job runs.
- **Typical failure:** "deleted" data still appearing in some endpoints, or never actually erased.

#### 4.7 Backups
- **What it is:** copies of data that allow a restore after loss or corruption.
- **What good looks like:** automated, encrypted and stored in a separate account or region, with point-in-time recovery for the primary database and a defined retention. Backups are proven by an actual restore, on a schedule.
- **How to verify:** restore the latest backup into a scratch environment and run a sanity query. Check the dates of the last successful backup and the last restore test.
- **Typical failure:** backups assumed but never configured, or never restored, so nobody knows whether they work.

#### 4.8 Disaster Recovery
- **What it is:** the plan for restoring service after a major failure such as a region outage, data corruption or an account compromise.
- **What good looks like:** a defined recovery time objective and recovery point objective, a written runbook, infrastructure reproducible from code, at least one rehearsal, and recovery credentials stored outside the affected system.
- **How to verify:** read the runbook. Run a rehearsal and time it against the objective. Confirm someone other than the author can follow it.
- **Typical failure:** all recovery knowledge sits in one person's head and one cloud account.

#### 4.9 Race Conditions
- **What it is:** bugs where the outcome depends on the timing of concurrent operations.
- **What good looks like:** check-then-act sequences are made atomic with transactions, row locks, conditional updates, unique constraints or version columns.
- **How to verify:** fire the same request 20 times in parallel (redeem a coupon, spend a balance, claim a username) and confirm it takes effect once.
- **Typical failure:** reading a balance, checking it in application code, then writing, which allows a double spend under concurrency.

#### 4.10 Concurrency
- **What it is:** correctly handling many operations in progress at once.
- **What good looks like:** a deliberate transaction isolation level. Deadlocks avoided through consistent lock ordering and retried when they occur. No shared mutable state in application servers. Bounded worker pools.
- **How to verify:** load test the write-heavy paths and check for deadlock errors, lost updates and inconsistent totals. Review any module-level mutable state.
- **Typical failure:** in-memory counters assumed to be shared across instances, or unbounded parallelism that exhausts the connection pool.

#### 4.11 Async / Await
- **What it is:** the language mechanism for non-blocking operations, and the mistakes it invites.
- **What good looks like:** every promise is awaited or deliberately handled. Independent operations run in parallel with a concurrency limit and dependent ones run in sequence. No blocking CPU work or synchronous I/O on the event loop.
- **How to verify:** enable the linter rule for unawaited promises. Search request handlers for synchronous file and crypto calls. Review `await` inside loops.
- **Typical failure:** a forgotten `await`, so errors vanish and the response returns before the write completes.

#### 4.12 Time Zones
- **What it is:** storing and displaying instants correctly across zones and daylight-saving changes.
- **What good looks like:** timestamps stored in UTC and rendered in the user's zone. Servers run in UTC. Future local events store the IANA zone name with the local time. A maintained date library is used, with no manual offset arithmetic.
- **How to verify:** test with the machine set to a non-UTC zone and across a daylight-saving boundary. Create a record near midnight and confirm it shows the right day. Inspect the column types.
- **Typical failure:** timestamp columns without a zone, filled with server-local time, so reports are a day off for some users.

#### 4.13 Character Encoding
- **What it is:** representing text consistently as bytes.
- **What good looks like:** UTF-8 end to end: database (`utf8mb4` in MySQL), connections, HTTP headers, HTML, files and exports. Identifiers are Unicode-normalized before comparison.
- **How to verify:** round-trip emoji, accented, CJK and right-to-left text through every input, the database, exports and emails. Check the database character set and collation.
- **Typical failure:** MySQL's 3-byte `utf8` failing on an emoji, or garbled CSV exports.

### 5. Resilience, Networking & Scaling (20)

#### 5.1 Load Balancing
- **What it is:** distributing requests across multiple instances.
- **What good looks like:** at least two instances in different zones behind a balancer that uses health checks and drains connections on deploy. No reliance on sticky sessions.
- **How to verify:** kill one instance during a load test and confirm no user-visible errors. Confirm the health-check path and thresholds.
- **Typical failure:** one instance, so every deploy and crash is downtime.

#### 5.2 Rate Limiting
- **What it is:** capping how many requests a client may make in a window.
- **What good looks like:** present on every auth endpoint and every expensive endpoint (search, exports, AI calls, email and SMS sending). Keyed by user and by IP, enforced in a shared store so it holds across instances, and answered with 429 and `Retry-After`.
- **How to verify:** script a burst over the limit and expect 429. Confirm the limit holds when requests reach different instances. Confirm costly third-party calls are covered.
- **Typical failure:** no limits, so one script runs up an AI or SMS bill overnight, or an in-memory limiter that resets per instance.

#### 5.3 Reverse Proxies
- **What it is:** a server in front of the application that handles TLS, routing, compression, buffering and header normalization.
- **What good looks like:** the application is not directly exposed. The proxy sets body-size limits and timeouts. The application trusts forwarding headers only from the proxy, so the real client IP is derived correctly.
- **How to verify:** confirm the application's port is unreachable from the internet. Send a spoofed `X-Forwarded-For` and confirm the logged IP and the rate limiter are not fooled.
- **Typical failure:** trusting client-supplied forwarding headers, which defeats IP-based rate limiting.

#### 5.4 API Gateways
- **What it is:** a managed entry point that centralizes authentication, rate limiting, routing and request validation for APIs.
- **What good looks like:** used when there are several services or external API consumers, with policies defined as code. The application still authorizes at the resource level, and backends are reachable only through the gateway.
- **How to verify:** call a backend directly, bypassing the gateway, and expect refusal. Review the gateway configuration in version control.
- **Typical failure:** adding a gateway to one small application for no benefit, or assuming gateway auth replaces per-resource authorization.

#### 5.5 Caching
- **What it is:** storing computed results to serve repeated requests faster.
- **What good looks like:** applied where measured. Correct `Cache-Control` per response type: hashed assets cached long, HTML short or revalidated, authenticated responses `private` or `no-store`. Cache keys include everything that changes the response, such as user, tenant and locale.
- **How to verify:** inspect `Cache-Control` per route. Log in as two users and confirm neither receives the other's cached data through the CDN.
- **Typical failure:** a CDN or shared cache serving one user's personalized page to another.

#### 5.6 Cache Invalidation
- **What it is:** removing or updating cached data when the source changes.
- **What good looks like:** every cached item has an owner, a time-to-live and an invalidation trigger. Writes invalidate or update the affected keys. Asset filenames are content-hashed. The maximum acceptable staleness is documented per data type.
- **How to verify:** change a record and time how long each surface shows the old value. Deploy and confirm clients receive the new assets.
- **Typical failure:** users see stale prices or permissions for hours, and clearing the entire cache is the only fix.

#### 5.7 CDNs
- **What it is:** an edge network that serves content from locations close to users.
- **What good looks like:** static assets, images and fonts served from the CDN with long-lived immutable caching and compression. Images optimized into modern formats. The origin is locked so only the CDN can reach it.
- **How to verify:** check response headers for cache hits and compression. Measure time to first byte from distant regions. Try to reach the origin directly.
- **Typical failure:** large unoptimized images served by the application server, or an origin that is publicly reachable and bypasses the edge protections.

#### 5.8 Timeouts
- **What it is:** an upper bound on how long any operation may wait.
- **What good looks like:** a timeout on every outbound call (HTTP, database, cache, queue), with connect and read timeouts set separately. The inbound request timeout is shorter than the proxy's. The database has a statement timeout.
- **How to verify:** point a dependency at an unresponsive address in staging and confirm requests fail fast with a clear error. Search HTTP client construction for missing timeouts.
- **Typical failure:** default infinite timeouts, so one slow dependency ties up every worker.

#### 5.9 Exponential Backoff
- **What it is:** spacing retries with increasing delays.
- **What good looks like:** retries with exponential backoff and jitter, with a cap on attempts and total time. Only idempotent operations and retryable errors (timeouts, 429, 503) are retried. `Retry-After` is honoured.
- **How to verify:** make a dependency return 503 in staging and read the retry timing in the logs. Confirm 400, 401 and 403 fail immediately.
- **Typical failure:** immediate retries in a tight loop that turn a brief fault into an outage.

#### 5.10 Idempotency
- **What it is:** making repeated identical requests have the same effect as one.
- **What good looks like:** idempotency keys on anything retried: payments, order creation, email sending and webhook handlers. The key is stored with its result under a unique constraint.
- **How to verify:** send the same create-payment request twice with the same key and get one charge and the same response. Deliver the same webhook twice and see one effect.
- **Typical failure:** a double-click or a network retry creates two orders or two charges.

#### 5.11 Circuit Breakers
- **What it is:** a guard that stops calling a failing dependency for a period and fails fast instead.
- **What good looks like:** wraps calls to unstable or non-critical dependencies. Opens on an error-rate threshold and probes before closing. Has a defined fallback: cached data, a degraded feature or a queue for later.
- **How to verify:** take the dependency down in staging and confirm the application keeps serving in degraded form and recovers on its own.
- **Typical failure:** an outage in analytics, email or recommendations takes down the checkout.

#### 5.12 Message Queues
- **What it is:** a durable buffer that decouples producers of work from consumers.
- **What good looks like:** used for work that is slow, bursty or must survive restarts. At-least-once delivery with idempotent consumers. Retries with backoff and a monitored dead-letter queue. Alerts on queue depth and message age.
- **How to verify:** kill a consumer mid-job and confirm the job is redelivered and completes once. Send a message that always fails and confirm it lands in the dead-letter queue.
- **Typical failure:** slow work done inline in the request, or a queue with no dead-letter handling that drops or loops forever.

#### 5.13 Webhooks
- **What it is:** HTTP callbacks sent between systems when an event occurs.
- **What good looks like:** inbound webhooks are signature-verified against the raw body with a constant-time comparison, timestamp-checked against replay, deduplicated by event ID, acknowledged quickly and processed asynchronously. Outbound webhooks are signed, retried with backoff, and their targets validated against SSRF.
- **How to verify:** send a webhook with an invalid signature and expect 400 or 401. Replay a valid one and see no second effect. Send one with an old timestamp and expect rejection.
- **Typical failure:** an unauthenticated webhook endpoint that anyone can call to mark an order as paid.

#### 5.14 Background Jobs
- **What it is:** work executed outside the request and response cycle.
- **What good looks like:** run by a dedicated worker with persistence, retries with backoff, timeouts, concurrency limits and visibility into status and failures. Jobs are small and idempotent. Failures raise an alert.
- **How to verify:** enqueue a job, restart the worker mid-run and confirm it completes exactly once. View failed jobs in the dashboard.
- **Typical failure:** fire-and-forget promises in the web process that die on deploy or when a serverless function freezes.

#### 5.15 Cron Jobs
- **What it is:** work executed on a schedule.
- **What good looks like:** the schedule is defined in code with an explicit time zone. Overlapping runs are prevented with a lock. The job is safe to run twice and safe to miss a run. Each run reports to a heartbeat monitor that alerts when a run does not happen.
- **How to verify:** run the job twice at once and confirm a single effect. Disable it and confirm an alert arrives. Confirm the schedule exists in exactly one place, not once per instance.
- **Typical failure:** a scheduled task running on every instance and sending each email several times, or a job that silently stopped months ago.

#### 5.16 Horizontal vs Vertical Scaling
- **What it is:** adding more instances (horizontal) versus making one instance bigger (vertical).
- **What good looks like:** a deliberate choice per component. The stateless application tier scales horizontally on a measured signal. Databases scale vertically first, then with replicas. Limits are known from a load test, and autoscaling has a maximum.
- **How to verify:** load test to find the first bottleneck and the point where adding instances stops helping. Confirm autoscaling triggers and ceilings.
- **Typical failure:** scaling application servers when the database is the bottleneck, or autoscaling with no maximum.

#### 5.17 Stateless Services
- **What it is:** application instances hold no user or session state locally, so any instance can serve any request.
- **What good looks like:** sessions, caches, uploads, rate-limit counters and job state live in shared stores, not in memory or on local disk. Instances are disposable.
- **How to verify:** run two instances, log in through one and send requests to the other. Restart an instance mid-session. Search for writes to local disk and for module-level state.
- **Typical failure:** in-memory sessions, or files saved to the local filesystem and lost on every deploy.

#### 5.18 Health Checks
- **What it is:** endpoints that tell the platform whether an instance is alive and ready for traffic.
- **What good looks like:** separate liveness and readiness checks. Liveness says the process is running and checks no dependencies. Readiness says the instance can serve: dependencies reachable and migrations applied. Both are cheap and reveal no internal detail.
- **How to verify:** block the database in staging and confirm readiness fails and traffic is withdrawn while liveness stays up, with no restart loop.
- **Typical failure:** a liveness check that queries the database, so a database blip restarts every instance at once.

#### 5.19 Graceful Shutdown
- **What it is:** finishing in-flight work before a process exits.
- **What good looks like:** SIGTERM is handled by draining in-flight work: fail readiness, stop accepting new connections, finish current requests and jobs within a deadline shorter than the platform's kill timeout, close pools, exit.
- **How to verify:** deploy during a load test and count failed requests, with a target of zero. Send SIGTERM to a worker mid-job and confirm the job completes or is safely requeued.
- **Typical failure:** every deploy drops requests and leaves half-finished jobs.

#### 5.20 Memory Leaks
- **What it is:** memory that grows without bound because references are never released.
- **What good looks like:** memory per instance stays flat under steady load. Caches are bounded. Event listeners, timers and subscriptions are cleaned up. Large payloads are streamed.
- **How to verify:** run a soak test for an hour and plot memory. Compare heap snapshots. Look for a sawtooth of restarts in production metrics.
- **Typical failure:** an unbounded in-memory map used as a cache, or listeners added per request and never removed.

### 6. Observability, Ops & Delivery (18)

#### 6.1 Logging
- **What it is:** recording what the system did.
- **What good looks like:** logs written to standard output and shipped to a central, searchable store with defined retention. Meaningful levels. Each error logged once with context. No secrets or personal data.
- **How to verify:** trigger a known error and find it in the central store within a minute. Search the logs for token, password and email patterns and find none.
- **Typical failure:** console output inside a container that disappears at the next deploy, or passwords and tokens in the logs.

#### 6.2 Structured Logging
- **What it is:** logs emitted as machine-parseable records with consistent fields.
- **What good looks like:** structured, carrying a request ID, with no secrets or personal data. Fields include timestamp, level, service, environment, route, status and duration. Sensitive fields are redacted at the logger.
- **How to verify:** filter by one request ID and see the whole request path. Log a test object containing a `password` field and confirm it is redacted.
- **Typical failure:** free-text lines that cannot be filtered or correlated.

#### 6.3 Monitoring
- **What it is:** collecting metrics that describe system health over time.
- **What good looks like:** latency, traffic, errors and saturation per service, plus database, queue and business metrics such as sign-ups and payments. Dashboards per service. Percentiles (p50, p95, p99), not averages.
- **How to verify:** open the dashboard and answer "is it healthy now?" and "what changed at the last deploy?" in under a minute.
- **Typical failure:** learning about an outage from a customer.

#### 6.4 Alerting
- **What it is:** notifying a person when something needs action.
- **What good looks like:** alerts on user-facing symptoms (error rate, latency, failed payments) tied to service-level objectives. Each alert is actionable and links to a runbook. Alerts go to a channel someone watches.
- **How to verify:** trigger a test alert end to end and confirm a person receives it. Review last month's alerts for ones nobody acted on.
- **Typical failure:** no alerts, or so many noisy ones that real ones are ignored.

#### 6.5 Distributed Tracing
- **What it is:** following one request across services, queues and databases.
- **What good looks like:** OpenTelemetry instrumentation with trace context propagated through HTTP calls, queues and background jobs. Trace IDs appear in logs. Sampling keeps errors and slow traces.
- **How to verify:** pick a slow request and see in one trace where the time went, including database queries and external calls.
- **Typical failure:** a slow request with no way to tell which hop is slow.

#### 6.6 Error Tracking
- **What it is:** capturing exceptions with stack traces and context, grouped and tracked.
- **What good looks like:** an error tracker on client and server with source maps uploaded, release tagging, scrubbed request context, and alerts on new and regressed issues. Errors are triaged, not ignored.
- **How to verify:** throw a test error on the client and on the server and confirm both appear with readable stack traces and the release version.
- **Typical failure:** frontend errors that nobody can see, or minified stack traces nobody can read.

#### 6.7 Uptime Monitoring
- **What it is:** external checks that the service is reachable and working from outside.
- **What good looks like:** probes from several regions against the home page, the API and one critical flow, every minute. Alerts go through an independent channel. Certificate and domain expiry are monitored.
- **How to verify:** take staging down and time the alert. Confirm the monitor checks page content, not only a 200 status.
- **Typical failure:** monitoring that runs inside the same infrastructure that failed.

#### 6.8 Cost Monitoring
- **What it is:** tracking spend on cloud and third-party services.
- **What good looks like:** budgets and alerts on every provider, with hard caps where offered. Per-user usage limits on metered features such as AI tokens, SMS and email. The largest cost lines are reviewed regularly.
- **How to verify:** confirm budget alerts exist and reach a person. Calculate the cost of one abusive user hitting a metered endpoint at the rate limit for a day.
- **Typical failure:** an unbounded AI or serverless bill discovered on the invoice.

#### 6.9 Docker
- **What it is:** packaging the application and its runtime into a reproducible image.
- **What good looks like:** multi-stage builds that produce a small image. The base image is pinned to an exact version. The container runs as a non-root user. No secrets in layers or build arguments. A `.dockerignore` excludes `.git`, `.env` and dependency folders. The image is scanned.
- **How to verify:** run `docker history` and an image scanner and find no secrets and no critical vulnerabilities. Confirm the container's user is not root.
- **Typical failure:** running as root from a `latest` tag with the `.env` file copied into the image.

#### 6.10 CI/CD
- **What it is:** automated build, test and deployment on every change.
- **What good looks like:** every push runs lint, type check, tests, build, dependency audit and secret scan. Main is always deployable. Deploys are automated and include migrations. Rollback is one step. Pipeline secrets are scoped and unavailable to untrusted pull requests.
- **How to verify:** read the pipeline configuration. Open a pull request with a failing test and confirm the merge is blocked. Roll back in staging and time it.
- **Typical failure:** deploying by hand from a laptop, or a pipeline that exists but does not block merges.

#### 6.11 Infrastructure as Code (IaC)
- **What it is:** defining infrastructure in version-controlled files.
- **What good looks like:** all environments are created from the same code with different variables. Changes are reviewed as pull requests with a plan diff. State is remote, locked and encrypted. There are no manual console changes.
- **How to verify:** run a plan against production and expect no unexpected diff. Recreate staging from the code.
- **Typical failure:** infrastructure assembled by clicking through a console, which nobody can reproduce.

#### 6.12 Staging Environments
- **What it is:** a production-like environment for verifying changes before release.
- **What good looks like:** the same infrastructure code and service versions as production, with its own database of synthetic or anonymized data, its own credentials and third-party sandboxes. Not publicly indexable. Every release passes through it.
- **How to verify:** confirm staging uses test payment keys and cannot send real email or SMS to customers. Confirm it holds no production personal data.
- **Typical failure:** testing in production, or a staging environment pointed at the production database.

#### 6.13 Feature Flags
- **What it is:** runtime switches that turn functionality on or off without a deploy.
- **What good looks like:** used to separate deploy from release, for gradual rollouts and for kill switches. Anything related to security or billing is evaluated on the server. Each flag has an owner and a removal date, and a safe default when the flag service is unreachable.
- **How to verify:** toggle a flag and confirm behaviour changes without a deploy. Try to enable a gated feature by editing client state and confirm the server refuses.
- **Typical failure:** paid or admin features "hidden" behind a client-side flag, or hundreds of stale flags.

#### 6.14 Branching Strategies
- **What it is:** how changes flow from a developer's work to main and to release.
- **What good looks like:** short-lived branches off main, merged through pull requests within days. Main is protected, with no direct pushes and with required checks. Releases are tagged.
- **How to verify:** check the branch protection settings. Look at the age of open branches.
- **Typical failure:** committing straight to main with no checks, or a months-old branch nobody can merge.

#### 6.15 Code Review
- **What it is:** a second reader checking a change before it merges.
- **What good looks like:** every change is reviewed, by a person or, for a solo developer, by an independent automated review plus a self-review checklist. Pull requests are small. Review covers correctness, security, tests and readability. Generated code is reviewed like any other code.
- **How to verify:** sample recent merges for review evidence. Confirm the required-review rule on main.
- **Typical failure:** thousands of lines of generated code merged unread.

#### 6.16 Semantic Versioning
- **What it is:** version numbers of the form MAJOR.MINOR.PATCH that signal compatibility.
- **What good looks like:** breaking changes raise MAJOR, backwards-compatible features raise MINOR, fixes raise PATCH. Releases are tagged in git with a changelog.
- **How to verify:** compare the last few release tags and changelog entries with what actually changed.
- **Typical failure:** breaking changes shipped in a patch release, or no tags, so nobody knows what is deployed.

#### 6.17 API Versioning
- **What it is:** evolving an API without breaking existing clients.
- **What good looks like:** a version in the path or a header from the first release. Changes within a version are additive. Breaking changes go into a new version. Deprecations carry dates. Installed mobile app versions are taken into account.
- **How to verify:** run the previous client or its contract tests against the new API. Confirm removed or renamed fields appear only in a new version.
- **Typical failure:** renaming a field and breaking every installed mobile app.

#### 6.18 API Documentation
- **What it is:** an accurate, current description of the API for its consumers.
- **What good looks like:** an OpenAPI definition or GraphQL schema generated from the code or validated against it in CI. Examples for every endpoint. Auth, errors, rate limits and pagination are documented.
- **How to verify:** generate a client from the definition and call the API. Run contract tests that compare responses with the definition.
- **Typical failure:** a hand-written document that drifted from the code months ago.

### 7. Quality, Performance & Craft (12)

#### 7.1 Automated Testing (Unit vs Integration vs End-to-End Tests)
- **What it is:** three levels of automated checks. Unit tests verify one function or module in isolation. Integration tests verify modules working together with real dependencies such as the database. End-to-end tests drive the whole system through the UI or public API as a user would.
- **What good looks like:** many fast unit tests for logic, integration tests for every endpoint and data path including authorization rules, and a small set of end-to-end tests for critical journeys (sign-up, login, checkout). All run in CI and are deterministic.
- **How to verify:** run the suite and read the output. Break a critical rule on purpose, such as removing an auth check, and confirm a test fails.
- **Typical failure:** no tests, or only snapshot tests that pass whatever the code does.

#### 7.2 Load Testing
- **What it is:** measuring behaviour under expected and peak traffic.
- **What good looks like:** scripted scenarios modelled on real usage, run against staging with production-like data. Targets are defined for requests per second, p95 latency and error rate. Run before launch and before known peaks.
- **How to verify:** run the test with a tool such as k6 or Locust and compare p95 latency and error rate with the targets.
- **Typical failure:** the first load test is launch day.

#### 7.3 Debugging
- **What it is:** finding the cause of a defect systematically.
- **What good looks like:** reproduce first. Test one hypothesis at a time. Use the debugger, logs, traces and bisection instead of guesswork. Fix the cause and add a regression test.
- **How to verify:** for a fixed bug there is a reproduction, a stated root cause and a test that fails without the fix.
- **Typical failure:** changing things at random until the symptom disappears, or wrapping the error in a handler that swallows it.

#### 7.4 Profiling
- **What it is:** measuring where time and memory actually go.
- **What good looks like:** profile before optimizing. CPU and memory profiles for the server, performance traces for the browser, query plans for the database. Optimize the measured hot path, then measure again.
- **How to verify:** a before-and-after measurement exists for every performance change.
- **Typical failure:** optimizing by intuition.

#### 7.5 Accessibility
- **What it is:** making the product usable by people with disabilities, to WCAG 2.2 AA.
- **What good looks like:** semantic HTML first. Everything works by keyboard with a visible focus indicator. Text contrast of 4.5:1, and 3:1 for large text and components. Labels on all inputs, alt text, headings in order, errors announced, reduced motion respected.
- **How to verify:** run an automated checker such as axe or Lighthouse, then complete the critical journeys with the keyboard only and with a screen reader, and at 200% zoom.
- **Typical failure:** clickable `div` elements, placeholder text as the only label, and focus outlines removed.

#### 7.6 Mobile Responsiveness
- **What it is:** working well on small touch screens.
- **What good looks like:** designed mobile-first with fluid layouts and no horizontal scroll at 320px. Touch targets of at least 44×44 on touch-first layouts. Inputs with correct types and autocomplete. Tested on real devices.
- **How to verify:** check at 320, 390, 768 and 1440px. Complete the critical journeys on a real phone on a throttled network.
- **Typical failure:** a desktop layout squeezed onto a phone, or hover-only interactions.

#### 7.7 Performance Budgets
- **What it is:** agreed numeric limits for speed and size, enforced automatically.
- **What good looks like:** LCP of 2.5s or less, INP of 200ms or less and CLS of 0.1 or less at the 75th percentile on mobile. Weight budgets for JavaScript, images and fonts per route. API p95 latency budgets. Checked in CI and with real-user monitoring.
- **How to verify:** run Lighthouse on a throttled mobile profile. Open the bundle analyzer. Confirm CI fails when a budget is exceeded.
- **Typical failure:** a multi-megabyte bundle and unoptimized hero images.

#### 7.8 Technical Debt
- **What it is:** shortcuts that make future change slower or riskier.
- **What good looks like:** taken deliberately and recorded with the reason and the trigger for repaying it. Kept in a visible list and repaid continuously. Dead code and unused dependencies are removed. No "temporary" security shortcuts.
- **How to verify:** a debt register exists and is current. Search for `TODO`, `FIXME`, `HACK`, skipped tests and disabled lint rules and compare with the register.
- **Typical failure:** commented-out code, skipped tests and untyped escapes accumulating until every change breaks something.

#### 7.9 HTTP Status Codes
- **What it is:** using response codes that correctly describe the outcome.
- **What good looks like:** 200, 201 and 204 for success. 400 for malformed input, 401 for unauthenticated, 403 for forbidden, 404 for not found, 409 for conflict, 422 for validation failure, 429 for rate limited. 5xx only for server faults. A consistent error body with a code, a message and a request ID.
- **How to verify:** exercise each error path and check the code and the body. Confirm monitoring separates 4xx from 5xx.
- **Typical failure:** everything returns 200 with an error inside the body, or everything fails as 500.

#### 7.10 Error Handling
- **What it is:** detecting failures and responding to them deliberately.
- **What good looks like:** errors are handled at the right boundary. Users see a helpful, safe message while full detail goes to the logs with a request ID. No stack traces or internal detail in responses. No swallowed errors. Failures leave data consistent.
- **How to verify:** force failures (bad input, database down, third-party timeout) and inspect both the response and the log entry. Search for empty `catch` blocks.
- **Typical failure:** stack traces and SQL errors returned to the client, or empty catch blocks hiding failures.

#### 7.11 Reading Documentation
- **What it is:** working discipline: checking the official docs for the exact version in use before specifying or writing against an API.
- **What good looks like:** versions are pinned and the matching docs consulted. Changelogs and migration guides are read before upgrades. Claims about an API are verified, not recalled from memory.
- **How to verify:** each third-party API in the plan has a documentation link and a version. Spot-check one against the docs.
- **Typical failure:** code written against an API that was renamed or removed two major versions ago.

#### 7.12 Reading Error Messages
- **What it is:** working discipline: reading the whole error (message, code, stack trace, and the first error, not only the last) before acting.
- **What good looks like:** the full message and trace are read, the first failing line in the project's own code is located, and the cause is fixed, not the symptom.
- **How to verify:** the description of a fix names the cause stated by the error. No fix consists of suppressing the message.
- **Typical failure:** rerunning the same command, or silencing the error with a type cast, a lint disable or a blanket handler.

---

## Part 3: Audit mechanics

### Evaluation states

Record one state for each relevant item:

- **Pass:** verified, with evidence.
- **Fail:** verified as absent or broken, with evidence and a severity.
- **Not applicable:** with the reason (for example "no file uploads in this product").
- **Accepted risk:** a failure the user has explicitly approved, recorded with the date and the reason.

An item that was not checked is not a pass. Mark it as not yet evaluated.

### Severity

| Severity | Meaning | Examples |
|---|---|---|
| Blocker | Exploitable now with direct loss of data, money or account control, or data loss with no recovery | Exposed secret, API route with no auth, RLS off, IDOR, SQL injection, unverified payment webhook, no backups |
| High | Serious weakness that needs a second condition or has a limited blast radius | No rate limit on auth, tokens that never expire, raw HTML sinks with no CSP, backups never restored |
| Medium | Gaps in defense in depth and operations | Missing security headers, unstructured logs, no staging environment |
| Low | Hygiene | No release tags, incomplete API documentation |

**Launch gate:** zero Blockers and zero unaccepted Highs.

### Threat model format

1. **Assets:** what is worth protecting (accounts, personal data, payment flows, secrets, availability).
2. **Actors:** anonymous visitor, authenticated user, other tenant, malicious insider, compromised dependency, automated bot.
3. **Entry points:** every route, webhook, upload, scheduled job, admin surface and third-party callback.
4. **Trust boundaries:** browser to server, server to database, server to third parties, tenant to tenant, public to admin.
5. **Threats per boundary:** spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege.
6. **Mitigations:** each mapped to a checklist item by number, with its state.

### Fast audit for vibe-coded apps

Run these ten checks first. They find the failures that are most common and most damaging in quickly built applications.

1. Secrets exposed in the client bundle or the repository (run a secret scanner over the full history, and search the built bundle).
2. API routes with no auth check (call every route with no credentials).
3. Missing RLS (list tables with row security off, and query as an anonymous client).
4. IDOR (request user A's resources as user B).
5. No server-side validation (send tampered prices, roles and IDs directly to the API).
6. No rate limiting (burst the login and the expensive endpoints).
7. Permissive CORS (send a foreign `Origin` and check whether it is reflected with credentials).
8. Unverified webhooks (send a forged event).
9. No backups (ask for the date of the last restore test).
10. Error responses that leak stack traces (force a server error and read the response).

---

## Budgets and constraints

| Item | Limit |
|---|---|
| Session identifier entropy | 128 bits or more |
| Access token lifetime | 5 to 15 minutes |
| Magic-link lifetime | 10 to 15 minutes, single use |
| Password reset token lifetime | 60 minutes or less, single use |
| Password salt | 16 bytes or more, per user |
| TLS version | 1.2 minimum, 1.3 preferred |
| HSTS max-age | 1 year or more |
| Outbound call timeout | Always set; 10 seconds or less unless the plan states otherwise |
| Retries | Capped attempts, exponential backoff with jitter |
| Dependency audit | No high or critical findings |
| Core Web Vitals | LCP 2.5s or less, INP 200ms or less, CLS 0.1 or less |
| API latency | A p95 target set per project and measured |
| Recovery | RTO and RPO defined and rehearsed |
| Launch | Zero Blockers, zero unaccepted Highs |

---

## Gates

1. The ten-check fast audit has been run, with evidence recorded for each check.
2. Every relevant checklist item has a recorded state: Pass, Fail, Not applicable with a reason, or Accepted risk.
3. Zero Blockers and zero unaccepted Highs remain.
4. A threat model exists for any project with auth, user data or payments.
5. A secret scan over the full git history and the built client bundle returns no findings.
6. The dependency audit returns no high or critical findings.
7. The two-user authorization test passes for every resource type and method.
8. RLS is enabled on every client-reachable table, where the stack uses it, and a cross-user query returns no rows.
9. Login, 2FA, reset and magic-link endpoints return 429 under a burst.
10. Session cookies carry `HttpOnly`, `Secure` and `SameSite`, confirmed from response headers.
11. HSTS, `nosniff`, a referrer policy, a permissions policy, `frame-ancestors` and a CSP are present on HTML responses.
12. Every inbound webhook rejects an invalid signature and ignores a replay.
13. A backup has been restored successfully, and the date is recorded.
14. Lint, type check, tests and build pass in CI, and a failing check blocks the merge.
15. Forced server errors return a safe message and a request ID, with no stack trace.
16. Performance budgets have been measured and met, or the gap is recorded as debt.
17. No fix or shortcut disables a security control to make something work.

---

## Worker injection block

Paste the block below into every backend, data and infrastructure brief. Add the full checklist entries for the items that workstream touches.

```text
RAY PRODUCTION AND SECURITY RULES. Your output is audited against every line.

ACCESS
- Check authentication and authorization on the server for every non-public route, at the level of the individual record. Default deny.
- Scope every object lookup by the authenticated user or tenant (no IDOR).
- Explicit allowlist of writable fields on every write endpoint (no mass assignment).
- Where the stack has row-level security, enable it on every client-reachable table with policies for select, insert, update and delete.
- Session cookies: HttpOnly, Secure, SameSite=Lax or Strict. Short-lived access tokens with rotating refresh tokens.
- Passwords: Argon2id or bcrypt only. Never encrypted, never a fast hash.

INPUT AND OUTPUT
- Validate every input on the server with a schema (type, format, length, range). The server owns prices, totals, ownership and state transitions.
- Parameterized queries only. No string-built SQL. No shell commands assembled from user input.
- No raw HTML sinks without a sanitizer. Restrict user-supplied URLs to http and https.
- Allowlist outbound fetch hosts and redirect targets. Block internal ranges and cloud metadata addresses.
- Uploads: validate type by content, enforce size limits, randomize names, store outside the web root, never executable.
- Errors: safe message plus request ID to the client, full detail to the logs. No stack traces in responses. Correct HTTP status codes.

SECRETS AND DATA
- No secrets in code, the client bundle, the repository, images or logs. Read them from the environment and fail fast when one is missing.
- Timestamps in UTC. UTF-8 end to end.
- Schema changes only through reversible or expand-then-contract migrations.
- Make check-then-act sequences atomic (transaction, lock, conditional update or unique constraint).
- Never invent, log or store card data. Use provider-hosted payment fields. Verify webhook signatures and deduplicate by event ID.

RESILIENCE
- Timeout on every outbound call. Retries with exponential backoff and jitter, on idempotent operations only.
- Idempotency keys on anything that can be retried.
- Rate limit every auth endpoint and every expensive endpoint, in a shared store.
- No state in process memory or on local disk. Handle SIGTERM by draining in-flight work.
- Separate liveness and readiness checks.

DELIVERY
- Structured logs with a request ID and no secrets or personal data.
- Add or update tests for every behaviour you change, including authorization rules.
- Do not add a dependency without listing it and its reason in your report.
- Check the official documentation for the exact version in use before writing against an API.
- Never disable a security control, a test or a lint rule to make something work. Stop and report instead.

Before reporting, run lint, type check, tests and build, paste the real output, and list any rule above you could not meet, with the reason.
```
