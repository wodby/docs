---
title: Email notifications
description: Choose which email notifications Wodby sends you for each organization, including cron and backup failures, certificates and weekly reports.
---

# Notifications

Manage email notification preferences from `User settings > Notifications`.

Notification settings are personal to your Wodby user. They are also scoped to one organization at a time.

## Choosing an organization

Use the organization selector at the top of the page to choose which organization's email notifications you want to configure.

Changing a notification setting affects only:

- your user account
- the selected organization
- the specific notification type you changed

It does not change notification delivery for other organization members.

## What you can configure

The page groups notification types by category, such as apps, clusters, automation, integrations, billing, and reports.

Each optional notification has its own toggle. Turning a notification off stops that type of email for your user in the selected organization.

Some notifications report something you must act on and are always sent. Their toggle stays on and can't be changed,
`Unsubscribe from all` leaves them on, and their emails have no unsubscribe link.

Examples include:

- failed app builds or deployments
- app creation results
- cluster creation or connection events
- successful or failed automatic cluster infrastructure and Kubernetes version upgrades
- automatic service source updates, inherited-service base revision updates, Git-backed stack updates, stack service
  revision updates, origin stack syncs, and app stack upgrades
- cron job and backup failures and recoveries, plus failed imports, certificate renewals, custom certificate expiration, service actions, or integration installs
- custom domain outages and recoveries
- breached spending limits
- weekly organization reports

## Cluster public IP changes

When a [single-node cluster's public IP changes](../clusters/managed.md#public-ip-changes) because its node was
replaced, Wodby emails the organization's owners and admins. The email names the old and the new IP and lists the
cluster's custom domains that still resolve to the old IP, so you know which DNS records to update. Wodby sends it once
for each new IP.

`Cluster public IP changed` is always sent: you can't turn it off.

## Security infrastructure upgrade notices (upcoming)

Wodby may send critical security upgrade notices to organization members who have permission to upgrade affected
clusters. These notices are separate from optional upgrade result emails and are not disabled by the notification
toggles or newsletter preferences.

A notice identifies clusters you can upgrade and explains the required action. The upcoming
[K3s host CA security update](../clusters/updates.md#k3s-host-ca-security-update-412) applies only to self-hosted K3s
servers. Check the cluster's current version and task history before acting: an automatic upgrade may have completed
since the notice was prepared.

## Scheduled cron and backup notifications

The `Cron job failures and recoveries` and `Backup failures and recoveries` settings control both failure and recovery
emails for scheduled automation:

- **Cron jobs:** Wodby emails organization admins on the first failure, then at most once every 24 hours when further
  runs fail. Repeated-failure emails use **Scheduled cron job still failing**. A new failure after a successful run
  sends an immediate email.
- **Backups:** Each failed scheduled occurrence sends an email. Repeated-failure emails use
  **Scheduled backup still failing**.
- **Recovery:** The first later conclusive success sends a recovery email immediately.

Cron and backup execution schedules stay as configured. Failure logs and emails include the next scheduled attempt
when available; disabled or overdue schedules are identified separately. If you change the schedule afterward, the
next run can differ from the time in an earlier message.

An automatic backup preset can create several backup artifacts in one scheduled occurrence. Any failed artifact makes
the occurrence fail, but recovery is reported only after every artifact in a later occurrence completes successfully.

A failed manual cron job or backup still emails the user who started it.

## Certificate renewal notifications

For automatic Let's Encrypt renewal, Wodby notifies organization admins after every failed attempt. The first email
uses **Certificate renewal failed**; later failures use **Certificate renewal still failing**.

Wodby keeps retrying, with longer delays after each consecutive failure, up to seven days between attempts.

If the certificate is already expired when a failure email is prepared, its subject says
**Certificate expired; renewal failed**. The Cloudflare action suffix remains when that attempt confirmed a browser
challenge. Emails covering both expired and valid certificates explicitly identify that the batch includes expired
certificates.

Failure task logs and emails include the next scheduled retry time. The relative delay is measured when the message
is generated; it is not a countdown that updates in your inbox. Correct external validation problems before expiry,
using the troubleshooting links below.

The first successful automatic retry after previous failures sends a **Certificate renewal recovered** email. The
certificate renewal notification preference controls both failure and recovery emails. If a task renews several
certificates, recovery is reported for the certificates that recovered, even if others still failed.

If a notification identifies a Cloudflare browser challenge, follow the
[Cloudflare troubleshooting steps](../providers/cloudflare.md#certificate-validation-behind-cloudflare). See
[certificate troubleshooting](../apps/certificate-troubleshooting.md) for other validation errors.

## Custom certificate expiration notifications

The `Custom certificate expiration` setting controls warnings for uploaded TLS certificates, which Wodby does not
renew automatically. Wodby emails organization admins 30, 14, 7, and 1 day before expiration and once after the
certificate expires. Each stage is sent once for a certificate's current expiration date.

## Custom domain outage notifications

The `Custom domain outages and recoveries` setting controls the emails you receive from
[uptime checks](../apps/uptime-checks.md#outage-and-recovery-alerts) as an organization owner or admin, or as a member
[chosen to receive them](../apps/uptime-checks.md#choose-who-receives-alerts): when a custom domain goes down or comes
back, and when it has been down for 7 days. Turning it off doesn't stop the checks or their tasks.

## Weekly organization report

Organization owners and admins get a weekly email that sums up the organization's previous week: items that need
attention, failed automation, automatic updates, outdated stacks and clusters, activity, and access and security
issues.

To stop or restart it for an organization, use the weekly organization report toggle on this page, or the unsubscribe
link in the email.

## Defaults

Notifications are enabled by default unless you turn them off.

If you have not saved a preference for a notification type yet, Wodby treats it as enabled.

## Access

Notification settings are available to users who can view the selected organization. The settings are the same regardless of your organization role because they control your own email preferences, not organization-wide behavior.

## Email unsubscribe links

Unsubscribe links in notification emails update the same personal, organization-scoped setting shown on this page.

## Related pages

- [User settings](index.md)
- [Emails](emails.md)
- [Organization](../org.md)
