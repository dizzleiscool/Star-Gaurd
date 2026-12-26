# Star Guard Premium — starter implementation
Deploy on Railway with a PostgreSQL service. Set DISCORD_TOKEN, DATABASE_URL (reference PostgreSQL). Enable Server Members and Message Content privileged intents in Discord Developer Portal. Invite with bot and applications.commands scopes and permissions to manage channels, roles, messages, moderate, kick and ban members. Place bot role above managed roles. Run npm install and npm start locally, or deploy this folder via GitHub to Railway. No HTTP port is needed for this worker.

Run /smp action:setup as server owner. No license or activation is required. Restrict distribution of the bot to eligible purchasers; anyone who can install the bot can use it. Use a NEW test server first. Setup creates its own roles/channels and overwrites permissions on managed channels when rerun. Assign Community Member manually to verified users. Management is a trusted role; assign manually. Existing Administrator permissions bypass channel restrictions. /automod enabled:true words:word1,word2 enables basic filters. /smp action:audit checks missing resources only. Disabling SMP closes applications but preserves channels and permissions. Support/report channels are placeholders, not private ticket systems; do not submit sensitive information there.

Implemented: license-free access, PostgreSQL configuration/cases, modern Creator SMP layout, role-based private categories, application submission and management approval, warn/kick/ban/timeout/history/purge, basic spam/invite/mention/word filtering. Not implemented: payments, dashboard, AI, anti-raid/nuke, backups, Minecraft integration, verification, ticketing, appeals, other visual styles, full permission audit, staff hierarchy automation. Syntax checked only; live Discord and database testing required. Do not deploy as production security protection until tested.

## v1.1.0 additions
Owner commands: /security enabled, /backup action (save/list), /style theme, /verifysetup, /escalation enabled. Run SMP setup first; post verification in a channel visible to Unverified. Give bot View Audit Log for audit events. Raid monitoring alerts at eight joins in ten seconds; no automatic anti-nuke or raid containment. Backups are snapshots only, not restoration. /ticket reason and /appeal reason open private channels for current members; /close deletes the channel (no transcript). /untimeout member, /unban id, /slowmode seconds. Escalation counts AutoMod incidents over seven days. No new environment variables. AI, dashboard, Minecraft integration and full staff workflows are not included. Test in a disposable guild before production.

## 1.2.0 incremental update
/guard enabled:true enables raid-triggered lockdown of managed public channels; /panic enabled:false restores saved permission states. /filter configures six optional filters (requires AutoMod). /audit lists privileged roles. /case id: views a case. /restore id: restores existing channel overwrites only; review backup before use. Owner-only configuration. No licensing or Minecraft plugin. Not live-tested. AI, dashboard, automatic anti-nuke containment and remaining planned features are not included.

## Dashboard (v1.3.0)
In Railway generate a public domain for the bot service, target port 3000 (or PORT). Set DISCORD_CLIENT_ID to the application ID, DISCORD_CLIENT_SECRET to the OAuth2 client secret, and DASHBOARD_URL to the HTTPS public origin. In Discord Developer Portal > OAuth2 add the exact redirect https://YOUR-DOMAIN/callback. Redeploy. Only actual server owners can access their installed servers. Sessions expire after one hour or restart. Dashboard supports editing existing protection flags and filters, and viewing cases, applications, tickets, backups and managed channels/roles. Setup, application decisions, backup restoration and other actions remain Discord commands. No license. No Minecraft plugin. Live OAuth and database testing required.

## 1.4.0
Redesigned responsive dashboard, section navigation, server icons, logout, readiness endpoint `/health`, and explicit missing OAuth configuration response. Existing owner-only access and settings remain. Live OAuth testing required.

## v1.5.0
Use /ticketsetup channel support to post a panel. /role move role position changes hierarchy. Dashboard includes equivalent forms. Bot needs Manage Roles and Manage Channels. Ticket panels support claim and close; transcripts and drag-and-drop are not implemented.

## 1.9.0 incremental management module
`/staff` and `/creator` use an action selector. Staff requests, warnings, strikes, quota/hierarchy notes, creator scheduling and season notes are stored in PostgreSQL. Owner can review pending requests via staff approval (detail approved/denied); approval changes record status only. Promotion/demotion adds/removes a selected manageable non-admin role. Activity counts existing moderation cases, not streaming activity. Creator recording creates a restricted voice channel; automatic cleanup is not implemented. Questionnaire, scoring, interview, waitlist and season actions are records only, not automated workflows. No destructive reset command, external notifications or new dashboard controls in this build. Live testing required.

