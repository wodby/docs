---
description: Guides for every stack in the Wodby catalog. Each explains what to set when creating an environment, how to sign in or connect, and what to back up.
---

# Catalog stack guides

Every stack in the catalog has a guide here. Guides explain what to set when creating an environment, how to sign in
or connect, and what to back up. Use them together with the stack and service configuration shown in the dashboard.

A buildable stack runs the same application built from your Git repository, with your own modules, plugins, themes
or code. Its guide covers what differs from the stack it is a variant of.

The source repository for each stack remains the authoritative reference for its current services, versions, links,
storage, and defaults. Browse all available stacks in the [Wodby stack catalog](https://wodby.com/stacks) or the
[`wodby/stacks`](https://github.com/wodby/stacks) repository.

## Application stacks

[Drupal](drupal/index.md) ([connect to Solr](drupal/solr.md)), [WordPress](wordpress/index.md),
[Ghost](ghost/index.md), [Matomo](matomo/index.md) ([buildable](matomo-buildable/index.md)), [Mautic](mautic/index.md) ([buildable](mautic-buildable/index.md)), [Moodle](moodle/index.md) ([buildable](moodle-buildable/index.md)),
[Discourse](discourse/index.md) ([buildable](discourse-buildable/index.md)), [Chatwoot](chatwoot/index.md), [Mattermost](mattermost/index.md), [eLabFTW](elabftw/index.md), [SENAITE LIMS](senaite/index.md), [openBIS](openbis/index.md),
[Nextcloud](nextcloud/index.md), [Odoo](odoo/index.md) ([buildable](odoo-buildable/index.md)), [GitLab](gitlab/index.md), [Gitea](gitea/index.md),
[Forgejo](forgejo/index.md), [Dagster](dagster/index.md), [Zammad](zammad/index.md), [Redmine](redmine/index.md), [Plane](plane/index.md), [Jitsi Meet](jitsi/index.md), [n8n](n8n/index.md),
[Metabase](metabase/index.md), [Slack Inviter](slack-inviter/index.md)

## Framework stacks

[HTML](html/index.md), [Angular](angular/index.md), [React](react/index.md), [Vue](vue/index.md),
[PHP](php/index.md), [Laravel](laravel/index.md) ([Go](laravel-go/index.md), [Rust](laravel-rust/index.md)), [Symfony](symfony/index.md), [Python](python/index.md),
[Django](django/index.md), [FastAPI](fastapi/index.md), [Flask](flask/index.md), [Ruby](ruby/index.md),
[Rails](rails/index.md), [Go](go/index.md), [Rust](rust/index.md), [Java](java/index.md),
[Spring Boot](spring-boot/index.md), [Kotlin](kotlin/index.md), [ASP.NET Core](aspnetcore/index.md),
[Node.js](node/index.md), [Next.js](nextjs/index.md), [TanStack Start](tanstack-start/index.md), [Nuxt](nuxt/index.md),
[SvelteKit](sveltekit/index.md), [Astro](astro/index.md), [Strapi](strapi/index.md)

## Backend platforms

[Supabase](supabase/index.md)

## Databases

[MariaDB](mariadb/index.md), [MySQL](mysql/index.md), [PostgreSQL](postgres/index.md), [PostGIS](postgis/index.md),
[Cloud MySQL](cloud-mysql/index.md), [Cloud MariaDB](cloud-mariadb/index.md),
[Cloud PostgreSQL](cloud-postgres/index.md), [MongoDB](mongodb/index.md)

## Data, messaging and search

[Valkey](valkey/index.md), [Redis](redis/index.md), [Memcached](memcached/index.md), [RabbitMQ](rabbitmq/index.md),
[Sockudo](sockudo/index.md), [Distribution Registry](distribution/index.md), [Solr](solr/index.md), [Elasticsearch](elasticsearch/index.md),
[OpenSearch](opensearch/index.md), [Meilisearch](meilisearch/index.md), [ClickHouse](clickhouse/index.md),
[Apache Kafka](kafka/index.md), [Apache Spark](spark/index.md), [Apache Airflow](airflow/index.md),
[ZooKeeper](zookeeper/index.md)

## Utilities and integrations

[Mailpit](mailpit/index.md), [OpenSMTPD](opensmtpd/index.md), [Gotenberg](gotenberg/index.md),
[Tailscale](tailscale/index.md), [NetBird](netbird/index.md), [3X UI](3xui/index.md), [FRP Server](frps/index.md),
[RustDesk Server](rustdesk/index.md), [Open WebUI](open-webui/index.md), [OpenClaw](openclaw/index.md),
[T3 Code](t3code/index.md)

## Identity, access and secrets

[authentik](authentik/index.md), [Keycloak](keycloak/index.md) ([buildable](keycloak-buildable/index.md)),
[OpenBao](openbao/index.md), [Vault](vault/index.md)

## AI inference

[vLLM](vllm/index.md)

## Observability

[Prometheus](prometheus/index.md), [Grafana](grafana/index.md), [Grafana Loki](loki/index.md),
[Grafana Tempo](tempo/index.md), [VictoriaMetrics](victoria-metrics/index.md),
[Observability](observability/index.md) (traces, metrics, and logs in one app)

## Kubernetes system stacks

[Kubernetes system stacks](system/index.md) are deployed by Wodby to operate a cluster.

## Shared operations

Common application operations are documented once in the shared product documentation:

- use [database details](../../databases/index.md) for MariaDB and PostgreSQL connection metadata
- use [published ports](../../apps/endpoints.md#publishing-ports) for external database, Redis, and other non-HTTP access
- use the [web terminal](../../apps/web-terminal.md) for interactive access to running containers
- use [imports](../../apps/imports.md), [backups](../../apps/backups.md), and [cron schedules](../../apps/cron.md) for
  application operations
- use [SMTP providers](../../providers/smtp.md) for reusable outbound mail credentials

Version histories are not duplicated here. See releases and tags in the corresponding stack and service source
repositories.
