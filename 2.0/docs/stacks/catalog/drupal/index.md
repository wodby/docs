---
description: Deploy Drupal 10, 11 or 12 on Wodby with the Drupal catalog stack. Start from the Drupal CMS or Vanilla Drupal boilerplate or connect your repository.
---

# Drupal stack guide

The Wodby Drupal catalog stack provides separate Drupal 10, Drupal 11 and Drupal 12 entries. The current service
composition and version choices are documented in [`wodby/stack-drupal`](https://github.com/wodby/stack-drupal).

Start with the Drupal CMS or Vanilla Drupal boilerplate offered by the stack, or connect a compatible Composer-based
repository. The default Drupal root subdirectory is `web`; change the PHP app service's `Drupal root subdirectory`
setting when your repository uses a different layout.

## Drupal 12

Drupal 12 differs from the Drupal 10 and 11 entries in these ways:

- It runs on PHP 8.5, which Drupal 12 requires.
- New apps start from the Vanilla Drupal boilerplate. The Drupal CMS boilerplate is not available for Drupal 12 yet.
- Drush 15 runs through Drupal core's `dr` command, not `drush`. For example, run `dr cache:rebuild` and
  `dr updatedb`. Drush commands are available only after Drupal is installed. Drush 15 is a release candidate.
- PostgreSQL is offered in versions 18 and 19, because Drupal 12 requires PostgreSQL 18 or newer. Cloud MariaDB is
  not offered, because Drupal 12 requires MariaDB 10.11 or newer.
- Search API Solr does not support Drupal 12 yet, so [Solr search](solr.md) is not available for Drupal 12.
- The Drupal Redis module supports Drupal 12 only in its 2.x beta releases.

## Install Drupal

After the first deployment, open the app's main domain and finish the Drupal installer. Until the installation has
finished, every other page answers with a 503 and the message `Drupal is being installed`, so nothing else can reach a
half-installed site. If you left the installer, open `/core/install.php` to continue.

If a site shows `No route found`, loses its theme styles, or fails when saving a form right after installation, run
**Rebuild all cache** from the PHP app service.

## Runtime configuration

Wodby generates `wodby.settings.php` from the app environment and its linked services, and includes it from the active
Drupal site's `settings.php`.

The generated settings provide:

- database connection values from the selected database link
- public, private, temporary, and configuration-sync paths
- trusted-host patterns from the app environment routes
- generated hash and file-sync salts
- optional Valkey or Redis cache configuration when the Drupal Redis module is present
- the password override used by the [Drupal Solr integration](solr.md)

Do not edit the generated file inside a running container. Put application-specific overrides in your repository's
`settings.php` after the Wodby include. If a custom repository replaces `settings.php`, keep this include:

```php
include getenv('CONF_DIR') . '/wodby.settings.php';
```

## Files and configuration sync

The active site's public files, private files, and Wodby's default configuration-sync directory are on persistent
shared file storage. You can override `$settings['config_sync_directory']` in your own `settings.php` when configuration
belongs in the application repository instead.

Use [application imports](../../../apps/imports.md) for service files and [database imports](../../../databases/imports.md)
for database content. Use the [web terminal](../../../apps/web-terminal.md) when you need interactive access to a
running container.

## Cron and application actions

The Drupal PHP service defines an hourly Drush cron schedule using the app environment's primary URL. You can change the
schedule or run it manually from the app environment's [Cron](../../../apps/cron.md) page.

The service also exposes actions to:

- rebuild Drupal caches
- generate a one-time login link
- apply pending database updates

Run these from the app service operations in the dashboard. Use the [web terminal](../../../apps/web-terminal.md) for
other one-off Drush or Composer commands.

## Traces, metrics, and logs

The stack includes an OpenTelemetry Collector, disabled by default. When you enable it and set where it forwards data,
the PHP service gets the standard OpenTelemetry SDK variables that point to it. Add the OpenTelemetry PHP SDK with
Composer; it then starts without code changes.
See [PHP applications](../../../apps/observability.md#php-applications) and
[OpenTelemetry Collector in application stacks](../../../apps/observability.md#opentelemetry-collector-in-application-stacks).

## Optional services

The catalog stack can link Drupal to a database, shared files, Valkey, mail, Gotenberg, and Solr. Optional services and
their defaults can change over time, so review the selected stack entry during app creation instead of relying on a
static container list.

For search setup, see [Connect Drupal to Solr](solr.md).