## 2.0.0 beta 1
/template action:list, preview, setup (confirm: APPLY). 25 presets including existing Creator SMP via /smp action:setup. Existing channels are preserved. Templates create basic channels and roles; configure panels and security separately. No dashboard template editor or custom import/export yet. Test in a spare server.

### Server reset
`/server reset confirm:RESET` permanently deletes channels, categories and removable roles. Only the server owner can run it. Star Guard needs Administrator and a high role. Discord-managed roles, @everyone, roles assigned to Star Guard and roles above its hierarchy remain. Discord may reject deletion of protected community channels. Existing dashboard/database records are retained; reconfigure integrations after reset. Test in a disposable server first.

## Dashboard update (2.0.0-beta.2)
- Responsive dark/light dashboard, dedicated navigation, server overview, protection status, recent moderation, empty states, and save feedback.
- AutoMod & raid rules: configurable spam count/window/timeout, mention limit, invite filter, raid join threshold/window, AutoMod and raid/audit log destinations. Unconfigured guilds retain the existing defaults. AutoMod and security monitoring must be enabled for their respective rules to run.
- Advanced security: enable quarantine/anti-nuke monitoring, configure minimum account age, audit action threshold, incident log destination, trusted users/roles and approved bots. The dashboard uses the same database configuration as /protection.
- Existing OAuth login, owner-only access, origin and CSRF checks, role/channel tools, ticket tools, backups and /server reset remain available.
- No new Railway variables or database migrations are required beyond the existing configuration. Redeploy using the existing DATABASE_URL and Discord OAuth variables.
- Run npm run check and npm test locally. Live Discord and PostgreSQL integration still requires testing on a staging server.

## Moderation expansion — 2.0.0-beta.3
Dashboard URL: https://star-gaurd-production.up.railway.app (default, override with DASHBOARD_URL).
Register this exact Discord OAuth redirect: https://star-gaurd-production.up.railway.app/callback.
The new /dashboard command returns the current guild's dashboard and member appeal portal. Owner management is separate from member access: members and banned users can sign in to review only their own cases and submit appeals. OAuth remains required.
Optional Railway variable STAR_GUARD_DEV_IDS is a comma-separated list of developer user IDs. Leave blank to disable developer commands. /dev settings is opt-in by the server owner and only controls diagnostic assistance. /dev premium stores an entitlement marker (not a billing system). /dev blacklist accepts a server ID, not a user ID. Maintenance and blacklist gate slash commands, not background security.
New commands: /softban, /tempban, /jail, /unjail, /nickname, /lock, /unlock, /note, /memberprofile, /case view, /case edit, /case revoke, /appealcase, /reviewappeal, /staffapproval, /dashboard and /dev stats|diagnostics|servers|maintenance|blacklist|premium|settings. Existing /slowmode, /staff, /protection, /panic, /server reset and other commands remain.
- Tempbans persist and expire only if the current ban reason still matches the recorded ban marker. Softban deletes up to one day of recent messages.
- Jail removes manageable roles and uses a restricted role; unmanageable roles or explicit member permission overrides may bypass channel restrictions. Unjail will not restore administrator roles; review those manually. Existing or newly created channels and partial Discord failures require staff review.
- Lock restores saved @everyone permission bits; explicit role/member allows can bypass it.
- Case revocation and approved appeals mark case records revoked. Temporary bans can be reversed automatically when a matching active ban is verified. Other sanctions must be reviewed/reversed manually to avoid undoing newer unrelated punishments.
- Custom AutoMod rule thresholds are per violation type, with a configurable rolling history period. Set delete/warn/timeout/kick/ban per rule. The selected rule replaces legacy automatic timeout/escalation for that filter. Duplicate detection, domain/invite allowlists, blocked domains/extensions, channel/role exemptions, nickname filtering and log destinations are editable.
- Advanced security has independent audit-event thresholds (0 disables; blank inherits global). Optional daily structural snapshots supplement /protection snapshot and restore. Snapshots do not recover deleted messages or arbitrary member-role assignments. No automatic rollback of destructive actions.
- Staff activity quota and serious-action approval supported; existing staff applications, strikes, hierarchy, promotions and leave features remain. Configured staff roles gate notes/profiles in addition to Discord moderation permissions.
- Logs store message IDs and event metadata, not deleted/edited message content. Configure a private log channel for each category. Case export is owner-only. Member search is ID-based. Recent activity is shown on page load; no streaming analytics.
- Database schema is upgraded at startup through additive CREATE/ALTER statements; keep existing DATABASE_URL. Back up your DB and test in a disposable guild before production deployment.
- Verification: npm run check and npm test. Runtime dependency installation and live Discord/PostgreSQL/OAuth were not available in the build environment.
