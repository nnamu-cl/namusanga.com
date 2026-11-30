# Cloudflare bot and abuse policy: namusanga.com

Applied 2026-11-30 11:43 to 11:50 UTC via the Cloudflare API from the brief in
deploy/CLOUDFLARE-BOT-POLICY-BRIEF.md. Zone bc2f67d300fa73722fe56b13290c88ca, plan Free.
Token: CLOUDFLARE_API_TOKEN in the repo .env (gitignored). Every API call sends a browser User-Agent.

## Policy in one paragraph
Humans and plain HTTP clients (curl, python-requests, collectors) get the site with no challenge,
outside Africa. Verified search crawlers skip every custom rule and the rate limit. A client that
sends more than 40 page/API requests in 10 s from one IP (per Cloudflare colo) is blocked for 10 s
(HTTP 429, error 1015); static assets do not count. Exploit-probe paths are blocked outright. The
Ghost admin and login surface gets a managed challenge, except Admin API calls that carry a Ghost
Admin API key. Write requests with an empty or scanner User-Agent are blocked. Visitors from
Africa (including the owner in Uganda) get a managed challenge, at most once per 45 min.

## Settings: before and after
| Setting | Before | After |
|---|---|---|
| bot_management.fight_mode (Bot Fight Mode) | true | false |
| bot_management.ai_bots_protection | disabled | disabled (untouched) |
| bot_management.enable_js (invisible JS detections) | true | true (untouched; it is not a wall) |
| settings/security_level | medium | low |
| settings/challenge_ttl | 31536000 (1 year) | 2700 (45 min) |
| settings/browser_check (Browser Integrity Check) | on | off |
| http_ratelimit entrypoint ruleset | none | 5fd0cf407dca47899cc52680fe94305b (1 rule) |
| custom ruleset 7e9af452d2f047758e533ea5f93cb280 | 1 rule ("Block Africa", challenge) | 5 rules, below |

Note: Cloudflare now documents security_level as an Under Attack on/off switch and the threat score
as always 0, so "low" vs "medium" changes nothing in practice. It is set to low as briefed.

## Rate limiting rule (phase http_ratelimit, the one Free-plan rule)
- id debc81cf485643d691d7fdca7a68c675, action block, enabled
- description: rapid repeat hits: block 10 s (Free plan allows no challenge here)
- characteristics ["ip.src", "cf.colo.id"], period 10, requests_per_period 40, mitigation_timeout 10
- expression:
  `(http.host eq "namusanga.com") and not cf.client.bot and not http.request.uri.path.extension in {"css" "js" "png" "jpg" "jpeg" "webp" "avif" "gif" "svg" "ico" "woff" "woff2" "ttf" "map"}`

## Custom rules (phase http_request_firewall_custom, ruleset 7e9af452d2f047758e533ea5f93cb280), in order
1. 5463114e553245d08d9f19bbb55dc1d3, skip (ruleset: current, phases: [http_ratelimit]), logging on,
   "verified crawlers pass": `cf.client.bot`
2. f78dc76e42a1422198161ec50a675e85, block, "exploit probes: block":
   `lower(http.request.uri.path) contains` any of /wp-login.php, /wp-admin, /xmlrpc.php, /.env,
   /.git, /phpmyadmin, /vendor/phpunit, /.aws, /cgi-bin/ (joined by or)
3. a20b8b31d8144147a1d8f19f3a92271a, managed_challenge, "admin and login: challenge":
   `(starts_with(http.request.uri.path, "/ghost/") and not starts_with(http.request.uri.path, "/ghost/api/content/")) and not cf.client.bot and not (starts_with(http.request.uri.path, "/ghost/api/admin/") and not starts_with(http.request.uri.path, "/ghost/api/admin/session") and any(starts_with(http.request.headers["authorization"][*], "Ghost ")))`
4. 89f4c82055ec40beb167c0aab53ec85d, block, "bad UA on writes: block":
   `http.request.method in {"POST" "PUT" "DELETE"} and (http.user_agent eq "" or lower(http.user_agent) contains "sqlmap" or lower(http.user_agent) contains "nikto")`
5. 1490bac9ecf44478b0b14cd86e68ddba (the original rule, kept, same id), managed_challenge,
   "Africa: managed challenge": `(ip.src.continent eq "AF")`. Was action challenge, "Block Africa".

## What the Free plan refused, and what was done instead
- Rate limit action managed_challenge: "not entitled to use the managed_challenge action in
  ratelimiting". js_challenge and challenge refused with the same message. Action is block (10 s).
  Because a false positive is now a hard block, static assets were excluded from the count: a cold
  visit to /, /blog/ and /work/ sends 18 + 14 + 14 = 46 same-host requests, which a fast human
  could fit into 10 s. Page and API requests still count; no human loads 40 pages in 10 s.
- Rule 2 with `matches` (regex): "the use of operator Matches is not allowed, a Business plan or a
  WAF Advanced plan is required". Used the lower(...) contains chain.
- A sixth custom rule: "exceeded the maximum number of rules in the phase
  http_request_firewall_custom: 6 out of 5".
