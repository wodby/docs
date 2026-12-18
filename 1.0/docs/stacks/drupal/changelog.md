---
description: Release notes for the Wodby 1 Drupal stack, with the updated services and upgrade instructions to read before you upgrade an application.
---

# Drupal stack changelog

This is the changelog for Drupal stack deployed via Wodby, for docker4drupal changes see [GitHub releases page](https://github.com/wodby/docker4drupal/releases).

!!! caution "MariaDB updates"
- We strongly recommend backing up your database before upgrading your application stack if the new version contains MariaDB updates
- During MariaDB upgrade we run `mysql-check` and
`mysql-upgrade`. This operation may take a few minutes for big databases

## 6.2.19

Applies to the Drupal 7–11 stacks.

- ⬆️ Vanilla Drupal 11.5.1, 10.6.24
- PHP 8.2–8.5:
    - ⬆️ PHP 8.5.14, 8.4.29, 8.3.38, 8.2.37 with [security fixes](https://www.php.net/ChangeLog-8.php#8.5.14), including three critical ones: a MySQL string escaping bypass with the gb18030 character set (CVE-2026-151070), a shell argument escaping bypass under legacy multibyte locales (CVE-2026-128988), and shared JIT memory corruption when a worker stops during JIT compilation (CVE-2026-150691), also in Adminer
    - ⬆️ MongoDB extension 2.5.10, fixing credentials in error messages and logs (CVE-2026-129928), a crash on invalid client options (CVE-2026-135133) and credentials with a NUL character (CVE-2026-143881)
    - ⬆️ SQL Server drivers 5.14.0 on PHP 8.5 and 8.4. Malformed SQL command text is now rejected with an encoding error instead of being converted with replacement characters
    - ⬆️ OAuth extension 2.0.13 with crash and memory error fixes
    - ⬆️ event extension 4.0.2 with crash fixes
    - ⚠️ amqp extension 2.3.0: AMQPConnection and AMQPChannel can no longer be serialized, a TLS client certificate or key without a CA certificate is rejected, and more connection errors are thrown as AMQPConnectionException
    - ⬆️ protobuf extension 5.37.0
    - 🛠️ Walter 1.5.3 with Go security fixes (CVE-2026-97044, CVE-2026-97047, CVE-2026-97050)
    - ⚠️ Vanilla Drupal 7 apps keep their current image with PHP 8.2.35 and do not get this PHP update
- ⬆️ Apache 2.4.72 with security fixes, including memory corruption with HTTP/2 and host name lookups that could let an attacker run code (CVE-2026-137827)
- ⬆️ Nginx 1.31.11, 1.30.9
- 📜 MariaDB also accepts the official image's `MARIADB_` variables, such as `MARIADB_ROOT_PASSWORD`, alongside the `MYSQL_` ones. When both are set, the `MARIADB_` one is used
- ⬆️ Redis 8.4.10, 8.2.13
- ⬆️ Solr 9 on Drupal 11: Java runtime 21.0.13.1, fixing CVE-2026-114938
- ⬆️ Memcached 1.6.46
- ⬆️ Adminer 6.3.2
- 🏔️ Alpine Linux 3.25.1 for PHP, Apache and Memcached, and Alpine security updates for MariaDB, Nginx, OpenSMTPD and Varnish, including OpenSSL security fixes

## 6.2.18

Applies to the Drupal 7–11 stacks.

- PHP 8.2–8.5:
    - ⬆️ PHP 8.5.13, 8.4.28, 8.3.37, 8.2.36 with [security fixes](https://www.php.net/ChangeLog-8.php#8.5.13), including request smuggling into PHP-FPM and use-after-free bugs that can let an attacker run code on the server, also in Adminer
    - 📜 Session upload progress is now off by default. With it on, these PHP releases refuse session setting changes at runtime, which Drupal makes. Drupal's upload progress bar uses the uploadprogress extension and is not affected. Set `PHP_SESSION_UPLOAD_PROGRESS_ENABLED=1` on the PHP service to turn it on again only if your application does not change session settings at runtime
    - ⚠️ Vanilla Drupal 7 apps keep their current image with PHP 8.2.35 and do not get this PHP update

## 6.2.17

Applies to the Drupal 7–11 stacks.

- ⬆️ Vanilla Drupal 11.4.13, 10.6.22
- PHP 8.2–8.5:
    - ⭐️ Added the sysvsem, sysvshm and sysvmsg extensions that ship with PHP. They let PHP processes in one container share locks, memory and message queues
    - ⬆️ MongoDB extension 2.5.7 with security fixes in its bundled client libraries (CVE-2026-120954, CVE-2026-120678, CVE-2026-114655)
    - ⬆️ Event extension 3.2.0, which fixes heap buffer overflows in `EventBuffer::read()`, `copyout()` and `pullup()`
    - ⬆️ OpenTelemetry extension 1.5.0, which fixes a crash in instrumentation hooks
    - ⬆️ Brotli extension 0.21.1
    - ⬆️ ast extension 1.1.4
    - 🐞 Fixed security issues in the PostgreSQL client library used by the `pgsql` and `pdo_pgsql` extensions: libpq 18.7 fixes 52 CVEs, including CVE-2026-6460, CVE-2026-6467, CVE-2026-14661 and CVE-2026-18447
- ⬆️ MariaDB 11.8.10, 11.4.14, 10.11.20
- ⬆️ Nginx 1.31.9, 1.30.7 with fixes for the [nginx2root](https://xint.io/blog/nginx2root-remote-code-execution) remote code execution vulnerabilities (CVE-2026-123007, CVE-2026-123633, CVE-2026-121810, CVE-2026-123634, CVE-2026-113425) and other [security issues](https://nginx.org/en/security_advisories.html)
- ⬆️ Apache 2.4.71 with security fixes (CVE-2026-119618, CVE-2026-106023, CVE-2026-109163), also in Adminer
- 🏔️ Alpine Linux updates for MariaDB, Nginx and Apache, including a zlib security fix (CVE-2026-4738)

## 6.2.16

Applies to the Drupal 7–11 stacks.

- PHP 8.2–8.5:
    - 🐞 On Drupal 10 and 11, other visitors now get a 503 page while Drupal is being installed from the browser. Previously such requests could leave the new site with "No route found" errors, missing theme styles or failing form saves until a cache rebuild. The installer, `update.php` and the command line work as before
    - 📜 PHP-FPM now gives running requests up to 20 seconds to finish when the container stops. Set `PHP_FPM_PROCESS_CONTROL_TIMEOUT` to change the limit, or `0` for the previous behavior
    - 🐞 Fixed the OpenSSH [password authentication bypass](https://alpinelinux.org/posts/2026-11-05-openssh-password-authentication-bypass/). SSH password logins are off by default; update promptly if you set `SSHD_PASSWORD_AUTHENTICATION=yes`
- Adminer:
    - ⬆️ Adminer 6.3.0
    - 📜 Adminer now runs on Alpine Linux with Apache and PHP-FPM instead of the Debian-based official PHP image. Default database settings, designs, plugins and PHP limits work as before
- ⬆️ Redis 8.4.8, 8.2.11, 7.4.12
- 🏔️ [Alpine Linux updates](https://alpinelinux.org/posts/alpine-3.21.10-3.22.8-3.23.8-3.24.4-released/) for Nginx, Apache and Redis

## 6.2.15

Applies to the Drupal 7–11 stacks.

- 🐞 Fixed vanilla Drupal 7 image selection with PHP 8.1 and updated its PHP 8.2 runtime to 8.2.35
- PHP:
    - ⬆️ gRPC extension 1.84.1 for PHP 8.2–8.5
    - 🐞 Security backports for PHP 7.4.33, 8.0.30 and 8.1.34 fix CVE-2026-109618 and CVE-2026-109619
    - 📜 These legacy PHP lines remain EOL. Their minimal backports disable session upload progress and terminate PHP workers immediately on memory allocation failure
    - 📜 Generated Drupal 11 settings now explicitly set `enable_html5_validation` and preserve application overrides. Test custom forms before disabling browser validation
- Nginx:
    - ⬆️ VTS module 0.2.7 with buffer-overflow, reporting and concurrency fixes
    - ⬆️ ngx_brotli with Brotli 1.2.1
- ⬆️ Adminer 6.2.0
- 🐞 Fixed the [Brotli decoder security issue](https://github.com/google/brotli/releases/tag/v1.2.1) (CVE-2026-111497) in PHP 8.2–8.5, Apache and Adminer images
- 🏔️ Alpine Linux updates for Nginx, including the Brotli decoder fix (CVE-2026-111497)

## 6.2.14

Applies to the Drupal 7–11 stacks.

- 🏔️ [Alpine Linux security updates](https://alpinelinux.org/posts/Alpine-3.21.9-3.22.7-3.23.7-3.24.3-released.html) for PHP, Nginx, Apache, MariaDB, PostgreSQL, Redis, Memcached, OpenSMTPD and Varnish

The MariaDB and PostgreSQL updates were added after the initial 6.2.14 release. If you already upgraded to 6.2.14, check the database images and apply the latest stack revision if needed. Contact support if the update is not offered.

## 6.2.13

- ⬆️ Vanilla Drupal 11.4.11, 10.6.20
- PHP:
    - ⬆️ PHP 8.5.12, 8.4.27, 8.3.36, 8.2.35 with fixes for two critical remote code execution vulnerabilities (CVE-2026-109618, CVE-2026-109619)
    - ⬆️ MongoDB extension 2.5.5 with BSON decoding security fixes (CVE-2026-106436, CVE-2026-106432, CVE-2026-112368)
    - ⬆️ PIE 1.5.2
- Nginx:
    - ⬆️ Nginx 1.31.8, 1.30.6
    - 🐞 With `NGINX_DRUPAL_FILE_PROXY_URL` set, missing CSS and JS aggregates now reach Drupal, which builds them on demand, instead of being redirected to the proxy site. This covers `optimized/` aggregates on Drupal 9, 10 and 11 and AdvAgg aggregates on Drupal 7 and 8. Files under `sites/*/files/private/` are no longer served directly
- Varnish:
    - 🐞 Objects matching `VARNISH_SECONDARY_STORAGE_CONDITION` are now stored in the secondary storage set by `VARNISHD_SECONDARY_STORAGE`, and all other objects in the main storage. Previously the condition had no effect and objects alternated between the two storages
    - 📜 The `x-varnish-storage` response header is no longer added
- ⬆️ Adminer 6.1.2
- 🏔️ Alpine Linux updates for Nginx and Varnish, including a zlib security fix (CVE-2026-85091)

## 6.2.12

- ⬆️ Vanilla Drupal 11.4.8, 10.6.18
- 🐞 Fixed vanilla Drupal 7 image selection with PHP 8.2 by pinning the last published versioned image
- PHP:
    - ⬆️ PHP 8.5.11, 8.4.26, 8.3.35, 8.2.34
    - ⬆️ PIE 1.5.1
    - ⬆️ MongoDB extension 2.5.3
    - ⬆️ OpenTelemetry extension 1.4.2
    - ⬆️ Protobuf extension 5.36.2
    - ⬆️ New Relic PHP agent updated with the gRPC fixes introduced in 12.11.0.40
- Adminer:
    - ⬆️ Adminer 6.1.1
    - 🐞 PHP execution-time and upload-size settings now take effect, with 512M defaults for upload and POST sizes. Use `PHP_MEMORY_LIMIT` (default 512M) instead of the ineffective `PHP_CLI_MEMORY_LIMIT`
- ⬆️ Apache 2.4.69
- ⬆️ Redis 8.4.7, 8.2.10
- ⬆️ Solr 9.11.0

## 6.2.11

- ⬆️ Vanilla Drupal 11.4.7, 10.6.17
- PHP:
    - ⬆️ PIE 1.4.10
    - ⬆️ OpenTelemetry 1.4.1
    - ⬆️ Microsoft ODBC Driver and tools 18.7.1.1
    - 📜 Builds now select the latest compatible stable PHP gRPC extension
    - 🐞 Fixed Drupal CSS/JS aggregate directory permissions at startup and after imports
- Adminer:
    - ⬆️ Adminer 6.1.0
    - 🐞 Fixed default database host and database name not being applied in the login form
- Nginx:
    - ⬆️ Nginx 1.31.6, 1.30.5
    - ⚠️ Removed the optional XSLT module

## 6.2.10

Applies to the Drupal 7–11 stacks. For Drupal 6, see [5.7.2](#572-drupal-6).

- ⬆️ Vanilla Drupal 11.4.6, 10.6.16
- PHP:
    - ⬆️ PHP 8.5.10, 8.4.25
    - ⬆️ Extensions: Brotli 0.21.0, gRPC 1.83.1, MongoDB 2.5.2, Protobuf 5.36.1, and SQLSRV/PDO_SQLSRV 5.13.3 for PHP 8.3 and newer; PHP 8.2 keeps SQL Server driver 5.12.0
    - 📜 Interactive shell prompts now use the container runtime hostname
- ⬆️ Nginx 1.31.5
- Adminer:
    - ⬆️ Upgraded to Adminer 6.0.2, including the security fixes introduced in 6.0.0
    - 🐞 Improved errors for unavailable plugins and corrected the multi-plugin example ([#12](https://github.com/wodby/adminer/issues/12))
- MariaDB:
    - ⬆️ MariaDB 11.8.9, 11.4.13, 10.11.19, 10.6.28
    - 📜 Initialization accepts common archives containing one SQL payload, ignores macOS metadata, and reports unsupported files clearly
    - 🐞 Fixed quoting of semicolon-delimited table exclusions in database backups
- ⬆️ Redis 8.4.6, 8.2.9, 7.4.11
- ⬆️ Updated the gotpl template renderer in the MariaDB, Nginx, OpenSMTPD, and Varnish images
- ⬆️ Webgrind and XHProf rebuilt with PHP fixes and extension updates

## 6.2.9

- ⬆️ Vanilla Drupal 10.6.14
- PHP:
    - ⬆️ PHP 8.5.9, 8.4.24, 8.3.33, 8.2.33
    - ⬆️ PECL/extensions updates: event 3.1.6, grpc 1.83.0
- Adminer:
    - ⬆️ Adminer 5.5.1
    - 🐞 Fixed dark-only designs https://github.com/wodby/adminer/issues/11
- 🐞Solr's init action is now idempotent and recoverable, with clearer API errors
- ⬆️ Redis 8.4.5, 8.2.8, 7.4.10

## 6.2.8

- ⬆️ Vanilla Drupal 11.4.4, 10.6.13
- ⬆️ PHP 8.5.8, 8.4.23, 8.3.32, 8.2.32
- ⬆️ Nginx 1.31.3, 1.30.4
- ⬆️ Varnish 8.0.2, 6.0.18
- ⬆️ Memcached 1.6.45
- ⬆️ Adminer 5.4.4

## 6.2.7

- PHP:
    - ⬆️ PHP 8.5.7, 8.4.22
    - ⬆️ PECL/extensions updates: grpc 1.81.0, protobuf 5.35.1, xdebug 3.5.3, php-ext-brotli 0.19.0
    - 📜 Init actions now uses `default.settings.php` for `settings.php` when available
- ⬆️ Redis 8.6.4, 8.4.4, 8.2.7
- ⬆️ Apache 2.4.68
- 📜 Memcached now provides env vars for configuring memory, threads, and max connections
- 🏔️ Alpine Linux updated to 3.24.0 for some of the services

## 6.2.6

- ⬆️ Vanilla Drupal 11.3.11, 10.6.10
- PHP:
    - ⬆️ PECL extensions updates: mongodb 2.3.3
- ⬆️ Nginx 1.31.1, 1.30.2
- ⬆️ MariaDB 11.8.8, 11.4.12, 10.11.18, 10.6.27
- 🐞 Adminer: missing theme styles file https://github.com/wodby/adminer/issues/11
- ⬆️ XHProf, Webgrind rebuilt against the updated PHP image

## 6.2.5

- ⬆️ Vanilla Drupal 11.3.10, 10.6.9
- PHP:
    - ⬆️ PECL extensions updates: mongodb 2.3.1, sqlsrv 5.13.1, protobuf 5.35.0
- Nginx:
    - ⭐️ Added Nginx 1.31, 1.30
    - 🪦 Nginx 1.29, 1.28 has reached end of life
- ⬆️ Memcached 1.6.42

## 6.2.4

- ⬆️ Vanilla Drupal 11.3.9, 10.6.8
- PHP:
    - ⬆️ Updated to 8.5.6, 8.4.21, 8.3.31, 8.2.31
    - ⬆️ PECL extensions updates: ds 2.0.0, grpc 1.80.0
- ⬆️ Nginx 1.29.8
- ⬆️ MariaDB 11.8.7, 11.4.11, 10.11.17, 10.6.26
- ⬆️ Redis 8.6.3, 8.4.3, 8.2.6, 7.4.9
- ⬆️ Nginx 1.29.8
- ⬆️ Apache 2.4.67
- 🏔️ Alpine Linux patch updates

## 6.2.3

- ⬆️ Vanilla Drupal 11.3.5, 10.6.5
- PHP:
    - ⬆️ Updated to 8.5.4, 8.4.19
    - ⬆️ PECL extensions updates:
        - apcu 5.1.28
        - brotli 0.18.3
        - ds 1.6.0
        - protobuf 5.34.1
        - smbclient 1.1.2
        - xdebug 3.5.1
        - yaml 2.3.0
- ⬆️ Nginx 1.29.7, 1.28.3
- ⬆️ Redis 8.6.2
- 🐞 Adminer bugfix: default db host and db name env vars ignored https://github.com/wodby/adminer/issues/10
- ⬆️ Memcached 1.6.41

## 6.2.2

- ⬆️ Vanilla Drupal 11.3.3, 10.6.3
- PHP:
    - ⬆️ Updated to 8.5.3, 8.4.18
    - PECL extensions updates:
        - ⬆️ sqlsrv and pdo_sqlsrv 5.13.0 for PHP 8.3+
        - 📜 sqlsrv and pdo_sqlsrv added to PHP 8.4/8.5
        - ⬆️ mongodb 2.2.1
    - 🪦 PHP 8.1 has reached end of life
- Nginx:
    - ⬆️ Updated to 1.29.5, 1.28.2
    - 📜 `.md` locations removed from the default not found regex https://github.com/wodby/nginx/issues/93
    - 📜 `INSTALL.md`, `README.md`, `FAQ.md`, `LICENSE.md` and `CHANGELOG.md` inside modules directories now return 404
- ⬆️ Varnish digest modules updated to 1.0.3
- ⬆️ Redis 8.4.2, 8.2.5, 7.4.8
- ⬆️ MariaDB 11.8.6, 11.4.10, 10.11.16, 10.6.25
- ⬆️ OpenSMTPD 7.8.0
- ⬆️ Adminer 5.4.2
- ⬆️ XHProf, Webgrind rebased to PHP 8.2
- 🏔️ Alpine Linux patch updates

## 6.2.1

- ⬆️ Vanilla Drupal 11.3.2, 10.6.2
- ⭐️ Added Redis 8.4
- PHP:
    - ⬆️ Updated to 8.5.2, 8.4.17, 8.3.30
    - ⬆️ NewRelic extension updated to latest added to PHP 8.5
    - ⬆️ AMQP extension updated to 2.2.0 and added to PHP 8.5
- Nginx:
    - ⬆️ Updated to 1.28.1
    - 📜 Added `/llms.txt` support
- ⬆️ Solr 9.10.1
- 🏔️ Alpine Linux patch updates

## 6.2.0

- ⬆️ Vanilla Drupal 11.3.1, 10.6.1
- PHP:
    - ⭐️ Added PHP 8.5 _(amqp, grpc, newrelic extensions not yet supported)_
    - ⬆️ Updated to 8.4.16, 8.3.29, 8.2.30, 8.1.34
    - ⬆️ PECL extensions updates:
        - xdebug 3.5.0
        - igbinary 3.2.17RC1
        - imagick 3.8.1
        - ast 1.1.3
        - brotli 0.18.2
        - grpc 1.76.0
        - redis 6.3.0
        - spx 0.4.22
    - 🛠️ Packages tig and tmux removed (only in `-dev` variants)
- Nginx:
    - ⬆️ Updated to 1.29.4
    - ⬆️ Modules updates:
        - uploadprogress 0.9.4
        - vts 0.2.4
        - brotli to latest version
    - 📜 Introduced `NGINX_DRUPAL_REMOVE_INDEXPHP` to rewrite `/index.php/` from requests https://github.com/wodby/nginx/issues/90
- MariaDB:
    - ⭐️ Added MariaDB 11.8
    - ⬆️ Updated to 11.4.9, 10.11.15, 10.6.24
    - 🪦 MariaDB 10.5 has reached EOL
- Varnish:
    - 📜 Varnishd now runs as `varnish` user without jail
    - 📜 Varnish user uid/gid changed to `1000`
    - 🐞 Bugfix: missing xz library
- Redis:
    - ⭐️ Added Redis 8.4
    - ️⬆️ Updated to 7.4.7
    - ️📜️ Added config env var `REDIS_IO_THREADS`
- ⬆️ Apache HTTPD 2.4.66
- ⬆️ Webgrind 1.9.4
- ⬆️ Memcached 1.6.40
- ⬆️ Solr 9.10.0
- 🏔️ Alpine Linux updated to 3.23 for most of the images

## 6.1.10

- ⬆️ Vanilla Drupal 11.2.5, 10.5.4
- PHP:
    - ⬆️ Updated to 8.4.14, 8.3.27
    - ⬆️ PECL extensions updates:
        - apcu 5.1.27
        - memcached 3.4.0
        - mongodb 2.1.4
        - oauth 2.0.10
        - opentelemetry 1.2.1
        - xdebug 3.4.7
        - yaml 2.2.5
- Nginx:
    - ⬆️ Updated to 1.29.2
    - 📜 Nginx default port can now be changed via `NGINX_SERVER_PORT` https://github.com/wodby/nginx/issues/101
    - 🐞 Bugfix: duplicated default headers for Drupal presets https://github.com/wodby/nginx/pull/103 by @rwunderer
- Adminer:
    - 🛠️ Adminer now runs on apache server instead of php dev server https://github.com/wodby/adminer/issues/9
    - ⬆️ Updated to 5.4.1
- ⬆️ Redis 7.4.6
- 🏔️ Alpine Linux patch updates

## 6.1.9

- ⬆️ Vanilla Drupal 11.2.4, 10.5.3
- ⬆️ PHP 8.4.12, 8.3.25
- ⬆️ Adminer 5.4.0
- ⬆️ Valkey 8.0.5
- ⬆️ Varnish 6.0.16

## 6.1.8

- ⬆️ Vanilla Drupal 11.2.3, 10.5.2
- PHP:
    - ⬆️ Updated to 8.4.11, 8.3.24
    - 🗑️ Removed MS SQL PDO driver extension from PHP 8.4 (not supported)
- Solr:
    - ⬆️ Updated to 9.9.0
    - 📜 Introduced `$SOLR_STANDALONE` to run Solr in standalone mode
- ⬆️ Nginx 1.29.1
- ⬆️ MariaDB 11.4.8, 10.11.14, 10.6.23
- ⬆️ Apache 2.4.65
- ⬆️ Memcached 1.6.39
- ⬆️ Varnish 6.0.15
- 🏔️ Alpine updates

## 6.1.7

- ⬆️ Drupal CMS 1.2.3
- PHP:
    - ⬆️ Updated to 8.4.10, 8.3.23, 8.2.29, 8.1.33
    - ⬆️ PECL extensions updates:
        - mongodb 2.1.1
        - opentelemetry 1.2.0
        - uuid 1.3.0
        - xdebug 3.4.5
- ⬆️ Redis 7.4.5
- ⬆️ Apache 2.4.64
- 🏔️ Alpine security updates

## 6.1.6

- ⬆️ PHP 8.4.10, 8.3.23, 8.2.29, 8.1.33 (CVE fixes)

## 6.1.5

- ⬆️ Vanilla Drupal 11.2.2, 10.5.1
- PHP:
    - ⬆️ Updated to 8.4.8, 8.3.22
    - ⬆️ xdebug 3.4.4
- Nginx:
    - ⭐️ Added Nginx 1.29
    - 🪦 Nginx 1.27 has reached End Of Life
- 🏔️ Alpine Linux updated to 3.22.0

## 6.1.4

- ⬆️ Vanilla Drupal 11.1.7, 10.4.7
- PHP:
    - ⬆️ Updated to 8.4.7, 8.3.21
    - ⬆️ PECL extensions updates:
        - mongodb 2.0.0
        - opentelemetry 1.1.3
        - redis 6.2.0
        - xdebug 3.4.3
        - imagick 3.8.0
- ⬆️ MariaDB 11.4.7, 10.11.13, 10.6.22, 10.5.29
- ⬆️ Varnish 6.0.14
- ⬆️ Adminer 5.3.0

## 6.1.3

- PHP:
    - ⬆️ Updated to 8.4.6, 8.3.20
    - ⭐️ Added protobuf extension https://github.com/wodby/php/issues/209
- Nginx:
    - ⭐️ Added Nginx 1.28
    - ⬆️ Updated to 1.27.5
    - 🪦 Version 1.26 has reached end of life
    - 🏔️ Updated Alpine Linux to 3.21
    - 📦 Dropped modsecurity extension
- Adminer:
    - ⬆️ Updated to 5.2.1
    - 🐞 Bugfix: outdated scripts used for v5 version https://github.com/wodby/adminer/issues/8
- OpenSMTPD:
    - ⬆️ Updated to 7.6.0
    - 🏔️ Updated Alpine Linux to 3.21
- ⬆️ Redis 5.0.1

## 6.1.2

- ⬆️ Vanilla Drupal 11.1.6, 10.4.6
- PHP:
    - ⬆️ Updated to 8.4.5, 8.3.19, 8.2.28, 8.1.32
    - ⬆️ PECL extensions updates:
        - xdebug 3.4.2
        - mongodb 1.21.0
        - memcached 3.3.0
- ⭐️ Adminer updated to v5
- ⬆️ Solr 9.8.1
- ⬆️ Memcached 1.6.38

## 6.1.1

- ⬆️ Vanilla Drupal updated to 11.1.3, 10.4.3
- PHP:
    - ⬆️ Updated to 8.4.4, 8.3.17
    - ⭐️ FTP extension added to PHP 8.2+
- Solr:
    - ⭐️ Added Solr 9
    - 🪦 Solr 8 has reach end of life
- ⬆️ Nginx 1.27.4, 1.26.3
- 📜 Redis from now on will use hybrid data persistency method (AOF and RDB) when `$REDIS_SAVE_TO_DISK` set
- MariaDB 
    - ⬆️ Updated to 11.4.5, 10.11.11, 10.6.21, 10.5.28
    - ⭐️ Added MariaDB 11.4
- ⬆️ Memcached 1.6.37
- ⬆️ Adminer 4.17.1
- 🏔️ Patch updates for Alpine Linux

## 6.1.0

- ⬆️ Vanilla Drupal updated to 11.1.1, 10.4.1
- PHP:
    - ⬆️ Updated to 8.4.3, 8.3.16
    - ⭐️ NewRelic extension added to PHP 8.4
    - 🪦 ssmtp dropped https://github.com/wodby/docker4drupal/issues/577
    - ⬆️ xdebug 3.4.1
    - ⬆️ opentelemetry 1.1.2
    - 📜 `secure_path` set to preserve `$PATH` for sudoers
- XHProf:
    - 📜 Default `PHP_XHPROF_OUTPUT_DIR` changed to `/mnt/files/xhprof` https://github.com/wodby/xhprof/issues/5
    - 🐞 Bugfix: xhprof extension disabled https://github.com/wodby/xhprof/issues/5
    - 🐞 Bugfix: incorrect permissions for font directory https://github.com/wodby/xhprof/pull/7 by @i3bepb
    - 🐞 Bugfix: missing cache font information https://github.com/wodby/xhprof/pull/6 by @i3bepb
- ⬆️ Apache 2.4.63
- 📜 MariaDB: `mysqld` and `mysql_` binaries use in scripts to mariadb analogs

## 6.0.21

- PHP:
    - ⬆️ Updated to 8.4.2, 8.3.15, 8.2.27
    - 🐞 Bugfix: `$PATH` not preserved in crond environment

## 6.0.20

- 🚨 This update includes updated mariadb client (11.4) in the PHP image that has enabled server's SSL cert by default, and although we explicitly disable it, drush doesn't pick up this setting that results in the error
  `TLS/SSL error: SSL is required, but the server does not support it` this can be fixed by passing the extra flag
  `--extra=--skip-ssl` to drush, see https://github.com/wodby/drupal-php/issues/104 for more details
- ⬆️ Vanilla Drupal updated to 11.1.0, 10.4.0, 7.103
- PHP:
    - ⭐️ Added PHP 8.4 (no newrelic support)
    - ⬆️ Updated to 8.3.14, 8.2.26, 8.1.31
    - 📜 Global drush version for Drupal 7 installed via `DRUPAL7_INSTALL_GLOBAL_DRUSH` updated to 8.x
    - 📜 Added env var to configure `session.cookie_samesite` https://github.com/wodby/php/issues/208
    - 📜 MariaDB client now explicitly sets `disable-ssl-verify-server-cert` by default, can be changed with
      `$MARIADB_CLIENT_SSL_VERIFY_SERVER_CERT`
    - ⬆️ PECL extensions updates:
        - grpc 1.68.0
        - sqlsrv 5.12.0
        - rdkafka 6.0.5
        - brotli 0.15.2
        - spx 0.4.17
        - oauth 2.0.9
        - imap 1.0.2 (for PHP 8.4+ installed from PECL since it was removed from core)
        - pcov 1.0.12
        - xdebug 3.4.0
- ⬆️ Nginx 1.27.3
- ⬆️ Memcached 1.6.33

## 6.0.19

- ⬆️ Vanilla Drupal updated to 11.0.7, 10.3.8
- 🪦 Drupal console launcher dropped
- ⭐️For Drupal 7 you can now set env var
  `DRUPAL7_INSTALL_GLOBAL_DRUSH` to install drush globally on container's start up (for non-composer based projects)
- PHP:
    - ⬆️ Updated to 8.3.13, 8.2.25
    - 📜 Added `$PHP_ZEND_` env vars for `zend.*` runtime configuration https://github.com/wodby/php/issues/205
    - ⬆️ PECL extensions updates:
        - apcu 5.1.24
        - amqp 2.1.2
        - ast 1.1.2
        - igbinary 3.2.16
        - mongodb 1.20.0
        - opentelemetry 1.1.0
        - redis 6.1.0
        - yaml 2.2.4
        - uuid 1.2.1
        - xhprof 2.3.10
        - event 3.1.4
- ⬆️ MariaDB 11.4.4, 10.11.10, 10.6.20, 10.5.27
- ⬆️ Memcached 1.6.32

## 6.0.18

- PHP:
    - ⬆️ Updated to 8.3.12, 8.2.24, 8.1.30
    - 🐞 Bugfix: gd extension used bundled in libgd instead of shared
- ⬆️ Nginx 1.27.2

## 6.0.17

- ⬆️ Vanilla Drupal 11.0.4, 10.3.5
- ⬆️ PHP 8.3.11, 8.2.23
- MariaDB:
    - 🪦 10.4 has reached EOL
    - 🏔️ Alpine Linux updated to 3.20
- ⬆️ Webgrind, adminer and xhprof viewer rebased to PHP 8.1
- ⬆️ Memcached 1.6.31
- 🏔️ Alpine Linux security updates (3.20.3)

## 6.0.16

- ⭐️ Vanilla Drupal 11
- ⬆️ Vanilla Drupal 10.3.2
- PHP
    - ⬆️ Updated to 8.3.10, 8.2.22
    - 📜 Default `apc.shm_size` increased to `256M`
    - 📜 Deprecated `assert.active` removed from PHP 8.3
- Nginx:
    - ⬆️ Updated to 1.27.1, 1.26.2
    - 📜 Modsecurity config now applied for all Drupal versions
- ⬆️ MariaDB 10.11.9, 10.6.19, 10.5.26
- ⬆️ Redis 7.4.0
- ⬆️ Apache HTTPD 2.4.62
- ⬆️ XHProf viewer 2.3.10

## 6.0.15

- ⬆️ Vanilla Drupal 10.3.1
- ⬆️ PHP 8.3.8, 8.2.20, 8.1.29
- Nginx:
    - ⭐️ Added 1.27
    - ⬆️ Updated to 1.26.1
    - 🪦 1.25 has reached end of life
    - ⬆️ Upload progress module updated to 0.9.3
- ⬆️ OpenSMTPD 7
- ⬆️ Apache HTTPd 2.4.61
- ⬆️ Memcached 1.6.29
- ⬆️ Redis 7.2.5

## 6.0.14

🐞 Bugfix: broken sendmail path env var for PHP 8.1

## 6.0.13

🐞 Bugfix: zookeeper data was not persistent

## 6.0.12

- ⬆️ Vanilla Drupal 10.2.6
- PHP:
    - ⬆️ Updated to 8.3.7, 8.2.19
    - ⭐️ Added new profiler extension [SPX](https://github.com/NoiseByNorthwest/php-spx) (disabled by default) https://github.com/wodby/php/issues/189
    - ⭐️ Added PHP 8.3 to Drupal 7, 8, 9 stacks https://github.com/wodby/php/issues/194
    - 📦 SQLite updated to 3.45 https://github.com/wodby/php/issues/194
    - ⬆️ PECL extensions updates:
        - Xdebug 3.3.2
        - Redis 6.0.2
    - 📧 Default `PHP_SENDMAIL_PATH`  set to use `msmtp` with new extra flag `-i` (with dos2unix workaround for PHP 8.1)
    - 📜 Added env vars to configure `disabled_classes` and `disable_functions` https://github.com/wodby/php/issues/195
    - ⚠️ 📜 Removed `PHP_XDEBUG` and `PHP_XHPROF` env vars https://github.com/wodby/php/issues/176
    - 📜 `PHP_EXTENSIONS_DISABLE` set to `xdebug,xhprof,spx` by default
    - 📜 Default `xdebug.client_host` set to `host.docker.internal` by @imyaro https://github.com/wodby/php/pull/193
    - 🐞 Bugfix: env vars with "=" truncated in SSH session by @andrew-drupal https://github.com/wodby/php/pull/191
- Nginx:
    - ⭐️ Added 1.26
    - ⬆️ Updated to 1.25.5
    - 🪦️ Nginx <= 1.24 has reached EOL
    - 📜 Modsecurity config now included for Drupal 10+ https://github.com/wodby/nginx/pull/91
- ⬆️ MariaDB 11.2.4, 11.1.5, 11.0.6, 10.11.8, 10.6.18, 10.5.25, 10.4.34
- ⬆️ Varnish 6.0.13
- ⬆️ Apache HTTPd 2.4.59
- ⬆️ Memcached 1.6.27
- ⬆️ Node.js 20.13.1, 18.20.2

## 6.0.11

- ⬆️ Vanilla Drupal 10.2.4, 7.100
- PHP:
    - ⬆️ Updated to 8.3.3, 8.2.16
    - ⭐️ Added imagick extension for PHP 8.3
    - 📧 Mail delivery method changed to `msmtp` for all versions
    - 🪦 Global drush and drush launcher removed https://github.com/wodby/drupal-php/issues/98
    - 🪦 ftp module no longer enabled for PHP 8.3, 8.2
    - 📜 Added `PHP_GRPC_` env vars for grpc extension configuration https://github.com/wodby/drupal-php/issues/102
    - 📜 Changed GRPC ext defaults: enabled fork support, poll strategy set to `epoll1`, verbosity set to `error`
- MariaDB:
    - ⬆️ Updated to 10.11.7, 10.6.17, 10.5.24, 10.4.33
    - 📜 Transaction isolation set to `READ-COMMITTED`
- ⬆️ Nginx 1.25.4
- ⬆️ Redis 7.2.4
- ⬆️ Memcached 1.6.24

## 6.0.10

- ⬆️ Vanilla Drupal 10.2.1, 7.99
- PHP:
    - ⭐️ Added PHP 8.3 (no imagick)
    - ⭐️ Added opentelemetry extension
    - ⭐️ GRPC extension returned
    - ⬆️ Updated to 8.3.1, 8.2.14, 8.1.27
    - ⬆️ Updated extensions:
        - xdebug 3.3.1
        - ds 1.5.0
        - apcu 1.5.23
        - mongodb 1.17.1
        - brotli 0.14.2
        - amqp 2.1.1 (from 1.x)
        - ast 1.1.1
        - igbinary 3.2.15
        - smbclient 1.1.1
    - 🛠 PHP extensions libraries now stripped out of debug symbols
    - 🪦 PHP 8.0 has reach end of life
- 🏔 Alpine Linux updated to 3.19 for most of the images

## 6.0.9

- Vanilla Drupal:
    - ⬆️ Updated to 10.1.6
    - 🪦 Version 9 has reached end of life
- Redis:
    - ⬆️ Updated to 7.2.3, 6.2.14
    - 🪦 Version 5 has reached end of life
- MariaDB:
    - ⬆️ Updated to 10.11.6, 10.6.16, 10.5.23, 10.4.32
    - 🪦 Version 10.9 has reached end of life
    - 🐞 Bugfix: `MYSQL_TRANSACTION_ISOLATION` had no effect in 10.x
- ⬆️ Nginx 1.25.3
- ⬆️ PHP 8.2.12, 8.1.25
- ⬆️ Varnish 6.0.12
- ⬆️ Apache HTTPd 2.4.58
- ⬆️ Webgrind 1.9.3
- ⬆️ Memcached 1.6.22
- 📜 OpenSMTPD now has `$RELAY_PROTO` to change relay protocol https://github.com/wodby/opensmtpd/pull/2
- 🏔 Alpine Linux 3.18.4

## 6.0.8

- ⬆️ Vanilla Drupal 10.1.4, 9.5.11
- PHP:
    - 📧 PHP 8.2+ now uses `sendmail` again instead of `ssmtp` for email sending (with
      `PHP_MAIL_MIXED_LF_AND_CRLF=On` https://github.com/php/php-src/issues/8086)
    - ⬆️ Updated to 8.2.11, 8.1.24
    - ⬆️ Extensions sqlsrv, pdo_sqlsrv updated to 5.11.1
    - 📜 Default xdebug log level set to `3` (warnings) https://github.com/wodby/php/pull/184
- ⬆️ Redis 7.2.1
- 🪦 Varnish 4 has reach end of life
- 🏔 Alpine Linux 3.18.4

## 6.0.7

- ⬆️ Vanilla Drupal 10.1.2, 9.5.10
- PHP:
    - ⬆️ Updated to 8.2.8, 8.1.22, 8.0.30
    - ⬆️ Xdebug 3.2.2
    - ⭐️ Added AVIF support for gd https://github.com/wodby/php/issues/183
    - ⬆️ Updated gd library https://github.com/wodby/php/pull/182
    - ⬆️ ODBC library and ms tools updated to 18.3.1.1
    - ⭐️ ODBC library and ms tools now compatible with arm64 variant
- Nginx:
    - ⬆️ Updated to 1.25.2
    - 📜 `.md` and `web.config` files now hidden https://github.com/wodby/nginx/pull/86
    - 📜 composer and node files now hidden regardless of depth https://github.com/wodby/nginx/pull/86
    - 🐞 `NGINX_HEADERS_CONTENT_SECURITY_POLICY` default value override didn't apply to Drupal 10 preset
- ⬆️ MariaDB 11.0.3, 10.11.5, 10.10.6, 10.9.8, 10.6.15, 10.5.22, 10.4.31
- ⬆️ Redis 7.0.12, 6.2.13
- 🏔 Alpine Linux updated to 3.18.3, 3.16.7

## 6.0.6

- ⬆️ Vanilla Drupal 7.98
- PHP:
    - ⬆️ Updated to 8.2.7, 8.1.20, 8.0.29
    - ⭐️ NewRelic extension and agent added to arm64 variants
- Nginx:
    - ⬆️ Updated to 1.25.1
    - 📜 Added support for Drupal 10.1 css/js aggregation https://github.com/wodby/nginx/pull/84
    - 📜 Updated paths for advagg v5 https://github.com/wodby/nginx/issues/82
- MariaDB
    - ⭐️ Added new version 10.11
    - 🪦 Versions 10.3, 10.7, 10.8 have reached end of life and will no longer receive updates
    - ⬆️ Updated to 10.9.7, 10.6.14, 10.5.21, 10.4.30
- ⬆️ Memcached 1.6.21

## 6.0.5

- ⬆️ Vanilla Drupal 10.0.9, 9.5.9
- ⬆️ PHP 8.2.6, 8.1.19
- ⭐️ Nginx 1.25, 1.24 added
- ⬆️ MariaDB 10.9.6, 10.8.8, 10.6.13, 10.5.20, 10.4.29, 10.3.39
- ⬆️ Memcached 1.6.20
- 🏔 Alpine Linux upgraded to 3.18 for some of the images

## 6.0.4

- ⬆️ Vanilla Drupal 10.0.8, 9.5.8, 7.97
- ⬆️ PHP 8.2.5, 8.1.18
- ⬆️ Apache HTTPD 2.4.57
- ⬆️ Redis 7.0.11, 6.2.12
- 🐞 Solr bugfix: default collection creation in init action failed in Solr cloud mode during https://github.com/wodby/solr/issues/20
- 🏔 Alpine Linux upgraded to 3.17.3, 3.16.5

## 6.0.3

- ⬆️ Vanilla Drupal 10.0.7, 9.5.7, 7.95
- PHP:
    - ⬆️ Updated to 8.2.4, 8.1.17
    - ⬆️ Updated PECL extensions ast 1.1.0, igbinary 3.2.14, mongodb 1.15.1, sqlsrv 5.11.0, xhprof 2.3.9, yaml 2.2.3
    - ⬆️ ODBC libraries updated to 18.2.1.1
    - 🛠 MS tools binaries now linked to `/usr/bin`
- Redis:
    - ⬆️ Updated to 7.0.10
    - 🐞 Bugfix: redis saved to disk even when `REDIS_SAVE_TO_DISK` was not set
- ⬆️ Apache HTTPD 2.4.56
- ⬆️ Nginx 1.23.4
- ⬆️ Memcached 1.6.19
- 🏔 Alpine Linux upgraded to 3.17.3, 3.16.5

## 6.0.2

🐞 Incorrect architecture in Alpine Linux https://github.com/alpinelinux/docker-alpine/issues/303#issuecomment-1448126235

## 6.0.1

- PHP:
    - ⬆️ Updated 8.2.3, 8.1.16, 8.0.28
    - 📜 Introduced
      `$PHP_MAIL_MIXED_LF_AND_CRLF` to return line separator non LF for mail sending https://github.com/php/php-src/issues/8086
- 🏔 Alpine updated to 3.17.2

## 6.0.0

- ⚠️ This version of stack requires server infrastructure 6.0.0+
- ⬆️ Vanilla Drupal 10.0.3, 9.5.3
- ⬆️ Drush launcher 0.10.2
- PHP:
    - ⬆️ Updated to 8.2.2, 8.1.15
    - 📜 Introduced `PHP_XDEBUG_USE_COMPRESSION` to control `xdebug.use_compression`
- Webgrind:
    - 🐞 Call graph generation fails https://github.com/wodby/webgrind/issues/4
    - ⭐️ Added support for code explorer in Webgrind https://github.com/wodby/webgrind/issues/5
- ⬆️ MariaDB 10.9.5, 10.8.7, 10.7.8, 10.6.12, 10.5.19, 10.4.28, 10.3.38
- ⬆️ Apache 2.4.55
- ⬆️ Redis 7.0.8, 6.2.10
- 🏔 Alpine updated to 3.17 for MariaDB (10.5-10.9), OpenSMTPD and Nginx

## 5.7.2 (Drupal 6)

- ⬆️ Nginx 1.31.5
- ⬆️ Updated the gotpl template renderer in the Nginx image
- ⬆️ Refreshed the Apache 2.4 service image
- ⬆️ Adminer 6.0.2, including the security fixes introduced in 6.0.0
- 🐞 Adminer reports unavailable plugins more clearly

## 5.7.1

- ⬆️ Vanilla Drupal 10.0.1, 9.5.1
- ⬇️ Global drush downgraded to v8 (for Drupal 7 compatibility)
- ⭐ PHP 8.2 variant added to Drupal 9 and Drupal 8/9 stacks (for Drupal 10 upgrades)
- PHP:
    - ⬆️ Updated to 8.2.1, 8.1.14, 8.0.27
    - ⬆️ ODBC driver and mstools updated 18.1.2.1
    - 🐞 Bugfix: opcache preload configuration didn't apply
    - 🐞 Bugfix: locale-related methods not working in PHP 8.2, 8.1 https://github.com/wodby/php/issues/177
    - 🐞 Bugfix: deprecated syntax in `wodby.settings.php` https://github.com/wodby/drupal-php/issues/95
    - ⭐️Added support for athenapdf module in `wodby.settings.php`
- ⬆️ Memcached 1.6.18
- 🏔 Alpine updated to 3.17.1 and 3.16.3

## 5.7.0

- 🚨️️ Zookeeper's snapshots are now persistent. If you're using Solr Cloud this means that with this upgrade zookeeper will reboot and lose all its data (collections will be lost). After this stack upgrade you should add any env var to Solr service to force its reboot to reinitialize connection to zookeeper. After this stack upgrade, zookeeper will no longer lose data after container/server reboots
- Vanilla Drupal:
    - ⭐️ Added Vanilla Drupal 10
    - ⬆️ Updated to 9.5.0, 7.94
- PHP:
    - ⭐️ Added PHP 8.2
    - 🪦 PHP 7 has reached EOL and will no longer receive updates
    - ⬆️ PECL extensions updates: apcu 5.1.22, event 3.0.8, igbinary 3.2.12, mongodb 1.15.0, rdkafka 6.0.3, xdebug 3.2.0, xhprof 2.3.8
    - ⬆️ Global drush updated to v10
    - 🪦 Drush patchfile extension no longer installed
- Nginx:
    - ⬆️ Updated to 1.23.3
    - 🐞 Bugfix: `web.config` endpoint was accessible
- ⬆️ Redis 7.0.7, 6.2.8
- ⬆️ XHProf 2.3.9

## 5.6.11

- PHP:
    - ⬆️ Updated to 8.1.13, 8.0.26
    - ⬆️ PECL extension xdebug updated to 3.1.6
    - ⚙️ `HTTP_PROXY` support for direct git integration
    - 📜️ Passwordless redis support in `wodby.settings.php` https://github.com/wodby/drupal-php/pull/93
- ⭐ Added PHP 8.1 for Drupal 7 stack

## 5.6.10

- ⬆️ PHP 7.4.33
- MariaDB:
    - ⭐️ Added new MariaDB 10.9
    - ⬆️ Updated to 10.8.6, 10.7.7, 10.6.11, 10.5.18, 10.4.27, 10.3.37
- ⬆️ Varnish 6.0.11
- 🔁 Adminer, webgrind, xhprof rebuilt against updated PHP image
- 🏔 Base OS Alpine Linux updated to 3.16.3 for some of the images

## 5.6.9

- ⬆️ Vanilla Drupal 9.4.8
- PHP:
    - ⬆️ Updated to 8.1.12, 8.0.25
    - 🪦 Blackfire extension dropped
- ⬆️ Nginx 1.23.2, 1.22.1
- 🔁 Adminer, webgrind, xhprof rebuilt against updated PHP image

## 5.6.8

- ⬆️ Vanilla Drupal 9.4.7
- ⬆️ PHP 8.1.10, 8.0.23, 7.4.32
- ⬆️ Redis 7.0.5
- 🔁 Adminer, webgrind, xhprof rebuilt against updated PHP image

## 5.6.7

- ⬆️ Vanilla Drupal 9.4.6, 7.92
- ⬆️ XHProf 2.3.7
- ⬆️ MariaDB 10.7.6, 10.6.10
- 🐞️ Bugfix: invalid db variables set in Drupal 8's `wodby.settings.php`
- 🐞️ Bugfix: email sending with opensmtpd does not work in EOL PHP images

## 5.6.6

- ⬆️ PHP 8.1.10, 8.0.23
- ⬆️ Memcached 1.6.17
- ⬆️ XHProf 2.3.6
- 🔁 Adminer, webgrind rebuilt against updated PHP image

## 5.6.5

- ⬆️ MariaDB 10.7.5, 10.6.9, 10.5.17, 10.4.26, 10.3.36
- 🐞 Missing 7zip package in PHP image that is required in actions
- 🏔 Alpine Linux updated to 3.16.2 for some of the images

## 5.6.4

- ⬆️ Vanilla Drupal 9.4.5, 7.91
- ⬆️ PHP 8.1.9, 8.0.22
- Nginx:
    - ⬆️ Updated to 1.23.1
    - 📜 Added support for dynamic endpoints `robots.txt`, `humans.txt`, `ads.txt`
- ⬆️ Redis 7.0.4
- ⬆️ Memcached 1.6.16
- 🔃 Adminer and xhprof images rebuilt against updated base PHP image
- 🏔 Alpine Linux updated to 3.16.1, 3.16.2

## 5.6.3

- ⬆️ Vanilla Drupal 9.4.2
- PHP:
    - ⬆️ Updated to 8.1.8, 8.0.21
    - 🐞 Blackfire extensions and CLI didn't work on arm64 https://github.com/wodby/php/issues/167
    - ⬆️ Updated xdebug extension to 3.1.5
- ⭐️ Added Nginx 1.23, 1.22
- ⬆️ Solr 8.11.2
- ⬆️ Postgres 14.4
- ⬆️ Redis 7.0.2
- 🔃 Adminer and xhprof images rebuilt against updated base PHP image
- 🏔 Alpine Linux updated to 3.16.0 for some of the images

## 5.6.2

- ⬆️ Vanilla Drupal 9.3.16, 7.90
- 🔒 Solr Cloud password now will be [set automatically](../solr-drupal/index.md#solr-cloud-with-zookeeper-recommended) for the Search API server named
  `solr` (via `wodby.settings.php`)
- PHP:
    - ⬆️ Updated to 8.1.7, 8.0.20, 7.4.30
    - ⭐️ Added [smbclient](https://pecl.php.net/package/smbclient) extension
    - ⬆️ Updated sqlsrv extension to 5.10.1
- Nginx:
    - 📜 Introduced `$NGINX_DRUPAL_FILES_STATIC_EXT_REGEX` to override files extensions (
      `txt` by default) allowed in files directory
    - 📜 Added `.yaml` to the default value of `$NGINX_DRUPAL_NOT_FOUND_REGEX` (additionally added `.yml` for Drupal7)
- MariaDB:
    - ⭐️ Added MariaDB 10.8
    - ⬆️ Updated to 10.7.4, 10.6.8, 10.5.16, 10.4.25, 10.3.35
    - 🪦 MariaDB 10.2 has reached EOL
- ⭐ Redis 7
- ⬆️ Apache 2.4.54
- ⬆️ Webgrind 1.9.2
- 🔃 Adminer and xhprof images rebuilt against updated base PHP image
- 🏔 Alpine Linux updated to 3.16.0 for some of the images

## 5.6.1

- 🚨 Solr in Solr Cloud mode now generates a random password, you should update it. [Read more](../solr/index.md#authentication)
- ⬆️ Vanilla Drupal 9.3.13
- PHP:
    - ⬆️ Updated to 8.1.6, 8.0.19
    - ⭐ NewRelic agent now works on ARM64
    - ⬆️ Extensions updates: xdebug 3.1.4, mongo 1.13.0, memcached 3.2.0
- ⬆️ Redis 6.2.7
- 📜 MariaDB config: removed deprecated `innodb_log_files_in_group` and `innodb_buffer_pool_instances` from 10.5+
- 🔒 Solr running in Solr Cloud mode now forbids unauthorized access to all pages in admin UI
- 🔃 Webgrind, adminer and xhprof images rebuilt against updated base PHP image

## 5.6.0

- ℹ️ This update requires server infrastructure at least 5.9.0
- ⬆️ Vanilla Drupal 9.3.11
- ⬆️ PHP 8.1.5, 8.0.18, 7.4.29
- ⬆️ OpenSMTPD 6.8.0
- 🪦 Solr 7.5, 7.6 will no longer get updates (update to 7.7)
- 🏔 Alpine Linux updated to 3.15

## 5.5.0

- ⬆️ Vanilla Drupal 9.3.9
- Drupal 8 stack now deploys Drupal 9 for Vanilla option instead of Drupal 8 that has reached EOL
- PHP
    - 📦 Added sSMTP package and `$SSMTP_` env vars for configuration
    - 🛠 Removed preload of libiconv https://github.com/docker-library/php/pull/1264
    - 🐞 Bugfix: mail delivery fails due to non-compliant RFC 2822 error
    - 🐞 Bugfix: mail delivery fails invalid sender address
- ⭐️ Added Zookeeper service, you can now upload Search API Solr config sets via admin UI, see [instructions](../solr-drupal/index.md#solr-cloud-with-zookeeper-recommended)
- ⭐️ Added Solr Cloud support for Solr
- ⬆️ OpenSMTPD 1.11.0
- ⬆️ Memcached 1.6.15
- 🏔 Security updates for base OS Alpine Linux

## 5.4.45

- ⭐️ PHP 8.0, 8.1 added to Drupal 8 stack (so you wouldn't need to migrate your Drupal 9 app from D8)
- ⬆️ Vanilla Drupal 9.3.8, 7.89
- PHP
  - ⬆️ Updated to 8.1.4, 8.0.17
  - ⭐️ NewRelic extension added to PHP 8.1
- ⬆️ Apache HTTPd 2.4.53
- 🏔 Patch updates for base OS Alpine Linux
- 🐞 Bugfix: import action failed for archives with unicode filenames

## 5.4.44

- ⬆️ Vanilla Drupal 9.3.6, 7.88
- PHP:
    - ⬆️ Updated to 8.1.3, 8.0.16, 7.4.28
    - ⬆️ Drush launcher updated to 0.10.1
    - ⬆️ PECL extensions updates:
        - amqp 1.11.0
        - ast 1.0.1
        - igbinary 3.2.7
        - imagick 3.7.0
        - mongodb 1.12.0
        - pdo_sqlsrv 5.10.0
        - rdkafka 6.0.1
        - redis 5.3.7
        - xdebug 3.1.3
- Nginx:
    - 📜 Not found regex default value now includes `*.txt`, `package.json`, `package-lock.json`,
      `yarn.lock` https://github.com/wodby/nginx/pull/72
    - 📜 Default header `Content-Security-Policy` now set to `frame-ancestors 'self'` by default
    - 🐞 Bugfix: duplicated headers
- MariaDB:
    - ⭐️ Added new MariaDB 10.7
    - ⏎ Returned MariaDB 10.2 (dropped by mistake)
    - ⬆️ Updated to 10.6.7, 10.5.15, 10.4.24, 10.3.34, 10.2.43
    - 🚨 Reworked `my.cnf` configuration https://github.com/wodby/mariadb/issues/45:
        - `lower_case_table_names`, `join_buffer_size`, `innodb_open_files` no longer set by default unless specified
        - `query_cache_size` default value changed to `1M`
        - `query_cache_type` now `OFF` by default
        - `flush_log_at_trx_commit` default value changed to `1`
        - Added new env vars `$MYSQL_JOIN_BUFFER_SPACE_LIMIT`, `$MYSQL_OPTIMIZER_SWITCH` (no default values)
        - ⚠️ Name of `$MYSQL_LOWER_CASE_TABLE_NAME` changed to `$MYSQL_LOWER_CASE_TABLE_NAMES`
- ⬆️ Webgrind and XHProf rebased to the latest PHP 7.4
- ⬆️ Memcached 1.6.14

## 5.4.43

- ⬆️ Vanilla Drupal 9.3.3, 7.87
- PHP:
    - ⬆️ Updated to 8.1.2, 8.0.5
    - ⬆️ PECL extensions updates: ds 1.4.0, rdkafka 6.0.0, xdebug 3.1.2 (ds and rdkafka now added to PHP 8.1)
    - 🪦 PHP 7.3 dropped (reached end of life)
- Nginx:
    - ⬆️ Updated to 1.21.6
    - 📜 Regex used to define Drupal paths that return 404 has been actualized and now can be overriden
      `$NGINX_DRUPAL_NOT_FOUND_REGEX` https://github.com/wodby/nginx/pull/71
- ⬆️ Memcached 1.6.13
- ⬆️ Varnish 6.0.10
- 🐞 Adminer bugfix: prefill server and database from env vars not working anymore https://github.com/wodby/adminer/issues/5

## 5.4.42

- ⭐️ Added PHP 8.1, vanilla Drupal 9 now uses PHP 8.1 by default
- ⬆️ Drush launcher updated to 0.9.3
- ⬆️ Nginx:
    - 📜 Default header `Content-Security-Policy` can now be changed with
      `$NGINX_HEADERS_CONTENT_SECURITY_POLICY ` https://github.com/wodby/nginx/pull/69
    - 📜 `webp` added to the default list of static file extensions
- ⬆️ Apache 2.4.52

## 5.4.41

- ⬆️ Vanilla Drupal 7.84
- ⬆️ PHP 8.1.1, 8.0.14, 7.4.27
- Nginx:
    - 🐞 Bugfix: default headers do not apply with disabled caching
    - 📜 Added default `Content-Security-Policy` header (`frame-ancestors 'none'`)
- ⬆️ Solr 8.11.1
- 🔃 Adminer rebuilt against updated base PHP image

## 5.4.40

- ⬆️ Vanilla Drupal 9.3.0, 7.83
- PHP:
    - ⬆️ uuid extension updated to 1.2.0
    - 🥶 Rebased to [wodby/base-php](https://github.com/wodby/base-php) with frozen Alpine 3.13
- Nginx:
    - ⭐️ VTS module added, see `$NGINX_METRICS_` and
      `$NGINX_STATUS_` env vars for usage https://github.com/wodby/nginx/pull/61
    - 📜 `$NGINX_SET_REAL_IPS_FROM` was added to support multiple IP address for
      `set_real_ip_from` https://github.com/wodby/nginx/pull/62
    - 🥶 brotli and vts modules versions are now frozen https://github.com/wodby/nginx/pull/63
- Solr:
    - 🚨 Fix for [CVE-2021-44228 ](https://github.com/advisories/GHSA-jfh8-c2jp-5v3q)
    - 🥶 Base image ([wodby/base-solr](https://github.com/wodby/base-solr)) rebased to [wodby/openjdk](https://github.com/wodby/openjdk) with frozen Alpine 3.13
- Adminer:
    - ⭐️ Added linux/arm64 support
    - ⬆️ Base PHP image updated to 7.4
- Apache:
    - ⬆️ Updated to 2.4.51
    - 🥶 Rebased to [wodby/httpd](https://github.com/wodby/httpd) with frozen Alpine 3.13
- Redis:
    - ⬆️ Updated to 6.2.6, 5.0.14
    - 🥶 Rebased to [wodby/base-redis](https://github.com/wodby/base-redis) with frozen Alpine 3.13
- Memcached:
    - ⬆️ Updated to 1.6.12
    - 🥶 Memcached rebased to [wodby/base-memcached](https://github.com/wodby/base-memcached) with frozen Alpine 3.13
- ⬆️ Varnish 6.0.9

## 5.4.39

- ⬆️ Vanilla Drupal 9.2.9, 8.9.20
- PHP:
    - ⬆️ Updates 8.0.13, 7.4.26, 7.3.33
    - 🐞 Bugfix: incorrect permissions on xdebug directory https://github.com/wodby/docker4drupal/issues/500
- MariaDB:
    - ⭐️ Added new MariaDB 10.6
    - ⬆️ Updates: 10.5.13, 10.4.22, 10.3.32, 10.2.41
- ⭐️ Adminer rebased to PHP 7.4 and now has linux/arm64 variant
- ⬆️ Nginx 1.21.4, 1.20.2
- ⬆️ Solr 8.11.0

## 5.4.38

- ⬆️ Vanilla Drupal 9.2.7
- PHP:
    - ⬆️ Updates 8.0.12, 7.4.25, 7.3.32
    - ⭐️ Added brotli extension https://github.com/wodby/php/issues/154
    - ⭐️ amqp extension (1.11.0beta) added to PHP 8
    - ⭐️ tideways xhprof extension replaced with xhprof (PECL version) https://github.com/wodby/php/issues/96
    - 🦴 Allow to use custom uid/gid higher than 256000 https://github.com/wodby/php/pull/157
    - 🐞 Bugfix: invalid pcov.exclude default value https://github.com/wodby/php/pull/153
    - 🔼 Updated PECL extensions: uploadprogress 2.0.2, apcu 5.1.21, xdebug 3.1.0, mongodb 1.10.0, igbinary 3.2.6, event 3.0.6
- ⬆️ Solr 8.10.1
- 📜 Varnish: Query params no longer stripped from static files https://github.com/wodby/varnish/issues/34

## 5.4.37

- Vanilla Drupal:
    - ⭐️&nbsp; Added PHP 8.0 variant for Drupal 7 (now default)
    - ⬆️&nbsp; Updated to 9.2.6, 8.9.19
- PHP:
    - 🚨&nbsp; GRPC extension temporarily disabled https://github.com/wodby/php/issues/155
    - ⬆️&nbsp; Updated to 8.0.11, 7.4.24, 7.3.31
    - `$PHP_XDEBUG_CLIENT_PORT` set to `9000` by default
- ➕&nbsp; Added Nginx 1.21
- ⬆️&nbsp; Solr 8.10.0
- ⬆️&nbsp; Webgrind 1.9.0
- ⬆️&nbsp; XHProf 2.3.5

## 5.4.36

- PHP:
    - ⬆️&nbsp; Updated to 8.0.10, 7.4.23, 7.3.30
    - ⬆️&nbsp; ioncube loader extension added (disabled by default)

## 5.4.35

- ⬆️&nbsp; Vanilla Drupal 9.2.4, 8.9.18
- PHP:
    - ⬆️&nbsp; Updated to 8.0.9, 7.4.22
    - ⬆️&nbsp; PECL extensions updates: imagick 3.5.1, apcu 5.1.20
- ⬆️&nbsp; MariaDB 10.4.21, 10.3.31
- ⬆️&nbsp; Elasticsearch, Kibana 7.14.0, 6.8.18
- ⬆️&nbsp; XHProf viewer 2.3.4

## 5.4.34

- ⬆️&nbsp; Vanilla Drupal 9.2.2, 8.9.17, 7.82
- PHP:
    - ⬆️&nbsp; Updated to 8.0.8, 7.4.21, 7.3.29
    - 🐞&nbsp; Avoid empty opcache.preload https://github.com/wodby/php/issues/146
    - ⬆️&nbsp; Update imagick extension to 3.5.0
- ⬆️&nbsp; MariaDB 10.5.11, 10.4.20, 10.3.30, 10.2.39
- ⬆️&nbsp; Varnish 6.0.8
- ⬆️&nbsp; Solr rebuilt for new config sets
- ⬆️&nbsp; XHProf viewer 2.3.3
- 🚨&nbsp; Due to https://github.com/alpinelinux/docker-alpine/issues/182 some images (redis, memcached) are now frozen (wodby actions can be performed on Alpine Linux 3.13 only starting docker 20.10.0+). Starting this release versions in Wodby stacks may slightly differ from ones in docker4x releases.

## 5.4.33

- Vanilla Drupal:
    - ⬆️&nbsp; Updated to 9.1.10, 7.81
    - 🐞 Installing modules reinstalls drupal core package https://github.com/cweagans/composer-patches/issues/363
- PHP:
    - ⬆️&nbsp; Updated to 8.0.7, 7.4.20
    - 📜&nbsp; PHP now loads default `php.ini` based on `php.ini-production` https://github.com/wodby/php/issues/145

## 5.4.32

- ❗&nbsp; Vanilla Drupal security updates 9.1.9, 8.9.16
- ⬆️&nbsp; Added sqlite binaries to PHP https://github.com/wodby/php/pull/144
- ⬆️&nbsp; Apache 2.4.48
- ⬆️&nbsp; Nginx 1.20.1
- ⬆️&nbsp; Adminer 4.8.1

## 5.4.31

- ⬆️&nbsp; Vanilla Drupal 9.1.8, 8.9.15
- ⬆️&nbsp; PHP 8.0.6, 7.4.19
- ⬆️&nbsp; Apache 2.4.47
- ⬆️&nbsp; MariaDB 10.5.10, 10.4.19, 10.3.29, 10.2.38
- ⬆️&nbsp; Redis 6.2.3
- ⬆️&nbsp; XHProf 2.3.2

## 5.4.30

- PHP:
  -❗️Security updates: 8.0.5, 7.4.18, 7.3.28
  -❗️Composer security update 2.0.13
- ⬆️&nbsp; Elasticsearch, Kibana 7.12.1
- ⬆️&nbsp; XHProf viewer 2.3.1

## 5.4.29

- ❗️Vanilla Drupal security updates: 9.1.7, 8.9.14, 7.80
- PHP:
    - ⭐️&nbsp; NewRelic extension now supported in PHP 8
    - ⬆️&nbsp; PECL extensions updates: event 3.0.4, igbinary 3.2.2, mongodb 1.9.1, redis 5.3.4, xdebug 3.0.4, yaml 2.2.1
    - 🐞&nbsp; Bugfix: quotes for `$PHP_XDEBUG_CLIENT_DISCOVERY_HEADER` https://github.com/wodby/php/issues/140
    - 🐞&nbsp; Bugfix: missing gnu-libiconv package https://github.com/wodby/php/issues/142
- Nginx:
    - ⭐️&nbsp; New major version 1.20
    - ⬆️&nbsp; Updated to 1.19.10
    - 🐞&nbsp; Bugfix: Drupal 8 had outdated Nginx images
- ⬆️&nbsp; Redis 6.2.2
- ⬆️&nbsp; Solr 8.8.2
- XHProf viewer:
    - ⬆️&nbsp; Updated to 2.3.0
    - 🚨&nbsp; Env var for output directory renamed from `PHP_XHPROF_OUTPUT_DIR` to `XHPROF_OUTPUT_DIR`
- 📦&nbsp; Base OS Alpine Linux updated to 3.13.5

## 5.4.28

- ⬆️&nbsp; Vanilla Drupal 9.1.5
- ⬆️&nbsp; PHP 8.0.3, 7.4.16
- ⬆️&nbsp; Nginx 1.19.8
- ⬆️&nbsp; Redis 6.2.1, 5.0.12

## 5.4.27

- 🐞&nbsp; Nginx's mod security config didn't apply rule set for Drupal presets
- MariaDB:
    - ⬆️&nbsp; Updates: 10.5.9, 10.4.18, 10.3.28, 10.2.37
    - 🚨&nbsp; RocksDB plugin no longer compiled in
- ⬆️&nbsp; Solr 8.8.1
- ⬆️&nbsp; Redis 6.2.0, 5.0.11

## 5.4.26

- ⬆️&nbsp; Vanilla Drupal 9.1.4, 8.9.13, 7.78
- PHP:
    - ⬆️&nbsp; Updates: 8.0.2, 7.4.15, 7.3.27
    - 🦴&nbsp; Drush launcher updated to 0.9.0 and now added to PHP 8
    - ⬆️&nbsp; sqlsrv, pdo_sqlsrv updated to 5.9.0
    - ⭐️&nbsp; sqlsrv, pdo_sqlsrv, imagick added for PHP 8
    - 🐞&nbsp; Bugfix: invalid temporary path setting in `wodby.settings.php` for Drupal 8/9
- Nginx:
    - ⬆️&nbsp; Updated to 1.19.7
    - 🚨&nbsp; Pagespeed module dropped due to continued lack of OpenSSL 1.1 support https://github.com/apache/incubator-pagespeed-mod/issues/1856
    - ⬆️&nbsp; Alpine Linux updated from 3.8 to 3.13
    - 📜&nbsp; Added status endpoint https://github.com/wodby/nginx/pull/55
- ⬆️&nbsp; Solr 8.8.0
- ⬆️&nbsp; Adminer 4.8.0
- ⬆️&nbsp; Base image Alpine Linux updated to 3.13.2 for most of the images
- 🔃&nbsp; Webgrind, xhprof viewer rebuilt against updated PHP image

## 5.4.25

- ⬆️&nbsp; Vanilla Drupal 9.1.2, 8.9.12
- PHP:
    - ⬆️&nbsp; Updated to 8.0.1, 7.4.14, 7.3.26
    - ⬆️&nbsp; Updated pecl modules: tideways 5.0.4, xdebug 3.0.2, rdkafka 5.0.0
    - ⭐️&nbsp; Following pecl modules now enabled in PHP 8: tideways, rdkafka, blackfire https://github.com/wodby/php/issues/129
    - 🦴&nbsp; Added env vars for xdebug log configuration https://github.com/wodby/php/issues/134
- Apache:
    - 🦴&nbsp; `AllowOverride` is now configurable https://github.com/wodby/apache/pull/10
    - 🦴&nbsp; Apache port is now configurable https://github.com/wodby/apache/issues/8
- ⬆️&nbsp; Redis 6.0.10
- ⬆️&nbsp; Webgrind 1.8.0
- 🔃&nbsp; Adminer, xhprof viewer rebuilt against updated PHP image

## 5.4.24

- Vanilla Drupal:
    - ⬆️&nbsp; Updated: 9.1.0, 8.9.11, 7.77
    - ↩️&nbsp; Drupal console returned to Drupal 8 image
- PHP:
    - ⭐️&nbsp; PHP 8 (not all pecl extensions supported, see https://github.com/wodby/php/issues/129 for more details)
    - 🗑&nbsp; PHP 7.2 has reached End of Life
    - ⬆️&nbsp; Updates 7.4.13, 7.3.25
    - ⬆️&nbsp; Drupal console launcher updated to 1.9.7
    - ⬆️&nbsp; Updated pecl extensions:
        - ast 1.0.10
        - ds 1.3.0
        - event 3.0.2
        - grpc 1.34.0
        - igbinary 3.1.5
        - mcrypt 1.0.4
        - mongodb 1.9.0
        - oauth 2.0.7
        - rdkafka 4.1.1
        - tideways xhprof 5.0.2
        - uploadprogress 1.1.3
        - uuid 1.1.0
        - 😱&nbsp; xdebug 3.0.1 (new major version, env vars have changed)
        - yaml 2.2.0
- Nginx:
    - ⬆️&nbsp; Updated to 1.19.6
    - 🐞&nbsp; Custom preset checked incorrectly https://github.com/wodby/nginx/issues/53
- 🐞&nbsp; MariaDB: sometimes backup errors weren't reported
- ⬆️&nbsp; Adminer 4.7.8
- ⬆️&nbsp; Memcached 1.6.9
- ⬆️&nbsp; Xhprof viewer 2.2.3
- 🔃&nbsp; Webgrind rebuilt against updated PHP image
- ⬆️&nbsp; Base image Alpine Linux updated to 3.12.3
- 🦴&nbsp; `ImagePullPolicy` changed to `IfNotPresent`

## 5.4.23

- Vanilla Drupal:
    - ⬆️&nbsp; Updated to 9.0.8, 8.9.9, 7.74
    - 😱&nbsp; Drupal console temporarily removed from Drupal 8 image due to [incompatibility with composer 2.0](https://github.com/hechoendrupal/drupal-console-extend-plugin/issues/23)
- PHP:
    - ⬆️&nbsp; Updated to 7.4.12, 7.3.24
    - ⭐️&nbsp; Composer 2.0. Also, now you have permissions reinstall or update composer
    - 🚨🚨🚨&nbsp; Redis extension major update from 4.3.0 to 5.3.2. If you're on Drupal 8+ make sure your redis module version is 1.2 or newer. For Drupal 7 please apply the following [patch](https://www.drupal.org/project/redis/issues/3074189#comment-13368773), alternatively, you can switch your redis library from
      `PhpRedis` to
      `Predis`, see https://www.drupal.org/project/redis for more details. A quick temporary solution for Drupal 7 would be to disable Redis service in your application stack
    - 🐞&nbsp; Bugfix: pcov extension was enabled by default, now disabled, this caused recent issues with NewRelic monitoring
    - 🐞&nbsp; Bugfix: missing
      `opcache.preload_user` prevented from using preloading in PHP 7.4 https://github.com/wodby/php/pull/120
    - ⬆️&nbsp; Xdebug 2.9.8
    - 🦴&nbsp; Added env vars for sqlsrv extension runtime configuration https://github.com/wodby/php/issues/124
    - 📦&nbsp; Added [mariadb-connector-c](https://pkgs.alpinelinux.org/contents?branch=v3.12&name=mariadb-connector-c&arch=x86_64&repo=main) package https://github.com/wodby/php/issues/122
- ⬆️&nbsp; Nginx 1.19.4
- ⬆️&nbsp; MariaDB 10.5.8, 10.4.17, 10.3.27, 10.2.36
- ⬆️&nbsp; Varnish 6.0.7
- ⬆️&nbsp; Solr 8.7.0
- ⬆️&nbsp; Memcached 1.6.8
- ⬆️&nbsp; AthenaPDF 2.16.0
- 🔃&nbsp; Adminer, webgrind, xhprof viewer rebuilt against updated PHP image
- ⬆️&nbsp; Base image Alpine Linux updated to 3.12.1

## 5.4.22

- Vanilla Drupal 9.0.7, 8.9.7, 7.73
- PHP 7.4.11, 7.3.23, 7.2.34
- MariaDB 10.5.6, 10.4.15, 10.3.25, 10.2.34
- Nginx 1.19.3
- Solr now supports Search API Solr jump start configsets https://github.com/wodby/solr/issues/14
- Adminer, webgrind and xhprof viewer rebuilt against updated PHP image

## 5.4.21

- Vanilla Drupal 9.0.5, 8.9.5
- PHP:
    - Updates: 7.4.10, 7.3.22
    - MS SQL driver extension added https://github.com/wodby/php/pull/119
    - Base image changed from wodby/base-php to php
- MariaDB 10.5
- Solr 8.6.2
- Redis 6.0.8
- Memcached 1.6.7
- Adminer, xhprof, webgrind rebuilt against updated PHP image

## 5.4.20

- Vanilla Drupal 9.0.3, 8.9.3
- PHP 7.4.9, 7.3.21, 7.2.33
- Apache 2.4.46
- Nginx 1.19.2
- MariaDB 10.4.14, 10.3.24, 10.2.33, 10.1.46
- Redis 6.0.6
- Solr 8.6.0
- Adminer, webgrind and xhprof viewer rebuilt against updated PHP image

## 5.4.19

- PHP
    - Security updates: 7.4.8, 7.3.20, 7.2.32
    - Updated extensions: amqp 1.10.2, event 2.5.6, memcached 3.1.5, xdebug 2.9.6, yaml 2.1.0
    - Added pcov extension https://github.com/wodby/php/issues/113
    - `short_open_tag` is now configurable https://github.com/wodby/php/issues/117
    - `opcache.preload` is now configurable https://github.com/wodby/php/issues/116
    - blackfire CLI added to `-dev` version of images https://github.com/wodby/php/issues/115
- Nginx 1.19.1
- Bugfix: invalid Solr image for Drupal 9 Solr 8
- Added Solr 8 variant with `search_api_solr_4.0` default config set
- Adminer, webgrind and xhprof viewer rebuilt against updated PHP image

## 5.4.18

- Added Drupal 9
- Added PHP 7.4 variant for Drupal 7
- Vanilla Drupal 8.9.0, 7.71
- PHP updates: 7.4.7, 7.3.19, 7.2.31
- Nginx:
    - New versions added: 1.19 and 1.18
    - Bugfix: Drupal presets - invalid advagg locations https://github.com/wodby/nginx/issues/51
    - Added Drupal 9 preset
- MariaDB 10.1.45, 10.2.32, 10.3.23, 10.4.13
- Apache: access to all hidden files except `.well-known` is now forbidden
- Solr:
    - Updated to 8.5.2
    - Added new config set `search_api_solr_4.0`
- Adminer 4.7.7
- Memcached 1.6.6
- Redis 6.0.5
- Base OS Alpine Linux updated to 3.12.0 for most of the images
- Adminer, webgrind rebuilt against updated PHP image

## 5.4.17

- PHP security updates: 7.4.5, 7.3.17, 7.2.30
- Nginx 1.17.10
- Redis:
    - Added redis 6
    - Updated to 5.0.9
    - Redis 4 now marked as EOL
- Solr 8.5.1, 7.7.3
- Memcached 1.6.5
- XHProf viewer 2.2.0
- Base OS Alpine Linux updated to 3.11.6
- Adminer, webgrind rebuilt against updated PHP image

## 5.4.16

Added support for a changed sync directory setting in Drupal 8 https://www.drupal.org/docs/8/configuration-management/changing-the-storage-location-of-the-sync-directory#s-syntax-changes-in-drupal-880

## 5.4.15

- Vanilla Drupal 8.8.5, 7.69
- PHP:
    - Updated to 7.4.4, 7.3.16, 7.2.29
    - Updated extension: xdebug 2.9.4, rdkafka 4.0.3
    - Blackfire added to PHP 7.4
    - mcrypt PECL extension added to PHP 7.3, 7.4
    - Added libxml2
    - Added yarn to `-dev` versions of image https://github.com/wodby/php/pull/99
- Nginx:
    - Updated to 1.17.9
    - Added `/ads.txt` location support https://github.com/wodby/nginx/pull/44
    - Added `/core/rebuild.php` endpoint support https://github.com/wodby/nginx/pull/47
    - Bugfix: 403 on `/.well-known` locations
- Apache HTTPd:
    - Updated to 2.4.43
    - Added `proxy_http_module` https://github.com/wodby/apache/issues/6
- Solr:
    - Updated to 8.5.0
    - Added `search_api_solr` 3.9 config sets
- MariaDB:
    - Updated to 10.4.12, 10.3.22, 10.2.31, 10.1.44
    - `mysql_upgrade` now runs with `--upgrade-system-tables` and `--verbose` flags (run during stack upgrades)
    - `mysqlcheck` now runs with `--verbose` flag (run with every deployment)
- Varnish 6.0.6
- Webgrind 1.7.0
- Adminer 4.7.6
- Memcached 1.6.3
- Redis 5.0.8
- Adminer, webgrind, xhprof viewer rebuilt against updated base PHP image
- Images' base OS (Alpine Linux) updated to 3.11

## 5.4.14

- Vanilla Drupal 8.8.0, 7.68
- PHP:
    - Added PHP 7.4 (with the [exception](https://github.com/wodby/drupal-php/issues/71) for vanilla Drupal 7)
    - Updated extension: ast 1.0.5, xdebug 2.8.0, mcrypt 1.0.3, oauth 2.0.4
    - Added Kerberos and SSL support for IMAP extension https://github.com/wodby/drupal-php/issues/70
- MariaDB 10.4.11, 10.3.21, 10.2.30
- Solr 8.3.1
- Nginx:
    - `/.well-known` URIs excluded from denied hidden files location instead of explicitly allowed
    - Locations `wodby.yml` and `Makefile` are now forbidden
- Apache hidden files, directories, `wodby.yml`, `Makefile` and certain extension are now forbidden
- XHProf viewer updated to 2.1.3 (updated PECL extension) https://github.com/wodby/xhprof/issues/1
- Bugfix: broken webgrind image tag
- Adminer, webgrind and xhprof rebuilt against updated PHP image

## 5.4.13

- Vanilla Drupal 8.7.10
- Drupal launcher 1.9.4
- PHP 7.3.12, 7.2.25
- Nginx:
    - Updated to 1.17.6
    - Brotli compression level set to 1 https://github.com/wodby/nginx/issues/40
- MariaDB 10.4.10, 10.3.20, 10.2.29, 10.1.43
- Added liveness checks for Varnish, Nginx and Apache
- Improved performance for Apache and Nginx readiness checks
- Solr 8.3.0
- Memcached 1.5.20
- Adminer 4.7.5
- Redis 5.0.7
- Adminer, xhprof, webgrind rebased to PHP 7.2

## 5.4.12

- PHP:
    - ❗️Security updates: 7.1.33, 7.2.24, 7.3.11
    - Updated PECL extensions: mongodb 1.6.0, grpc 1.23.1, apcu 5.1.18, memcached 3.1.4
    - Bugfix: `$DRUPAL8_REVERSE_PROXY_ADDRESSES` had no effect https://github.com/wodby/drupal-php/issues/69
    - `$DRUPAL8_REVERSE_PROXY_ADDRESSES` renamed to `$DRUPAL_REVERSE_PROXY_ADDRESSES`
    - Reverse proxy setting support added to Drupal 7
- Nginx:
    - Updated to 1.17.5
    - Added brotli compression extension (enabled by default in addition to gzip) https://github.com/wodby/nginx/issues/37
- Varnish:
    - Varnish updated to 6.0.5
    - Varnish modules now installed from branch 6.0 https://github.com/varnish/varnish-modules/issues/144
    - Bugfix: private files access restricted with enabled static files cache https://github.com/wodby/varnish/issues/24
- Adminer 4.7.4
- Alpine Linux updated to 3.10.3 for most images
- XHProf viewer, adminer, webgrind rebuilt against latest PHP image

## 5.4.11

- Vanilla Drupal 8.7.8
- PHP:
    - Updated to 7.3.10, 7.2.23
    - Drupal console launcher 1.9.3
- Nginx 1.17.4
- MariaDB 10.4.8, 10.3.18, 10.2.27
- Memcached 1.5.19
- Redis 3.1.3
- Alpine updated to 3.10.2 for Solr images
- Webgrind, adminer and xhprof viewer rebuilt against latest PHP image

## 5.4.10

- Vanilla Drupal updated to 8.7.7
- PHP:
    - Security updates: 7.3.9, 7.2.22, 7.1.32
    - New Relic extension log level set to `warning` by default
    - Drupal console launcher updated to 1.9.2
- Varnish security update 6.0.4
- Nginx 1.17.3, 1.16.1
- Apache 2.4.41
- Memcached 1.5.17
- Adminer 4.7.3

## 5.4.9

- Vanilla Drupal updated to 8.7.6
- PHP:
    - ❗️Security updates: 7.3.8, 7.2.21, 7.1.31
    - Updated PECL extensions: rdkafka 3.1.2, mongo 1.5.5
    - NewRelic extension:
        - Added additional options https://github.com/wodby/php/issues/85
        - Default logging destination changed to `stderr`
        - The extension no longer loaded unless `$PHP_NEWRELIC_ENABLED` specified
    - Drupal console launcher updated to 1.9.1
    - Bugfix: crond service missed preloaded iconv library
- MariaDB:
    - ❗️Security updates: 10.4.7, 10.3.17, 10.2.26, 10.1.41
    - Version 10.4 temporary has no PAM https://github.com/wodby/mariadb/issues/20
    - `open_files_limit` is now configurable https://github.com/wodby/mariadb/issues/18
- Nginx:
    - Updated to 1.17.2
    - Added default location `humans.txt` https://github.com/wodby/nginx/pull/35
- Solr:
    - Updated to 8.2.0
    - We now run upgrade action that removes
      `default` core if it has a broken config set (so it can be automatically recreated). NOT applicable to EOL versions (6.4, 7.1, 7.2, 7.3, 7.4)
- Adminer, Webgrind, Xhprof viewer rebuilt against the updated base image
- Alpine Linux updated to 3.10 for Varnish, OpenSMTPD and MariaDB (except 10.1)

## 5.4.8

- Vanilla Drupal updated to 8.7.5
- PHP:
    - Bugfix updates to 7.3.7, 7.2.20
    - Event extension updated to 2.5.3
    - Drupal console launcher updated to 1.9.0
- MariaDB:
    - Updated to 10.3.16, 10.2.25
    - Added new major version 10.4
    - You can now add plugins via `$MARIADB_PLUGIN_LOAD` https://github.com/wodby/mariadb/issues/15
    - Added linux-pam library for PAM auth
    - Added `$MYSQL_CONNECT_TIMEOUT` https://github.com/wodby/mariadb/issues/17
- Varnish:
    - `webp` added to the list of default static file extensions
    - PageSpeed downstream caching:
        - PS-CapabilityList now set to "fully general optimizations only" only if static files cache enabled
        - Bugfix: caching for `text/html` was disabled
- Solr:
    - Solr updated to 7.7.2
    - Added new Solr 8.1 variant with search_api_solr 8.x-3.x configset https://github.com/wodby/solr/issues/8
    - Bugfix: `$SOLR_HEAP` did not have any effect
    - Images rebased to wodby/base-solr (see README at https://github.com/wodby/base-solr)
- Drupal-node service had a `$NODE_PORT` environment variable with a wrong value that could break its startup
- Nginx updated to 1.17.1
- Webgrind updated to 1.6.1
- Adminer updated to 4.7.2
- Adminer, Webgrind, Xhprof viewer rebuilt against the updated base image
- Alpine Linux (base OS) updated to 3.10.1 for most of the images

## 5.4.7

- Vanilla Drupal updated to 8.7.2
- PHP:
    - ❗️Security updates: 7.3.6, 7.2.19, 7.1.30
    - Updated extensions:
        - ast 1.0.1
        - ds 1.2.9
        - event 2.5.1
        - grpc 1.20.0
        - igbinary 3.0.1
        - redis 4.3.0
        - tideways xhprof 5.0-beta3
- Nginx: added new version 1.17
- MariaDB:
    - Updated to 10.3.15
    - `log_warnings` now configurable, set to `2` by default for all versions
- Varnish now supports modpagespeed downstream caching https://github.com/wodby/varnish
- Memcached updated to 1.5.16
- Redis updated to 5.0.5
- Adminer, Webgrind, Xhprof viewer rebuilt against updated base image

## 5.4.6

- Vanilla Drupal updated to 8.7.1, 7.67
- PHP:
    - ❗️Security updates: 7.3.5, 7.2.18, 7.1.29
    - Packages updates: imagemagick 7.0.8.44 (PHP 7.x only), libpng 1.6.37, libxslt 1.1.33
    - Extensions update: event 2.5.0, xdebug 2.7.2, imagick 3.4.4, rdkafka 3.1.0
- Nginx:
    - Added new latest version 1.16
    - Updated to 1.15.12
    - Pagespeed version no longer shown in headers https://github.com/wodby/nginx/issues/32
- MariaDB updates: 10.2.24, 10.1.40
- Solr updated to 6.6.6
- Memcached updated to 1.5.14
- Alpine Linux updated to 3.9.4 (only for images based on 3.9)

## 5.4.5

Bugfix: composer install/update executed from post-deployment scripts may sometimes stuck.

## 5.4.4

- Vanilla Drupal updates: 8.6.14
- PHP:
    - ❗️Security updates: 7.3.4, 7.2.17, 7.1.28
    - Xdebug extension updated to 2.7.1
- Nginx:
    - Updated to 1.15.11
    - Default static files expiration increased to 1 year https://github.com/wodby/nginx/pull/30
- MariaDB updated to 10.3.14
- ❗️Apache security update: 2.4.39
- Alpine Linux updated to 3.9.3 for PHP (except 5.x), Varnish, MariaDB (except 10.1), Redis, Memcached, Solr, OpenSMTPD
- Webgrind, Xhprof viewer and admirer rebuilt against updated PHP image

## 5.4.3

- Vanilla Drupal updates: 8.6.13, 7.65
- PHP:
    - ❗️Security updates: 7.3.3, 7.2.16, 7.1.27
    - Xdebug updated to 2.7.0 (now PHP 7.3 supported)
    - Global composer package `hirak/prestissimo` removed https://github.com/wodby/docker4drupal/issues/365
- Nginx:
    - Updated to 1.15.10
    - Make extra config be able to work without defaults https://github.com/wodby/nginx/pull/27
- Solr:
    - Versions 5.4, 6.4, 7.1-7.4 no longer supported (marked as EOL)
    - Versions 7.6, 7.7 added (and 5.5 for Drupal 7)
    - Added new search_api_solr config sets (Drupal 8 default config set updated to `8.x-2.7`)
    - Bugfix: attachments indexation did not work in Drupal 7 https://github.com/wodby/solr/issues/5
- MariaDB updated to 10.2.23
- Redis updates: 5.0.4, 4.0.14
- Varnish bugfix: GeoIP did not work (now uses `X-Real-IP` header instead of
  `X-Forwarded-For`) https://github.com/wodby/varnish/pull/18
- XHProf, Webgrind, Adminer rebuilt against the latest PHP image
- Apache base image changed from `wodby/httpd` to `httpd`
- Alpine upgraded to 3.9.2 for all alpine-based updated images

## 5.4.2

- Vanilla Drupal updates: 8.6.10, 7.64
- PHP:
    - Rebased to Alpine 3.9: runtime packages updated, switched from LibreSSL to OpenSSL 1.1
    - PHP updates: 7.3.2, 7.2.15
    - Introduced additional env vars for NewRelic runtime configuration:
      `$PHP_NEWRELIC_BROWSER_MONITORING_AUTO_INSTRUMENT`, `$PHP_NEWRELIC_GUZZLE_ENABLED`
    - WebP support added to gd (PHP 7.x only) https://github.com/wodby/php/issues/68
    - MariaDB client updated to 10.3.13/10.2.22
    - Extensions update: igbinary 3.0.0, apcu 5.1.17
    - Bugfix: `$PATH` was missing in SSH environment variables
    - `$SSHD_PERMIT_USER_ENV` default values changed to `yes`
- Nginx:
    - Patch update: 1.15.9
    - `.map` added to the list of default static files extensions (`$NGINX_STATIC_EXT_REGEX`)
    - Bugfix: `$NGINX_LOG_FORMAT_OVERRIDE` had no effect
- Varnish:
    - Patch updates: 4.1.11, 6.0.3
    - Bugfix: cookie always stripped for static files requests
- MariaDB:
    - Patch updates: 10.3.13, 10.2.22, 10.1.38
    - MariaDB 10.2, 10.3 rebased to Alpine 3.9 and OpenSSL 1.1
    - `innodb_force_recovery` and `innodb_purge_threads` are now configurable via env vars
    - Added `mysql-check` orchestration action and now run with every MariaDB deployment to detect potential issues
- `mod_include` added to Apache https://github.com/wodby/apache/issues/6
- Adminer updated to 4.7.1
- Redis updated to 4.0.13
- XHProf, Webgrind, Adminer rebuilt against the latest PHP image

## 5.4.1

- Alpine Linux for the services listed below updated to 3.8.2
- ❕Vanilla Drupal security updates: 8.6.7, 7.63
- PHP:
    - ❕️Security updates: 7.3.1, 7.2.14, 7.1.26, 5.6.40
    - GeoIP extension removed https://github.com/wodby/php/issues/59
    - Updated libraries: ImageMagic (7.0.7.39), libjpeg-turbo, MariaDB client (10.2.19)
    - Updated php extensions: AMQP 1.9.4, APCu 5.1.16, Memcached 3.1.3, GRPC 1.17.0, event 2.4.3
    - The following extensions now added to PHP 7.3: NewRelic, Blackfire, AMQP, Memcached
    - `/var/www/html/bin` added to `$PATH` https://github.com/wodby/php/issues/60
    - Bugfix: event extension could be not be disabled
- Apache:
    - ❕Security update 2.4.38
    - SSL module temporary disabled due to build failures https://github.com/wodby/apache/issues/5
- Nginx:
    - Patch update: 1.15.8
    - GeoIP module deleted https://github.com/wodby/php/issues/59
    - PageSpeed module now respects `X-Forwarded-Proto` by default
    - Bugfix: dynamic modules image filter and xslt could not be enabled
    - Bugfix: `.well-known/*.txt` were not accessible https://github.com/wodby/nginx/issues/17
- Varnish:
    - We no longer set `X-Real-IP` header in Varnish
    - Bugfix: unrestricted cache purge from internal network did not work https://github.com/wodby/varnish/issues/14
- MariaDB updates: 10.2.21, 10.3.12, ~~10.1.37~~ https://github.com/wodby/mariadb/issues/10
- Webgrind, XHProf, Adminer rebuilt against the latest PHP image

## 5.4.0

### Changes since 5.3.4

* Vanilla Drupal updated to 8.6.4
* PHP:
    * ⭐️Added PHP 7.3 ([some extensions not yet supported](https://github.com/wodby/php/issues?q=is%3Aissue+is%3Aopen+label%3A%22PHP+7.3%22))
    * Patch updates: 7.2.13, 7.1.25, 5.6.39
    * Update extensions: yaml 2.0.4, redis 4.2.0, apcu 5.1.14
    * ImageMagick library now comes with disabled openmp
    * Bugfix: `/home/www-data` owned by wodby https://github.com/wodby/drupal-php/issues/62
* Varnish:
    * ⭐️ Varnish 6.0 added
    * We now compile varnish from sources, Alpine Linux updated to 3.8
    * Patch updates: 4.1.10
    * GeoIP module added and imported by default
    * Added [9 additional modules](https://github.com/wodby/varnish#installed-modules), not imported by default
    * ⭐️ We now [detect country code](https://github.com/wodby/varnish#geoip) and [currency (USD, EUR)](https://github.com/wodby/varnish#currency) and pass it to backend in headers, you can optionally uniquify cache per country or currency
    * ⭐️ You can now personify cache additionally by setting cookies starting with [
      `VCKEY-`](https://github.com/wodby/varnish#cache-personification)
    * `fbclid` added to stripped query params
    * Adjusted order of included files https://github.com/wodby/varnish/pull/7
    * Bugfix: duplications in `X-Forwarded-For`
    * Bugfix: Bugfix: Drupal private files auth did not work https://github.com/wodby/varnish/pull/7
    * Deprecated environment variables (listed in [5.2.0](#520)) no longer supported
* Nginx:
    * Patch updates: 1.15.7, 1.14.2
    * ⭐️ Added [ModSecurity with OWASP CRS](https://github.com/wodby/nginx#modsecurity) (disabled by default) https://github.com/wodby/nginx/pull/13, https://github.com/wodby/nginx/pull/14
    * PageSpeed is now dynamic module, [disabled by default](https://github.com/wodby/nginx#pagespeed)
    * `$NGINX_FASTCGI_INDEX` added to separate from index file https://github.com/wodby/nginx/pull/11
    * `index.html` added to index file for PHP-based presets https://github.com/wodby/nginx/pull/11
    * Bugfix: broken links for Drupal private files containing ampersand https://github.com/wodby/nginx/pull/15
* Solr:
    * Added version 7.5
    * Drupal 7 now supports Solr 6/7
    * search_api_solr version used for config sets now shown in titles and have been updated:
        * Drupal 7: 7.x-1.14
        * Drupal 8: 8.x-1.2 for Solr 5, 8.x-2.1 for others
* MariaDB:
    * Patch updates: 10.3.11, 10.2.19
    * We now run `mysql_upgrade` automatically on stack upgrades
    * Import action now allows `*.mysql` files
* Patch updates:
    * Redis: 5.0.3, 4.0.12
    * Memcached: 1.5.12
    * Node: 10.14.2, 8.14.0, 6.15.1
    * Elasticsearch/Kibana: 5.6.14
* Adminer updated to 4.7.0
* Webgrind, adminer and xhprof rebuilt against the latest PHP image
* ~~Apache patch update: 2.4.37~~ https://github.com/wodby/apache/issues/5
* ~~MariaDB patch update: 10.1.37~~ https://github.com/wodby/mariadb/issues/10

### Update instructions

* If you used [deprecated environment variables](#520) in Varnish updated them to the new version
* If you used Nginx pagespeed module, add `$NGINX_PAGESPEED_ENABLED=1`, if you had
  `$NGINX_PAGESPEED=on` you can delete it since it's `on` by default
* If you use Solr you might need to update search_api_solr module since we fetch schema from the update version of the module

## 5.3.4

* Bugfix: Nginx did not convert deprecated environment variables to new

## 5.3.3

* Added new profiler service [xhprof viewer](containers.md#xhprof-viewer) for analysis and graphical review of [xhprof traces](containers.md#xhprof)
* Added Redis 5
* Vanilla Drupal patch updates: 8.6.3, 7.61
* PHP:
    * Patch updates: 7.2.12, 7.1.24
    * Added [event](https://pecl.php.net/package/event) extension
    * You can now disable extensions via `$PHP_EXTENSIONS_DISABLE` (separated by comma)
    * Extensions updates: igbinary 2.0.8, ast 1.0.0, grpc 1.16.0
    * ImageMagick downgraded to 7.0.7.32 with enabled openmp
    * Bugfix: tideways xhprof extension could not be enabled
* Nginx:
    * Patch updates: 1.15.6, 1.14.1
    * Nginx now uses real IP set from Edge
    * Default security headers duplicated https://github.com/wodby/docker4drupal/issues/336
    * Added
      `$NGINX_STATIC_404_TRY_INDEX`, when set Nginx redirects 404 static files request to index file (required for stage_file_proxy module) https://github.com/wodby/docker4drupal/issues/270
* Memcached patch update 1.5.12
* MariaDB 10.0 `innodb_default_row_format` now set to `dynamic` by default
* Webgrind and Adminer rebuilt against the latest PHP image
* ~~Apache patch update~~ https://github.com/wodby/apache/issues/5
* ~~MariaDB 10.0 patch update~~ https://github.com/wodby/mariadb/issues/10

## 5.3.2

* ❗️Vanilla Drupal core security update: 8.6.2, 7.60
* Memcached patch update: 1.5.11

## 5.3.1

* PHP:
    * Patch updates: 7.1.23, 7.2.11
    * uuid pecl extension added https://github.com/wodby/php/issues/43
    * oauth extension patch update: 2.0.3
    * PHP env vars moved from FPM config to the general PHP config
    * Bugfix: invalid Drupal 8 sync directory permissions
* Nginx:
    * Patch update 1.15.5
    * real_ip params are now configurable https://github.com/wodby/nginx/issues/9
* Node:
    * Minor updates: 10.12, 8.12
    * Directory `/usr/src/app/node_modules/.bin` added to `$PATH`
* MariaDB patch update 10.3.10
* Adminer:
    * Bugfix: some `$PHP_` env vars were ignored
    * Default memory limit set to 512M
* Adminer and Webgrind rebuilt against the latest PHP image

## 5.3.0

### Changes

* PHP:
    * Rebased to Alpine 3.8 with updated runtime libraries
    * ❗️PHP 7.0 will no longer be maintained ([see why?](https://github.com/wodby/php/issues/40))
    * Argon2 password hash supported added to PHP 7.2
    * MongoDB extension updated to 1.5.3
    * Bugfix: segfault in PHP's
      `mail` function when sent to multiple recipients ([busybox bug](http://lists.busybox.net/pipermail/busybox/2017-August/085798.html))
    * Bugfix: xhprof tideways extension enabled twice
* MariaDB:
    * Patch update: 10.2.18
    * Improved performance for backup orchestration action
* Apache:
    * Patch update: 2.4.35
    * Option `Indexes` now disabled by default, can be enabled via `$APACHE_INDEXES_ENABLED`
* Adminer:
    * Added the default list of plugins, enabled via `$ADMINER_PLUGINS`
    * You can now change Adminer design via `$ADMINER_DESIGN` z
    * Updated to the latest stable PHP image
* Varnish:
    * Bugfix: batch pages did not work with Varnish
    * `has_js` cookie no longer stripped
    * Default response headers max length doubled to `16k`
* Nginx patch update: 1.15.4
* Webgrind image updated to the latest stable PHP image

### Upgrade instructions

* Switch your application's PHP service implementation from 7.0 to 7.1

## 5.2.5

* PHP:
    * Libraries update: ImageMagick 7.0.8.11, FreeType 2.9.1
    * OpenMP disabled in ImageMagick due to stability issues
    * Bugfix: xhprof (tideways) extension could not be enabled

## 5.2.4

* PHP
    * ❗️Security updates: 7.2.10, 7.1.22, 7.0.32, 5.6.38
    * Added `$PHP_PHAR_` env vars for Phar runtime configuration
    * Updated PHP extensions:
        * patch: apcu 5.1.12, ds 1.2.6, igbinary 2.0.7, xdebug 2.6.0
        * minor: mongodb 1.5.2, grpc 1.15.0
        * major: redis 4.1.1

## 5.2.3

* Nginx:
    * New 50x error page, use `$NGINX_ERROR_MESSAGE_50x` to add a custom message
    * Env vars `$NGINX_ERROR_PAGE_40x` replaced to `$NGINX_ERROR_40x_URI`

## 5.2.2

* Vanilla Drupal updated to 8.6.1
* PHP extension XHProf (tideways) updated to 5.0-beta2
* Nginx:
    * Nginx no longer hides 50x errors by default on non-prod instances
    * Setting `$NGINX_VHOST_PRESET` to empty value now disables usage of any presets
    * New `$NGINX_VHOST_NO_DEFAULTS` to disable default rules for virtual host
    * New default 50x error page, new `$NGINX_ERROR_MESSAGE_50x` to add a message on this page
* MariaDB patch update: 10.1.36
* Solr patch update: 6.6.5
* Varnish bugfix: flush action from dashboard failed
* Adminer and Webgrind rebased to the latest stable php image

## 5.2.1

Do not add trailing slashes for non-directory requests

## 5.2.0

### Changes

* Vanilla Drupal core updated to 8.5.6
* PHP:
    * Patch updates: 7.2.9, 7.1.21, 7.0.31, 5.6.37
    * `/var/www/html/vendor/bin` added to `$PATH`
    * Added [rdkafka](https://pecl.php.net/package/rdkafka) extension
    * Added `~/.bash_profile` for `wodby` user
    * SSH key and crontab can now be added via bind mounts
    * PostgreSQL lib updated to 10.5
    * Bugfix: Nice shell prompt is missing when connecting via `drush ssh`
    * Bugfix: PHP 5.6 missed GMP library
    * Bugfix: drush could not be found when connection via `drush ssh`
    * Bugfix: incorrect owner on wodby's `~/.shrc`, `~/.bashrc`
    * Libraries and extensions versions moved out from env vars
* Nginx:
    * Image `wodby/drupal-nginx` has been replaced with [`wodby/nginx`](https://github.com/wodby/nginx) with [
      `$NGINX_VHOST_PRESET=drupal`](https://github.com/wodby/nginx/#virtual-hosts-presets)
    * Nginx updated to 1.15.3
    * Nginx image rebased to Alpine Linux 3.8
    * Use of `$NGINX_LOG_FORMAT_OVERRIDE` now prevails use of `$NGINX_LOG_FORMAT_SHOW_REAL_IP`
    * Drupal's preset env vars renamed (old names still supported):
        ```
        NGINX_STATIC_CONTENT_* => NGINX_STATIC_*
        NGINX_ALLOW_XML_ENDPOINTS => NGINX_DRUPAL_ALLOW_XML_ENDPOINTS
        NGINX_XMLRPC_SERVER_NAME => NGINX_DRUPAL_XMLRPC_SERVER_NAME
        NGINX_DRUPAL_TRACK_UPLOADS => NGINX_TRACK_UPLOADS
        ```
    * New env vars `$NGINX_ERROR_PAGE_` to customize 403/404 pages location
    * Extended list of static files extensions
    * New env vars `$NGINX_STATIC_` to control settings for handling static content
    * New env var `$NGINX_ALLOW_ACCESS_HIDDEN_FILES` to control access to files starting with a dot
    * Added pseudo-streaming server-side for `.flv`, `.mp4`, `.mov`, `.m4a` files
    * Env vars `$NGINX_STATIC_MP4_` for mp4 streaming configuration
    * Updated default values for `open_file_cache` settings
    * Default expires for static content set to `7d` by default
    * Bugfix: overriding log format via `$NGINX_LOG_FORMAT_OVERRIDE` produced an error
* Apache:
    * Image `wodby/php-apache` has been replaced with [`wodby/apache`](https://github.com/wodby/apache) with
      `$APACHE_VHOST_PRESET=php`
    * Env var `$APACHE_SERVER_ROOT` renamed to `$APACHE_DOCUMENT_ROOT` (old name still supported)
    * MPM modules are now shared and can be changed (event is still the default)
* MariaDB:
    * MariaDB patch updates: 10.3.9, 10.2.17, 10.1.35
    * Image rebased to Alpine Linux 3.8
    * Backup action performance improvement: no intermediate file created
    * `ionice` no longer used in orchestration actions
    * Bugfix: triggers duplicated during db dump
    * Bugfix: no privileges before import could cause failure
* Solr:
    * Image `wodby/drupal-solr` now replaced with `wodby/solr` and
      `$SOLR_DEFAULT_CONFIG_SET`, see [versions matrix](https://github.com/wodby/solr#drupal-search-api-solr)
    * New Solr versions added: 7.4, 7.3
    * Dropped versions 6.3, 6.5, 7.0
    * Config sets and `solr.xml` now symlinked to volume, existing cores won't be affected
    * Core directory get deleted when you delete a core via orchestration actions
    * Bugfix: duplicated `configsets/configsets` directory
* Varnish:
    * Image `wodby/drupal-varnish` now replaced with `wodby/varnish` and `$VARNISH_CONFIG_PRESET=drupal`
    * External purge now always restricted by purge key
    * Unrestricted purge from the internal network can be optionally enabled (enabled by default)
    * Cache for mobile devices can now be separated or disabled entirely
    * Big files (by default >10M) won't be cached by default
    * Static files cache disabled by default for all presets
    * All varnish-related headers now start with `X-VC-`, e.g. `X-Varnish-Cache` is now `X-VC-Cache`
    * Secondary storage can now be defined for all presets
    * List of static files extensions expanded
    * Analytics/marketing cookies and query params stripped, configurable
    * New env vars to optionally preserve all cookies and query params
    * Query params can be ignored to cache URLs as a single object
    * Purge method now can be changed to regex and exact (respects query params)
    * Hashes and trailing ? stripped from URL before passing to a backend
    * All AJAX requests not cached
    * Error pages 404 and >500 not cached with a configurable grace period
    * Env vars changed for presets (old => new), old variant still supported:
      ```
       VARNISH_EXCLUDE_URLS => VARNISH_DRUPAL_EXCLUDE_URLS
       VARNISH_PRESERVED_COOKIES => VARNISH_DRUPAL_PRESERVED_COOKIES
       ```
    * Friendly varnish error message by default
* Memcached:
    * Memcached returned as cache storage service option for Drupal 8/7
    * Memcached patch update: 1.5.10
* OpenSMTPD patch update: 6.0.3

### Upgrade instructions

* Nginx: if you overridden a virtual host config (via `$NGINX_CONF_INCLUDE`) you'll have to update it from the original
  `/etc/nginx/conf.d/vhost.conf` and re-apply your changes again
* If you used somewhere Varnish's header `X-Varnish-Cache`, update it to `X-VC-Cache`

## 5.1.0

### Changes

* Drupal
    * Vanilla Drupal core updated to 8.5.4
    * We now set `$settings['reverse_proxy_addresses']` and `$settings['reverse_proxy']` in
      `wodby.settings.php` file. You can also add additional proxy addresses via env var
      `DRUPAL_REVERSE_PROXY_ADDRESSES`
* PHP
    * ⭐️ Added new PHP 7.2
    * Added php tidy extension
    * Added tideways xhprof extension https://github.com/wodby/drupal-php#49 (disabled by default)
    * `auto_prepend_file` and `auto_append_file` are now configurable
    * Updated PHP extensions: GRPC 1.12.0, igbinary 2.0.6, mongodb 1.4.4
* MariaDB:
    * New version 10.3 added (10.3.7)
    * MariaDB updates: 10.2.15, 10.1.34
    * `optimizer_prune_level` and
      `optimizer_search_depth` are now configurable https://github.com/wodby/mariadb/issues/4
    * ⭐️ Default `innodb_buffer_pool_size` set to
      `128M` that should significantly decrease memory usage by MariaDB container. See [MariaDB stack documentation](../mariadb/index.md) to learn how to calculate the optimal size of
      `innodb_buffer_pool_size` for your application
    * Default `innodb_buffer_pool_instances` set to `1`
* Nginx:
    * Added new Nginx 1.15, dropped legacy Nginx 1.12
    * ⭐️ Added [mog_pagespeed](https://www.modpagespeed.com/) module. Disabled by default, to enable add
      `NGINX_PAGESPEED=on` to nginx service
    * Added new modules:
    ```
    http_image_filter_module
    http_slice_module
    http_xslt_module
    stream_geoip_module
    stream_realip_module
    stream_ssl_preread_module
    ```
* Varnish
    * Environment variable
      `VARNISHD_STORAGE_SIZE` has been dropped, we no longer add a predefined secondary storage. You can now add your custom secondary storage via
      `VARNISHD_SECONDARY_STORAGE` https://github.com/wodby/varnish/pull/4
    * ❗Static files no longer cached unless you set
      `VARNISH_CACHE_STATIC_FILES` https://github.com/wodby/drupal-varnish/pull/4
    * Added
      `VARNISH_SECONDARY_STORAGE_CONDITION` to specify the condition when to use secondary storage https://github.com/wodby/drupal-varnish/pull/3
* Webgrind: error reporting now exludes strict and deprecated errors, rebased to latest PHP 7.1 image

### Upgrade instructions

* Make sure the new default size of
  `innodb_buffer_pool_instances` (128M) is enough for your project, see [MariaDB stack documentation](../mariadb/index.md) to learn how to calculate the optimal size of
  `innodb_buffer_pool_size` for your application

## 5.0.7

* PHP:
    * **Security update**: 7.2.5, 7.1.17, 7.0.30
    * New php extensions added: [GMP](http://php.net/manual/en/book.gmp.php) and [igbinary](https://github.com/igbinary/igbinary/)
    * APCu extension updated to 5.0.11 for PHP 7.x
    * APCu serialized is now configurable with `$PHP_APCU_SERIALIZER`
    * Shell prompt in PHP containers now shows current user, application name and instance name
    * Added new helper script [`files_chown`](https://github.com/wodby/php#users-and-permissions)
    * Bugfix: iconv implementation missing [wodby/php#25](https://github.com/wodby/php/issues/25)
* Vanilla Drupal:
    * **Security update**: 8.5.3
    * Bugfix: drush cache permission issues [wodby/drupal#261](https://github.com/wodby/docker4drupal/issues/261)
* Drupal node container rebased to [`wodby/node`](https://github.com/wodby/node) with freezed node version
* Added Nginx 1.14, patch update for 1.13
* Nginx's `underscores_in_headers` is now configurable via `$NGINX_UNDERSCORES_IN_HEADERS`

## 5.0.6

* PHP [log errors max length](http://php.net/manual/en/errorfunc.configuration.php#ini.log-errors-max-len) set to unlimited
* Bugfix: PHP errors didn't show up in the container output
* Bugfix: `APACHE_LIMITED_ACCESS` support from 5.0.4 release was missing

## 5.0.5

* PHP:
    * Updated to 7.2.4, 7.1.16, 7.0.35 (**security update**)
    * Added [jpegoptim](https://github.com/tjko/jpegoptim)

## 5.0.4

* Vanilla Drupal updated to 8.5.1 (**security update**)
* Apache:
    * Updated to 2.4.33 (**security update**)
    * New environment variable `APACHE_LIMITED_ACCESS` to remove
      `Require all granted` when you need to limit access by IP

## 5.0.3

* PHP:
    * PHP extension grpc updated to 1.10.0
    * Added environment variables for PHP session runtime configuration
    * Improved error reporting and progress messages for public files directory init
    * Bugfix: global drush used instead of drush launcher
* Solr:
    * New 7.2 version
    * Patch update: 6.6.3
    * Solr 7.x config sources updated to search_api_solr `8.x-2.0-alpha3`
* Nginx updated to 1.13.10
* You can now override apache config with `APACHE_INCLUDE_CONF`

## 5.0.2

* Cron now runs from `www-data` user instead of `wodby`
* Vanilla Drupal updated to 8.5.0
* Drupal console launcher updated to 1.7.0 and freezed
* [
  `files_chmod`](https://github.com/wodby/php#users-and-permissions) script now sets permissions with execution allowed only for directories

## 5.0.1

* PHP updated to 7.2.3, 7.1.15, 7.0.28 (security updates)
* Global drush freezed to 8.x

## 5.0.0

### Changes

* All containers now have [resources request](../config.md#resources) as listed [here in Resources column](https://wodby.com/stacks/drupal/docs/containers/), in addition, crond has CPU limit
* PHP:
    * Container default user has been changed to
      `wodby` (uid/gid 1000), see https://github.com/wodby/php#users-and-permissions for more details
    * PHP updated to 7.1.14, 7.0.27, 5.6.33 (security updates)
    * Rebased to Alpine Linux 3.7
    * Now when your upgrade stack with a new version of vanilla Drupal, your source code will be updated
    * You can [monitor PHP with NewRelic APM](https://wodby.com/stacks/drupal/docs/containers/php/#newrelic-apm-monitoring)
    * `allow_url_fopen` and `default_socket_timeout` is now configurable
    * New php extensions added: newrelic, grpc, ds
    * Global drush updated to 9.x for PHP 7.x
    * Drush launcher updated to 0.5.1
    * Deprecated environment variables dropped (listed in [4.4.0 changes](#440))
    * Added postgresql client bins (pg_dump, pg_restore, ...)
    * Added redis-cli
    * Updated php extensions: amqp 1.9.3, redis 3.1.6, mongodb 1.4.0, apcu 5.1.10
    * Environment variable `WODBY_DIR_FILES` replaced to `FILES_DIR`
    * Vanilla Drupal updated to 8.4.5
* MariaDB:
    * Updated to 10.1.31, 10.2.12
    * Rebased to Alpine Linux 3.7
* Nginx:
    * Updated to 1.13.9
    * Rebased to Alpine Linux 3.7
* Redis:
    * Updated to 4.0.8
    * Bugfix: redis 4 init could not disable THP on some servers
* OpenSMTPD:
    * Improved health check now runs smtp command
    * Messages queue is now persistent
* Varnish:
    * The following environment variables changed names (old version no longer supported), DEPRECATED > NEW:
    ```
    VARNISHD_THREAD_POOLS > VARNISHD_PARAM_THREAD_POOLS
    VARNISHD_THREAD_POOL_ADD_DELAY > VARNISHD_PARAM_THREAD_POOL_ADD_DELAY
    VARNISHD_THREAD_POOL_MIN > VARNISHD_PARAM_THREAD_POOL_MIN
    VARNISHD_THREAD_POOL_MAX > VARNISHD_PARAM_THREAD_POOL_MAX
    ```
    * Changed default values:
    ```
    VARNISHD_PARAM_THREAD_POOL_ADD_DELAY from 2 to 0.000
    VARNISHD_PARAM_THREAD_POOLS from 1 to 2
    VARNISHD_PARAM_THREAD_POOL_MAX from 1000 to 5000
    ```
    * Added additional env vars that control varnishd params (https://github.com/wodby/varnish/issues/1)
* Bugfix: auth issue in Apache (https://github.com/wodby/php-apache/issues/1)

### Upgrade instructions

* Make sure you don't use any of deprecated environment variables in PHP (listed in [4.4.0 changes](#440)) and Varnish (listed above) otherwise update their names
* If you used `WODBY_DIR_FILES` in your code replace it with `FILES_DIR`
* Make sure the default cron container 512M RAM limit is enough for your cron jobs, otherwise increase it manually from service configuration page

## 4.4.1

* Vanilla Drupal updated to 8.4.3
* Fixed missing tags for vanilla with PHP 7.0
* Restored MariaDB 10.1 `innodb_large_prefix` setting (enabled by default) removed in 4.4.0

## 4.4.0

### Changes

* PHP:
    * PHP updated to 7.1.12, 7.0.26
    * PHP extensions updated: memcached 3.0.4, ast 0.1.6
    * Added packages: tig, nano, tmux, less, libjpeg-turbo-utils
    * PHPunit deleted from image to avoid composer conflicts
    * Env vars naming fixes (old names still supported), old > new:
    ```
    PHP_APCU_ENABLE > PHP_APCU_ENABLED
    PHP_FPM_SLOWLOG_TIMEOUT > PHP_FPM_REQUEST_SLOWLOG_TIMEOUT
    PHP_FPM_MAX_CHILDREN > PHP_FPM_PM_MAX_CHILDREN
    PHP_FPM_START_SERVERS > PHP_FPM_PM_START_SERVERS
    PHP_FPM_MIN_SPARE_SERVERS > PHP_FPM_PM_MIN_SPARE_SERVERS
    PHP_FPM_MAX_SPARE_SERVERS > PHP_FPM_PM_MAX_SPARE_SERVERS
    PHP_FPM_MAX_REQUESTS > PHP_FPM_PM_MAX_REQUESTS
    PHP_FPM_STATUS_PATH > PHP_FPM_PM_STATUS_PATH
    ```
    * New `-dev` image tags (replacing `-debug`) for CI/CD (TBA)
    * Env var `WODBY_HOST_PRIMARY` value now contains host (instead of URL) as it should,
      `WODBY_URL_PRIMARY` has been added for the URL value. See environment variables section
    * Drush launcher added
    * Improved validation and error reporting for drush import
    * Git email and name now can be configured via environment variables
* Nginx:
    * Nginx updated to 1.13.7, 1.12.2
    * Fixed broken health check
    * New env var `NGINX_NO_DEFAULT_HEADERS` to hide default headers
    * We now show request real IP in access logs
    * New env var `NGINX_DRUPAL_FILE_PROXY_URL` to set up static files proxy
* MariaDB:
    * New MariaDB 10.2.11
    * MariaDB updated to 10.1.29
    * Shutdown grace period increased to 5 minutes
    * Deployment strategy no longer can be changed
    * Optimized default config (my.cnf) values
    * New environment variables to configure recovery options
    * Default user/group in a container now `mysql`
    * Backup action now runs with `nice` and `ionice` to prioritize CPU and I/O time for this process
    * Improved error reporting during import
* Solr:
    * New Solr versions 7.0.1 and 7.1.0 have been added
    * Solr versions updated and freezed: 6.6.2, 6.5.1, 6.4.2, 6.3.0, 5.5.5, 5.4.1
    * Config set source search_api_solr updated to 8.x-1.2
    * We now create a default solr core named `default` automatically if no cores found
* Redis:
    * Redis updated to 3.2.11, 4.0.2
    * Fixed init failure when there's no `/sys/kernel/mm/transparent_hugepage/enabled`
* Varnish:
    * Varnish updated to 4.1.9
    * Cache hash id now respects protocol (http/https)
* Global environment variables changes:
    * `$WODBY_APP_NAME` no longer contains instance machine name, only application machine name
    * `$WODBY_ENVIRONMENT_` variables have been deprecated and replaced with `$WODBY_INSTANCE_`
    * New variables `$WODBY_INSTANCE_UUID` and `$WODBY_APP_UUID`
* Apache updated to 2.4.29
* Vanilla Drupal updated to 8.4.2
* Health checks timeout increased to 30 seconds for all services
* OpenSMTPD now supports relay auth without password
* Files backup and mirroring actions now run with `nice` and `ionice` to prioritize CPU and I/O time for this process

### Upgrade instructions

* If you used `$WODBY_APP_NAME` update your code accordingly to the new value (machine name of the app)
* If you used `$WODBY_HOST_PRIMARY` (now contains host instead of URL) before you should replace it to
  `$WODBY_URL_PRIMARY`
* Upgrade downtime ~5 minutes

## 4.3.0

### Changes

* User `www-data` is now default in php, nginx and apache containers
* PHP:
    * PHP updated to 7.0.24, 7.1.10
    * Default vanilla Drupal updated to 8.4.0
    * Core extension pcntl is now enabled in PHP 7.x
    * Libressl added
    * Extensions update: redis 3.1.4, mongodb 1.3.0
    * New extension geoip
    * Default `post_max_size`, `upload_max_filesize` set to 32m
    * Optimized default opcache settings
    * New env var `PHP_MAX_FILE_UPLOADS` to control `max_file_uploads`
    * Bugfix: apcu (PHP 7.x) could cause segfaults in some cases
    * Bugfix: path to CA certificates specified in ldap config
    * Bugfix: files backup could fail when files changed during the process
    * Bugfix: missing quotes in `wodby.sites.php`
* Nginx:
    * Nginx updated to 1.13.5
    * Nginx config revamped: upstream name changed from `backend` to `php` and moved from `nginx.conf` to `drupal.conf`
    * Default `client_max_body_size` set to 32m
    * Bugfix: broken static files on Drupal's 8 update.php page
* Apache:
    * Apache updated to 2.4.28
    * Image has been replaced to generic [`wodby/php-apache`](https://github.com/wodby/php-apache)
* Varnish
    * Env vars for daemon launch params now have prefix `VARNISHD_` to avoid collisions
    * New env vars `VARNISH_EXCLUDE_URLS` and `VARNISH_STATIC_FILES` for customization
    * Default exclude URLs now consider language prefixes
* OpenSMTPD bugfix: health probes caused warning in logs

### Update instructions

* !!! If you forked `drupal.conf`, you must get the latest version from the source (
  `/etc/nginx/conf.d/drupal.conf`) and re-apply your changes. If you used
  `NGINX_SERVER_EXTRA_CONF_FILEPATH`, update usage of `backend` upstream to `php`
* Make sure that the new default value (32m) of php's `post_max_size`, `upload_max_filesize` and nginx's
  `client_max_body_size` is enough for you
* If you customized varnish launch params, update corresponding env vars prefix to `VARNISHD_`

## 4.2.1

* Improved backward compatibility, the following environment variables are now available from PHP-FPM

## 4.2.0

* PHP updated to 7.1.9, 7.0.23
* PHPUnit updated to 6.3
* New Blackfire agent service for profiling via blackfire.io
* Environment varibles now cleared in PHP-FPM by default except for `WODBY_APP_NAME`, `WODBY_ENVIRONMENT_TYPE`,
  `WODBY_ENVIRONMENT_NAME`. You can disable it by adding environment variable `PHP_FPM_CLEAR_ENV` with
  `no` value to Drupal (PHP) container
* OpenSMTPD now supports relay without auth
* Bugfix: PHP-FPM health probes sometimes could fail

## 4.1.9

* Vanilla Drupal updated to 8.3.7
* MariaDB and its client updated to 10.1.26
* Athenapdf versions freeze to 2.10.0
* Bugfix: PHP-FPM health probes sometimes could fail

## 4.1.8

* Updated service: Redis (1.0.3)
* PHP containers now have health checks and can be upgraded without downtime
* We no longer support `sites/*/files` directories under version control
* Drush modules added: registry rebuild and patchfile
* PHP update: 7.1.8, 7.0.22
* Vanilla Drupal update: 8.3.6
* Nginx update: 1.13.4
* Experimental redis 4.0 added
* You can now enable PHP slowlog via environment variable `PHP_FPM_SLOWLOG_TIMEOUT`
* Improved Varnish health checks, now use varnishadm instead of curl
* Varnish bugfix: duplicated X-Forwarded-For header
* Varnish bugfix: unrestricted purge/ban, now allowed only from internal network

## 4.1.7

* New container [webgrind](https://github.com/jokkedk/webgrind) – Xdebug profiling web frontend
* Additional environment variables for Xdebug extension configuration including tracing and profiling
* PHP extensions update: ast 0.1.5; yaml 2.0.2
* Improvement: better handling of failed deployments
* Bugfix: some environment variable could be unavailble in SSH container

## 4.1.6

* Solr: fixed persistent data paths configuration

## 4.1.5

* New fast health-check endpoints for Nginx and Apache2 hidden from access logs by default
* Updated services: Redis (1.0.2), MariaDB (1.0.3), AthenaPDF (1.0.1)
* PHP extension redis updated to 3.1.3
* Number of default PHP-FPM workers set to 8

## 4.1.4

* PHP updates: [7.1.7](http://php.net/ChangeLog-7.php#7.1.7), [7.0.21](http://php.net/ChangeLog-7.php#7.0.21) with security fixes
* Nginx updates: [1.13.3](http://nginx.org/en/CHANGES), [1.12.1](http://nginx.org/en/CHANGES-1.12) with a fix in the range filter vulnerability (CVE-2017-7529).
* Apache2 updates: [2.4.27](http://www.apache.org/dist/httpd/CHANGES_2.4.27)
* Vanilla Drupal updates: [8.3.5](https://www.drupal.org/project/drupal/releases/8.3.5)
* Solr: new versions 6.6 and 6.5 for Drupal 8
* Solr: search_api_solr version updated from to 8.x-1.0 (default solr configs used from this module)
* Nginx: Content-Type is now set only if not empty https://github.com/wodby/drupal-nginx/issues/27
* Bugfix: some files could be delete during drush import
* Bugfix: vanilla Drupal always re-synced Drupal sources https://github.com/wodby/drupal/issues/2
* Solr versions are now frozen https://github.com/wodby/solr#versions
* Redis version is now frozen https://github.com/wodby/redis#versions

## 4.1.3

* New Apache container
* New Adminer container
* Nginx updated to 1.13.2
* Drupal headers no longer hidden by default, configurable via Nginx/Apache environment variables
* MariaDB now recovers privileges in case of an error during import
* Drupal node container freeze

## 4.1.2

* Updated MariaDB with bug fixes
* PHP extension APCu is now configurable
* All PHP extensions are now frozen
* Runtime Alpine Linux libraries used by PHP extension are now frozen
* Dropped few environment variables
* Updated vanilla Drupal: 8.3.4

## 4.1.1

* Updated PHP: 7.1.5 > 7.1.6, 7.0.19 > 7.0.20
* OpenSMTPD can now relay emails to 3rd party SMTP servers
* OpenSMTPD rebased to Alpine 3.6 with freezed version
* Environment variables for OpenSMTPD configuration
* OpenSMTPD now writes logs to container output
* Increased max_allowed_packet for MariaDB daemon
* PHP expose header now disabled by default
* Nginx images rebased to Alpine 3.6
* Updated vanilla Drupal

## 4.1.0

* Bug fix: git checkout in php container sometimes failed
* Bug fix: varnish cache flush action failed
* Bug fix: some environment variables missed in SSH container
* MariaDB: No longer lock table during backups (--single-transaction)
* MariaDB: Excludes cache tables data from backups. See [backups section](../../apps/backups.md) for more details
* Nginx: New version: 1.13.0 > 1.13.1
* PHP: All images rebased to Alpine Linux 3.6 and now use LibreSSL instead of OpenSSL
* PHP: Fixed segfault caused by imagick extension
* PHP: MongoDB extension downgraded to 1.1.10
* New [AthenaPDF](containers.md#athenapdf) container – drop-in replacement for wkhtmltopdf
* New [Rsyslog](containers.md#rsyslog) container
* New [Node.js](containers.md#nodejs) container

## 4.0.1

* Bug fixes and stabilization improvements
* Images versions freeze
* PHP versions freeze

## 4.0.0

### Changes

* All-new revamped docker container images consistent with docker4drupal
* Improved performance of containers
* Revamped orchestration with better logging and performance
* Optional services now can be enabled/disabled on the working app
* Services configuration via environment variables from the dashboard
* Services' containers now can can be scaled (# of replicas)
* Detailed log output for orchestration tasks
* Redesigned scalability for cluster deployments

There's no backward compatibility with stacks 3.x
