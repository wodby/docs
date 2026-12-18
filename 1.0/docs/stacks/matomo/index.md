---
description: "Set up Matomo analytics on Wodby 1: database credentials, geolocation, customization, Redis, mail delivery, cron and the stack changelog."
---

# Matomo stack guide

## Setup

Use the following credentials during the initial setup on the Database Setup step:

* Database Server: `matomo`
* Login: `matomo`
* Password: Copy the value of `MYSQL_PASSWORD` from `[Instance] > Stack > Database` page
* Database Name: `matomo`

## Geolocation

Since version [0.6.0](#060) Matomo comes with GeoIP 2 databases. On Matomo settings page go to `Geolocation` under `System`, choose option `GeoIP 2 (Php)` and click save.

## Customization

You can customize matomo settings by editing `config/config.ini.php` file from the SSH container. After the initial release you may not have permissions to do so, to fix that, you just need to redeploy your stack from `[Instance] > Stack > Operations` page.

## Redis integration

You can use redis to store Matomo cache (by default stored in the local filesystem):

* Enable redis service in your application stack from `[Instance] > Stack` page
* Copy your instance UUID from `[Instance] > Settings` page
* Access the server hosting your matomo instance as root and append `/srv/wodby/instances/[INSTANCE UUID]/app/config/config.ini.php` file with the following values:

```
[Cache]
backend = chained

[ChainedCache]
backends[] = array
backends[] = redis

[RedisCache]
host = "redis"
port = 6379
timeout = 0.0
password = "Copy the value of `REDIS_PASSWORD` from `[Instance] > Stack > Redis page`"
database = 14
```

## Mail delivery

Go to `Settings > System > General settings > Email server settings` in your Matomo instance. Specify `opensmtpd` as server address and `25` as port. For more details how to configure guaranteed email delivery see [OpenSMTPD stack documentation](../opensmtpd/index.md)

## Cron

By default we run the following cron command from [crond container](#crond) every hour:

```
/usr/local/bin/php /var/www/html/console core:archive --url=${WODBY_URL_PRIMARY}
```

## Containers

### PHP

{!containers/php.md!}

### Crond

{!containers/php-crond.md!}

`$WODBY_HOST_PRIMARY` is a domain marked as primary. 

### SSHd

{!containers/php-sshd.md!}

### [OpenSMTPD](../opensmtpd/index.md)

### [MariaDB](../mariadb/index.md)

### [Redis](../redis/index.md)

## Changelog

This changelog is for Matomo stack on Wodby, to see image changes see tags description on [repository page](https://github.com/wodby/matomo/releases).

### 1.5.2

- ⬆️ Matomo 6.0.1, 5.14.4
- Matomo PHP runtime:
    - ⬆️ PHP 8.4.29 (Matomo 6) and 8.2.37 (Matomo 5) with [security fixes](https://www.php.net/ChangeLog-8.php#8.4.29), including three critical ones: a MySQL string escaping bypass with the gb18030 character set (CVE-2026-151070), a shell argument escaping bypass under legacy multibyte locales (CVE-2026-128988), and shared JIT memory corruption when a worker stops during JIT compilation (CVE-2026-150691)
- 📜 Updating Matomo 5 now removes files of the old release from Matomo's core, libraries and bundled plugins, as Matomo's own updater does. Marketplace plugins and settings are kept
- 🏔️ Alpine Linux 3.25.1 for Matomo

### 1.5.1

- ⬆️ Nginx 1.31.11, 1.30.9
- 📜 MariaDB also accepts the official image's `MARIADB_` variables, such as `MARIADB_ROOT_PASSWORD`, alongside the `MYSQL_` ones. When both are set, the `MARIADB_` one is used
- ⬆️ Adminer 6.3.2 with the PHP 8.5.14 security fixes
- 🏔️ Alpine security updates for MariaDB, Nginx and OpenSMTPD, including OpenSSL security fixes

### 1.5.0

- ⭐️ Added Matomo 6.0.0 on PHP 8.4, the default for new apps. Matomo 5 stays available as Matomo's long-term support version
- 📜 Switching an app from Matomo 5 to 6 updates its files and database on the next deployment. Back up the database first: the update can't be undone by switching back. Matomo 6 removes the SEO plugin, turns on Tracking Spam Prevention and no longer ships `misc/cron/archive.sh`, so custom cron jobs must run `console core:archive`. See the [Matomo changelog](https://matomo.org/changelog/) for other changes

### 1.4.23

- Matomo PHP runtime:
    - ⬆️ PHP 8.2.36 with [security fixes](https://www.php.net/ChangeLog-8.php#8.2.36), including request smuggling into PHP-FPM and use-after-free bugs that can let an attacker run code on the server
    - 📜 Session upload progress is now off by default, because PHP 8.2.36 refuses session setting changes at runtime while it is on, which Matomo makes
- ⬆️ PHP 8.4.28 with [security fixes](https://www.php.net/ChangeLog-8.php#8.4.28) in Adminer

### 1.4.22

- 🐞 Fixed deployments of existing Matomo sites failing after the update to 1.4.21 with `rm: can't remove '/var/www/html/plugins/CoreConsole/Commands/GenerateAngularComponent.php'`. If a deployment failed, Matomo asks for a database upgrade. Upgrade the instance to this stack version to complete it

### 1.4.21

- ⬆️ Matomo 5.14.3
- Matomo PHP runtime:
    - ⭐️ Added the sysvsem, sysvshm and sysvmsg extensions that ship with PHP. They let PHP processes in one container share locks, memory and message queues
    - ⬆️ MongoDB extension 2.5.7 with security fixes in its bundled client libraries (CVE-2026-120954, CVE-2026-120678, CVE-2026-114655)
    - ⬆️ Event extension 3.2.0, which fixes heap buffer overflows in `EventBuffer::read()`, `copyout()` and `pullup()`
    - ⬆️ OpenTelemetry extension 1.5.0, which fixes a crash in instrumentation hooks
    - ⬆️ Brotli extension 0.21.1
    - ⬆️ ast extension 1.1.4
    - 🐞 Fixed security issues in the PostgreSQL client library used by the `pgsql` and `pdo_pgsql` extensions: libpq 18.7 fixes 52 CVEs, including CVE-2026-6460, CVE-2026-6467, CVE-2026-14661 and CVE-2026-18447
- 🏔️ Alpine Linux updates for the Matomo PHP runtime, including a zlib security fix (CVE-2026-4738)

### 1.4.20

- ⬆️ MariaDB 10.11.20
- ⬆️ Nginx 1.31.9, 1.30.7 with fixes for the [nginx2root](https://xint.io/blog/nginx2root-remote-code-execution) remote code execution vulnerabilities (CVE-2026-123007, CVE-2026-123633, CVE-2026-121810, CVE-2026-123634, CVE-2026-113425) and other [security issues](https://nginx.org/en/security_advisories.html)
- Adminer:
    - ⬆️ Apache 2.4.71 with security fixes (CVE-2026-119618, CVE-2026-106023, CVE-2026-109163)
- 🏔️ Alpine Linux updates for MariaDB and Nginx, including a zlib security fix (CVE-2026-4738)

### 1.4.19

- Matomo PHP runtime:
    - 📜 PHP-FPM now gives running requests up to 20 seconds to finish when the container stops. Set `PHP_FPM_PROCESS_CONTROL_TIMEOUT` to change the limit, or `0` for the previous behavior
    - 🐞 Fixed the OpenSSH [password authentication bypass](https://alpinelinux.org/posts/2026-11-05-openssh-password-authentication-bypass/). SSH password logins are off by default; update promptly if you set `SSHD_PASSWORD_AUTHENTICATION=yes`
- Adminer:
    - ⬆️ Adminer 6.3.0
    - 📜 Adminer now runs on Alpine Linux with Apache and PHP-FPM instead of the Debian-based official PHP image. Default database settings, designs, plugins and PHP limits work as before
- ⬆️ Redis 7.4.12
- 🏔️ [Alpine Linux updates](https://alpinelinux.org/posts/alpine-3.21.10-3.22.8-3.23.8-3.24.4-released/) for Nginx and Redis

### 1.4.18

- ⬆️ Adminer 6.2.0
- ⬆️ PHP gRPC extension 1.84.1
- Nginx:
    - ⬆️ VTS module 0.2.7 with buffer-overflow, reporting and concurrency fixes
    - ⬆️ ngx_brotli with Brotli 1.2.1
- 🐞 Fixed the [Brotli decoder security issue](https://github.com/google/brotli/releases/tag/v1.2.1) (CVE-2026-111497) in the Matomo PHP runtime and Adminer images
- 🏔️ Alpine Linux updates for Nginx, including the Brotli decoder fix (CVE-2026-111497)

### 1.4.17

🏔️ [Alpine Linux security updates](https://alpinelinux.org/posts/Alpine-3.21.9-3.22.7-3.23.7-3.24.3-released.html) for MariaDB

### 1.4.16

🏔️ [Alpine Linux security updates](https://alpinelinux.org/posts/Alpine-3.21.9-3.22.7-3.23.7-3.24.3-released.html) for Nginx, Redis and OpenSMTPD

### 1.4.15

- ⬆️ Matomo 5.14.2

### 1.4.14

- ⬆️ Matomo 5.14.1
- ⬆️ PHP 8.2.35 with fixes for two critical remote code execution vulnerabilities (CVE-2026-109618, CVE-2026-109619)

### 1.4.13

- ⬆️ Nginx 1.31.8, 1.30.6
- ⬆️ Adminer 6.1.2
- 🏔️ Alpine Linux updates for Nginx, including a zlib security fix (CVE-2026-85091)

### 1.4.12

- Adminer:
    - ⬆️ Adminer 6.1.1
    - 🐞 PHP execution-time and upload-size settings now take effect, with 512M defaults for upload and POST sizes. Use `PHP_MEMORY_LIMIT` (default 512M) instead of the ineffective `PHP_CLI_MEMORY_LIMIT`

### 1.4.11

- Nginx:
    - ⬆️ Nginx 1.31.6, 1.30.5
    - ⚠️ Removed the optional XSLT module
- Adminer:
    - ⬆️ Adminer 6.1.0
    - 🐞 Fixed default database host and database name not being applied in the login form

### 1.4.10

- ⬆️ Nginx 1.31.5
- ⬆️ Updated the gotpl template renderer in the Nginx image
- ⬆️ MariaDB 10.11.19, 10.6.28
- 📜 MariaDB initialization accepts common archives containing one SQL payload, ignores macOS metadata, and reports unsupported files clearly
- 🐞 Fixed quoting of semicolon-delimited table exclusions in database backups
- ⬆️ Redis 7.4.11
- ⬆️ Updated the gotpl template renderer in the MariaDB and OpenSMTPD images
- ⬆️ Adminer 6.0.2, including the security fixes introduced in 6.0.0
- 🐞 Adminer reports unavailable plugins more clearly

### 1.4.9

Matomo 5.12.0

### 1.4.8

Matomo 5.11.1

### 1.4.7

Matomo 5.10.1

### 1.4.6

Matomo 5.8.0

### 1.4.5

Matomo 5.7.0

### 1.4.4

Matomo 5.6.2

### 1.4.3

Matomo 5.5.1

### 1.4.2

Matomo 5.4.0

### 1.4.1

Matomo 5.3.2

### 1.4.0

Matomo 5.3.1

### 1.3.0

Matomo 5.2.2

### 1.2.2

Matomo 5.1.2

### 1.2.1

Matomo 5.1.1

### 1.2.0

Matomo 5.1.0

### 1.1.5

🔁 Matomo rebuilt against the latest PHP image

### 1.1.4

- ⬆️ Matomo 5.0.3
- ⬆️ PHP updated to 8.2
- 📧 Mail delivery method changed to `msmtp` for all versions

### 1.1.3

Version upgrade workflow fixes

### 1.1.2

Version upgrade workflow fixes

### 1.1.1

Version upgrade workflow fixes

### 1.1.0

⬆️ Matomo 5.0

### 1.0.6

🔁 Matomo rebuilt against the latest PHP image

### 1.0.5

⬆️ Matomo 4.15.1

### 1.0.3

⬆️ Matomo 4.14.2

### 1.0.2

⬆️ Matomo 4.14.1

### 1.0.1

🏔 Alpine updated to 3.17.2

### 1.0.0

- ⚠️ This version of stack requires server infrastructure 6.0.0+
- ⬆️ Matomo 4.13.3

### 0.16.1

⬆️ Matomo 4.13.0

### 0.16.0

⬆️ Matomo 4.12.3

### 0.15.4

⬆️ Matomo 4.11.0

### 0.15.3

- 🔃 Matomo rebuilt against updated PHP image
- ⭐️ Added Nginx 1.23, 1.22

### 0.15.2

⬆️ Matomo 4.10.1

### 0.15.1

⬆️ Matomo 4.10.0

### 0.15.0

- ℹ️ This update requires server infrastructure at least 5.9.0
- ⬆️ Matomo 4.9.0
- 🏔 Alpine Linux updated to 3.15

### 0.14.3

🏔 Security updates for base OS Alpine Linux

### 0.14.2

⬆️ Matomo 4.8.0

### 0.14.1

- Bugfix: access to html files under plugins directory forbidden
- Bugfix: unexpected text files
- Bugfix: matomo.js is not writable by the web server

### 0.14.0

- ⬆️ Matomo 4.7.1
- ⬆️ Matomo 4 rebased to PHP 8.1
- ⭐️ Added new Nginx service with Matomo preset that provides a better security, we recommend switching to this service 
- 🪦 Matomo 3 has reached EOL

### 0.13.0

⬆️&nbsp; Matomo 4.6.2

### 0.12.2

⬆️&nbsp; Matomo 4.3.1

### 0.12.1

⬆️&nbsp; Matomo 4.2.1

### 0.12.0

Added Matomo v4

### 0.11.2

- ⬆️&nbsp; Base image Alpine Linux updated to 3.12.3
- 🦴&nbsp; `ImagePullPolicy` changed to `IfNotPresent`

### 0.11.1

Matomo 3.14.1

### 0.11.0

Matomo 3.14

### 0.10.3

Matomo updated to 3.13.6

### 0.10.2

Matomo updated to 3.13.5

### 0.10.1

Matomo updated to 3.13.4

### 0.10.0

Matomo updated to 3.13.0

### 0.9.1

Matomo updated to 3.12.0

### 0.9.0

- Matomo updated to 3.11.0
- Bugfix: crond service missed preloaded icon library

### 0.8.2

Bugfix: duplicated Nginx services (missing version 1.16)

### 0.8.1

Bugfix: default Nginx service version had an incorrect preset that caused 403 Forbidden error.

### 0.8.0

- Matomo updated to 3.10.0
- Adminer updated to 4.7.2 
- Alpine Linux updated to 3.10.1

### 0.7.3

- Matomo and Adminer rebuilt against the latest PHP image
- Added new Nginx versions 1.17, 1.16

### 0.7.2

- Matomo and Adminer rebuilt against the latest PHP image
- Nginx:
    - Added new latest version 1.16
    - Updated to 1.15.12
    - Pagespeed version no longer shown in headers https://github.com/wodby/nginx/issues/32
- Alpine Linux updated to 3.9.4

### 0.7.1

- Matomo and Adminer rebuilt against the latest PHP image
- Nginx:
    - Updated to 1.15.11
    - Default static files expiration increased to 1 year https://github.com/wodby/nginx/pull/30
- Alpine Linux updated to 3.9.3 for Matomo, Adminer, MariaDB, Redis, OpenSMTPD

### 0.7.0

Matomo updated to 3.9.1 and rebuilt against the latest PHP image 

### 0.6.1

Matomo updated to 3.8.1 and rebuilt against the latest PHP image 

### 0.6.0

- Matomo updated to 3.8.0 and rebuilt against the latest PHP image
- We now fix permissions for `config/config.ini.php` so you can customize settings from SSH container 
- GeoIP 2 database now included, see [how enable geolocation](#geolocation)

### 0.5.0

* Matomo updated to 3.7.0 and rebased on the latest PHP image
* MariaDB:    
    * Patch updates: 10.3.11, 10.2.19
    * We now run `mysql_upgrade` automatically on stack upgrades      
    * Import action now allows `*.mysql` files      
* Redis patch updates: 5.0.3, 4.0.12
* Nginx patch updates: 1.15.7, 1.14.2
* Adminer updated to 4.7.0 and rebased on the latest PHP image 

### 0.4.9

* Matomo rebased on the latest PHP image
* Added Redis 5
* Nginx:
    * Patch updates: 1.15.6, 1.14.1
    * Nginx now uses real IP set from Edge
    * Bugfix: `txt` was missing from the default list of static extensions

### 0.4.8

Matomo patch update: 3.6.1

### 0.4.7

* Matomo rebased to the latest stable PHP image
* Adminer: 
    * Bugfix: some `$PHP_` env vars were ignored
    * Default memory limit set to 512M
    * Adminer and Webgrind rebuilt against the latest PHP image

### 0.4.6

* Matomo rebased to the latest stable PHP version
* Added Adminer service 

### 0.4.5

Matomo rebased to the latest stable PHP version 

### 0.4.4

PHP security updates

### 0.4.2

Minor Nginx fixes

### 0.4.1

* Matomo image updated to the latest PHP image
* Minor Nginx fixes

### 0.4.0

* Matomo updated to 3.6.0
* Patch updates for PHP, Nginx and MariaDB

### 0.3.1

* Matomo updated to 3.5.1
* Added Nginx 1.14, 1.15
* MariaBD:
    * Added new version 10.3
    * Version 10.2 updated to 10.2.15
    * Default `innodb_buffer_pool_size` set to `128M` that should significantly decrease memory usage
* PHP error reporting now exludes strict and deprecated errors

### 0.3.0

* Matomo updated to 3.5.0
* Added SSHD container
* Matomo image rebased to latest stable PHP 7.1 image (`wodby/php:7.1-4.4.2`)

### 0.2.1

* Bugfix: cron task failed

### 0.2.0

* PHP updated to 7.1.15 (security updates)
* Redis service added
* Docs: added instructions for redis and email configuration
* Bugfix: insufficient permissions for plugins install

### 0.1.0

* Initial release