- Brief rule d (`cf.threat_score gt 30 and not cf.client.bot`, managed_challenge) was created
  (id 9bf2ad6735524713977c897730751423) and then deleted: Cloudflare's field reference says the
  threat score "is now always 0", so the rule could never match and held the last slot. Brief rule
  e took the slot instead. To restore d anyway: POST the rule to
  zones/{zone}/rulesets/7e9af452d2f047758e533ea5f93cb280/rules after deleting rule 4.

## Deviations from the brief (deliberate)
- Rule 3 exemption is narrower than the brief's "any Authorization header": exempt only
  `Authorization: Ghost ...` (the Admin API key scheme) and never /ghost/api/admin/session, so a
  credential stuffer cannot skip the challenge by adding a junk header. Verified: junk header and
  "Ghost x" on the session endpoint are still challenged.
- Rate limit counts pages/API only (above). Rule d replaced by rule e (above).

## Verification (curl from this dev box, Frankfurt, loc=DE; all outputs real)
Before the change (11:42 UTC): /, /gpus/, /blog/ 200 Ghost HTML for python-requests/2.32 and empty
UA; /wp-login.php 404 from Ghost; /ghost/ 200.

After (11:50 UTC), `curl -s -A "$UA" -o body.html -w "%{http_code} %{header_json}"`:
- /, /gpus/, /blog/ with UA python-requests/2.32 and with empty UA: 200, Ghost HTML titles
  ("Nicholas Namusanga, GPU Kernel Engineer", "gpuprops: ...", "Nicholas Namusanga (Page 1)"),
  no cf-mitigated header. The body contains Cloudflare's invisible challenge-platform script
  (enable_js detections); that is not a challenge page.
- /wp-login.php, /WP-Login.php, /.env, /.git/config, /cgi-bin/x: 403 "Attention Required! |
  Cloudflare", "Sorry, you have been blocked".
- /ghost/ and /ghost/api/admin/site/ without a key: 403, cf-mitigated: challenge, "Just a moment...".
- Burst, 60 parallel requests to / in 2.94 s (11:48:19 UTC): requests 1 to 46 got 200, 47 to 60
  got 429 with body "error code: 1015"; 11 s later 200 again. A sequential run (60 in 10.05 s)
  tripped at request 50 with Retry-After 8 to 10. Cloudflare's counter is approximate: expect
  the cut at 40 to 50.
- 60 parallel requests to /assets/css/screen.css: 60 x 200, and a page right after: 200.
- POST /members/api/send-magic-link/ with UA "", "sqlmap/1.8", "Mozilla/5.00 (Nikto/2.5.0)": 403
  block page. Same POST with a browser UA: reaches Ghost (400 for the empty test body).
- deploy/ghost_admin.py against https://namusanga.com: GET /site/ and /posts/ OK (it was 403
  "Just a moment..." before the rule 3 exemption).
- IP Access Rule procedure: block on 192.0.2.1 created, read back, deleted (works with this token).
- Not verifiable from here: (a) a normal human browser passing the managed challenge with no
  click. The automated browser used here got the "Verify you are human" checkbox, which is what a
  managed challenge shows to automation. (b) Verified crawlers skipping the rules: needs a real
  Googlebot; use Search Console URL Inspection (Live test) to confirm.

## Operations
- Permanent IP block (the automatic part is only the 10 s rate-limit block; walling an IP for
  good is manual). The 5 custom-rule slots are full, so use an IP Access Rule (does not use a slot):
  POST zones/{zone}/firewall/access_rules/rules
  `{"mode": "block", "configuration": {"target": "ip", "value": "203.0.113.7"}, "notes": "why, date"}`
  (target "ip_range" for a /16 or /24, "asn" for a network, "country" for a country). Remove with
  DELETE .../access_rules/rules/{id}. Alternative: append `or ip.src in {203.0.113.7}` to rule 2.
- ghost_config.py logs in at /ghost/api/admin/session, which is now challenged for scripts.
  Either do routes/redirects uploads in Ghost Admin in a browser, or (untested) point this box
  at the origin for the run: add `45.77.53.204 namusanga.com` to /etc/hosts, run, remove it.
  theme_deploy.py uses the Admin API key and is exempt.
- Cloudflare dashboard: Security > WAF > Custom rules / Rate limiting rules; Security > Events
  shows each match with the rule id.

## Open findings (not changed: outside the brief)
- The origin 45.77.53.204 answers HTTPS directly (Caddy served /ghost/ 200 and /wp-login.php 404
  with --resolve to the origin), so all rules above can be bypassed by anyone who finds the IP.
  Fix: allow 80/443 in ufw only from Cloudflare's published IP ranges (refresh them with a cron),
  or Cloudflare Authenticated Origin Pulls in Caddy.
- Cloudflare-managed robots.txt (is_robots_txt_managed true, ai_training disallow) tells ClaudeBot,
  GPTBot, Google-Extended, GoogleOther, Baiduspider, Amazonbot, CCBot and others `Disallow: /`.
  That conflicts with "collectors allowed". Owner's decision whether AI assistants may read the site.
- Every African visitor, including potential clients, now sees a managed challenge once per 45 min.
