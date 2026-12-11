---
description: Wodby checks custom domains from outside once a minute and alerts you when one stops answering. Learn what counts as down, settings, recipients and billing.
---

# Uptime checks

Wodby requests your custom domains once a minute from outside Wodby. If a domain stops answering, Wodby records a task
on the app environment and emails your organization's owners and admins, or the
[recipients you choose](#choose-who-receives-alerts). It does the same when the domain comes back.

Uptime checks are available on paid plans. You don't need to set anything up: a check starts automatically once a
domain has resolved.

- A domain with a Let's Encrypt certificate starts after the certificate is issued.
- Any other domain starts once its hostname resolves to a public address.

If your organization moves to the free Developer plan, its checks stop.

## Included checks

Paid plans include uptime checks for 10 domains in your organization. Each switched-on check uses one, whichever
environment its domain is in.

New domains are switched on automatically, oldest first, until all 10 are in use. After that, new domains start with
their check switched off. A domain whose check started switched off stays off until you switch it on.

## Extra domains

You can switch on checks for more than 10 domains yourself. Each extra domain with its check switched on costs $1 a
month. The charge appears as `Uptime checks` on your organization's billing page and invoices.

Charges are prorated: an extra domain switched on mid-month costs only for the rest of the month, and switching it
off credits the unused part on your next invoice. See [billing](../pricing.md#uptime-checks).

Extra checks count toward your organization's [spending limit](../pricing.md#spending-limits) like other addons. If
switching on another check would exceed the limit, Wodby refuses it. You can always switch a check off or change its
settings.

Domains that can't be checked, listed below, don't use any of the included checks.

## What is checked

Each hostname in an environment has one check, shared by all of its paths. The check sends a `GET` request to the
hostname's main or primary path, or otherwise to its shortest path. You can choose another path in the
[check's settings](#check-settings). It uses HTTPS when the domain has a certificate and HTTP when it doesn't.

These have no uptime check, and you can't switch one on:

- Wodby-generated [technical domains](endpoints.md#technical-domains)
- private routes
- wildcard hostnames
- domains that [Private App Access](access.md) publishes through a provider

## What counts as down

A check fails when:

- the hostname doesn't resolve, or resolves to a private address
- the connection fails
- the TLS certificate can't be verified, for example because it expired or doesn't cover the hostname
- the domain doesn't answer within 10 seconds
- the response is a `5xx` status
- the response is a `4xx` status, if `Require 2xx or 3xx` is on for the check

A domain counts as down when this happens in two checks in a row and a second location agrees. A short network problem
or a single failed request doesn't cause an alert.

A domain must pass once before it can alert. A domain that has never answered, such as an old hostname that no longer
points to your app, doesn't send any alerts.

A domain counts as up again after two passing checks in a row.

By default, every other response counts as up, including redirects, `401`, `403`, `404`, and `429`. A check then shows
that something answers, not that your app works correctly:

- A site behind Basic Auth answers `401`, so the check only shows that something answers.
- Wodby doesn't follow redirects, so a redirect counts as up even if its destination is down.
- A domain behind a proxy or CDN may answer from the proxy while your app is down.
- A firewall that answers checks with `403` counts as up, so a check can miss an outage behind it.

To check more strictly, point the check at a health endpoint of your app and turn on `Require 2xx or 3xx`.

Checks keep running during deployments. A deployment that makes a domain fail two checks in a row is reported as an
outage.

## Check settings

Open the domain from `Apps > [App] > [Environment] > Endpoints > Domains` to switch its check on or off or change its
settings. The settings apply to every path of that hostname.

- **Path:** a path to request instead of the route's own, such as a health endpoint like `/health`. It can include a
  query string, for example `/health?full=1`. It must start with `/` and can't point to another host. Leave it empty to
  request the route's own path.
- **Require 2xx or 3xx:** only `2xx` and `3xx` responses count as up, so `401`, `403`, or `404` counts as down.
  This is off by default. If your domain uses Basic Auth, choose a path that doesn't require a password, or leave this
  off.

You can also use the API: send `PUT /v1/app-routes/{id}/uptime-check` with any of `enabled`, `path`, and
`requireSuccess`, for example `{"enabled": false}`.

Switching a check back on requires a paid plan. Beyond the included 10, it becomes an
[extra domain](#extra-domains). The domain must pass once again before it can alert.

## See all checks

`Organization > Uptime > Domains` lists every checked domain in the environments you can access, with:

- its status and latest result
- its uptime over the last 30 days
- how many outages it had over the last 30 days

It also shows how many of your organization's included checks are in use, counting every environment, including ones you
can't access.

Uptime over 30 days counts from when Wodby first saw the domain resolve, if that was less than 30 days ago. Each outage
counts from when Wodby confirmed it, so short outages can read slightly shorter than they were.

The API lists the same checks with `GET /v1/uptime-checks`.

## Outage and recovery alerts

Each outage and recovery appears as an automatic task on the app environment, with a title such as
`Domain example.com is down` or `Domain example.com recovered`. You can find these tasks in the app's
[task list](tasks.md). The down task's log shows why the check failed.

Wodby also emails your organization's owners and admins, or the [recipients you choose](#choose-who-receives-alerts),
about each outage and recovery. Members can turn these emails off for themselves with the
`Custom domain outages and recoveries` setting in their
[notification settings](../user/notifications.md#custom-domain-outage-notifications). Tasks are recorded either way.

A domain that keeps going down and coming back sends at most one down email per 30 minutes. If an outage ends before
its down email is due, Wodby sends no email about it. You only get a recovery email for an outage you were emailed
about.

## Choose who receives alerts

By default, uptime emails go to your organization's owners and admins. You can send them to other members, or to email
addresses outside your organization such as a team's on-call address.

1. Open `Organization > Uptime > Alerts` and select **Add destination**. Choose a member, or enter an email address
   with an optional name.
2. Under **Uptime alert recipients** on the same tab, choose who receives uptime emails, then select **Save**.

To send one domain's emails to different people, open the domain in `Organization > Uptime > Domains` and choose them
in its **Alert recipients** card. Select **Use the organization's recipients** to go back.

Who receives an email:

- A domain with its own recipients sends to them.
- Any other domain sends to the organization's recipients, or to the owners and admins if none are chosen.
- An email about several domains goes to the recipients of each of them.

An email address must be confirmed before it receives alerts. Wodby sends it a confirmation email when you add it, and
the link in it works for 7 days. Every alert sent to the address has a link to stop alerts to it. To send it alerts
again, select **Resend confirmation** on the Alerts tab.

Members receive alerts at their primary email address, and their own notification setting still applies. A member who
leaves the organization stops receiving them.

Organization owners and admins add and remove destinations and choose the organization's recipients. A domain's
recipients can be changed by members who can change its app environment. An organization can have up to 20
destinations.

The API manages the same with `/v1/alert-destinations` and `/v1/alert-recipients`.

## Domains down for 7 days

After a domain has been down for 7 days, Wodby checks it once an hour and sends one email about it. If the
domain no longer points to Wodby, switch off its check or remove the domain.

If the domain comes back, one passing check ends the outage, Wodby sends an email, and checks return to once a minute.

## When checks don't run

Checks don't run while an app environment is paused or in [maintenance mode](maintenance.md), or while it is being
created, imported, paused, resumed, migrated, or deleted.

These actions end an open outage without a recovery email:

- switching off the domain's check
- disabling the domain's routes
- pausing the app environment
- turning on maintenance mode

When an action ends an open outage this way, the check starts over. Once checks run again, the domain must pass once
before it can alert.

## Requests in your logs

Each checked domain gets one request a minute in your access logs, with a user agent that starts with
`WodbyUptimeCheck/1.0`. A domain that is failing can get a few more, because other locations confirm the failure.

These requests count as normal traffic for your app and [rate limits](endpoints.md#request-rate-limits). To leave them
out of your analytics, filter by the user agent.

The requests come from changing IP addresses, so you can't allowlist them by IP. If a firewall drops requests from
addresses it doesn't know, the check fails and the domain is reported as down. In that case, switch off the domain's
check.

Don't use the user agent to grant access. Anyone can send the same value.
