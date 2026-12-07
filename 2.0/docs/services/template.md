---
description: Reference for service.yml, the manifest that defines a custom Wodby service imported from Git, with an example, general rules and every field.
---

# Service template

Custom services imported from Git are defined by `service.yml`.

If a repository contains multiple services, list their directories in `index.yml`:

```yaml
services:
  - php
  - nginx
```

Each listed directory must contain its own `service.yml`. Repository files referenced by `configs[].config`,
`build.dockerfile`, `build.dockerignore`, and `build.boilerplates[].pipeline` are resolved relative to that service
directory.

Repository file references must be relative paths and cannot use `..` to traverse to a parent directory. Import or
update fails when a referenced file is missing. Empty referenced files are supported.

Use `configContent`, `dockerfileContent`, `dockerignoreContent`, and `pipelineContent` when content is defined inline in
`service.yml`. The corresponding path fields are never interpreted as inline content.

Only the fields documented on this page are supported. Unknown fields will be rejected during import.

## Example

```yaml
name: drupal11-php
type: service
from: php
fromVersionConstraint: "^1.0.0"
fromVersion: "1.0.0"
title: PHP (Drupal 11)
labels:
  - drupal
  - drupal11

options:
  - version: "8.3"
    default: true
    eol: "2026-11-23T00:00:00+00:00"

links:
  - name: files
    title: Files storage
    required: true
    selectors:
      - type: storage
  - name: redis
    title: Redis
    env:
      - name: REDIS_PORT
        value: "{{link.port}}"
      - name: REDIS_HOST
        value: "{{link.host}}"
      - name: REDIS_PASSWORD
        value: "{{link.tokens.password}}"
        secret: true
    selectors:
      - type: datastore
        labels:
          - redis
      - type: datastore
        labels:
          - valkey

volumes:
  - name: files
    title: Files
    shared: true
    size: 10
    link: files
    path: /mnt/files
    import:
      owner: 82
      group: 82

cron:
  - name: drush
    title: Drupal cron
    command: drush -r ${HTTP_ROOT} -l ${WODBY_PRIMARY_URL} cron
    schedule: "0 0 * * *"

env:
  - name: DRUPAL_FILES_SYNC_SALT
    value: "{{sync_salt}}"
  - name: DRUPAL_HASH_SALT
    value: "{{hash_salt}}"
  - name: DRUPAL_VERSION
    value: "11"
    build: true

workloads:
  - name: main
    selector:
      matchLabels:
        app.kubernetes.io/instance: "{{helm.release}}"
    kind: deployment
    primary: true
    containers:
      - name: php
        image: wodby/drupal-php
        build: true
        helm:
          resources: resources
          env: extraEnvVars
          mounts: extraVolumeMounts
          image:
            repository: image.repository
            tag: image.tag
            registry: image.registry
            pullPolicy: image.pullPolicy
    helm:
      labels: commonLabels
      annotations: commonAnnotations
      volumes: extraVolumes
      sidecars: extraSidecars

build:
  dockerfile: Dockerfile
  connect: true
  boilerplates:
    - name: vanilla
      title: Vanilla Drupal
      repo: https://github.com/wodby/drupal-vanilla
      default: true
      branch: 11.x

helm:
  name: wodby
  source: oci://registry-1.docker.io/wodby/php
  chart: oci://registry-1.docker.io/wodby/php
  version: 0.1.0
  imagePullSecrets: image.pullSecrets

settings:
  - name: docroot
    title: Drupal root subdirectory
    description: Composer-based projects usually keep Drupal under the web directory
    placeholder: path/relative/to/git/root
    default: web
    var: DOCROOT_SUBDIR
    build: true

tokens:
  - name: sync_salt
    generate:
      regex: "[0-9a-z]{32}"
  - name: hash_salt
    generate:
      regex: "[0-9a-z]{32}"

actions:
  - name: clear_cache
    args: ["drush", "cc", "all"]
    type: button
    title: Clear all cache
  - name: user_login
    args: ["make", "user-login"]
    type: button
    title: Generate one-time login link
```

## General rules

- `service.yml` defines one service.
- `from` lets you inherit from an existing service and override only the parts you need.
- An inherited service with `fromVersionConstraint` and no exact `fromVersion` can follow compatible base revisions
  when `Base service auto update` is enabled in the service's Operations page. This is independent of Git source
  auto-update and is available only to Git-backed services that track a branch.
- Non-external services normally define `workloads` and `helm`. If the service inherits them from `from`, you do not
  need to repeat them.
- If you override inherited workloads or containers, use workload names and container names that already exist in the
  base service.
- Only services of type `service` can use the `build` section.
- Only services of type `db` can use the `database` section.
- `external: true` is for services managed outside Wodby. External services cannot define `deployment`, `workloads`, `build`,
  `links`, `volumes`, `settings`, `env`, `configs`, `actions`, `certs`, `keys`, `cron`, or `derivatives`.
- Infrastructure services cannot be external and do not use `options`, `tokens`, or `imports`.
- Kubernetes-facing names are validated during import and deployment. See [Naming rules](../naming.md) for service, workload, endpoint, port, volume, config, and generated resource name constraints.

## Shared values

### Environment variable object

Used by `env`, `workloads[].containers[].env`, `links[].env`, `integrations[].env`,
`integrations[].providers[].env`, `imports[].init.env`, and `derivatives[].env`.

- `name`: required environment variable name.
- `value`: required string value.
- `secret`: optional boolean. When `true`, the value is stored as a secret. A direct named token reference also
  inherits the effective token's secret classification.
- `envType`: optional environment type filter. Allowed values: `prod`, `dev`, `staging`, `test`, `feature`.
- `runtime`: optional boolean. Defaults to `true`. When `false`, Wodby does not inject the variable into runtime containers.
- `build`: optional boolean. Defaults to `false`. When `true`, Wodby can pass the variable to CI builds as a Docker build argument when the Dockerfile declares a matching `ARG`.

At least one of `runtime` or `build` must be enabled.

When an environment-variable value directly references a named service, stack, or app-service token, Wodby carries
that token's secret classification into the environment variable. This applies when the token is the complete value,
such as `{{hash_salt}}`, and when it is embedded in a larger value. If any directly referenced named token is secret,
the complete environment-variable value is stored as a secret. Generated tokens are always
secret; fixed-value tokens are secret when their effective definition uses `secret: true`.

Do not repeat `secret: true` on an environment variable solely because it references a secret named token. Continue
to set it explicitly for sensitive literal values and references from structured namespaces such as `links`,
`integrations`, `database`, `certs`, and `keys`. Those sources do not automatically transfer their secret
classification to the destination environment variable.

Within each environment variable list, every `name` and `envType` pair must be unique. You can repeat a variable name
when each definition targets a different environment type:

```yaml
env:
  - name: NODE_ENV
    value: production
    envType: prod
  - name: NODE_ENV
    value: development
    envType: dev
```

When a service inherits from another service, a variable in the inherited service overrides only the base service
variable with the same `name` and `envType`. Base service variants for other environment types remain inherited. At
runtime, Wodby includes variables without `envType` and variables matching the app environment's environment type.

Environment-variable names must follow the
[platform naming and reserved-name rules](../apps/environment-variables.md#names-and-reserved-variables).

Integration env vars under `integrations[].env` and `integrations[].providers[].env` are runtime-only. They must remain
runtime-enabled and cannot use `build: true`.

### Helm value object

Used by `links[].helm`, `volumes[].helm.values`, `helm.values`, and `derivatives[].helm.values`.

- `name`: required Helm value path.
- `value`: required value. Can be a scalar, array, or object.

### Resources object

Used by `workloads[].containers[].resources` and `derivatives[].resources`.

- `preset`: name of a Wodby [resource preset](../apps/scalability.md#resource-presets), such as `small` or `large`.
  Its values fill in the four values below that you leave out, and the values you write override it. Custom presets
  of an organization can't be used in manifests.
- `request.cpu`
- `request.memory`
- `limit.cpu`
- `limit.memory`

CPU values are in millicores (`1000` is one core) and must be multiples of `10`. Memory values are in MiB and must be
multiples of `16`.

Resources under `workloads[].containers[].resources` are defaults. A stack service or app service can override each
value separately; the values it leaves out keep these defaults. A container that ends up with no request gets the
minimum of 10m CPU and 16 MiB of memory. Set a memory limit for runtimes that size their memory from it, such as the
JVM.

Resources under `derivatives[].resources` are defaults for the main container (the first container of the primary
workload) when that derivative runs. Each value replaces only that default of the main container, and the values left
out keep it, so a worker can set a smaller memory request without repeating the rest. A value you set wins over a
default it conflicts with, and `0` means none. A stack service or app service can still override each value.
Derivatives can't set GPU resources.

### Selector object

Used by `links[].selectors`.

- `type`: required service type to match.
- `option`: optional service option version to match.
- `labels`: optional labels that the matching service must have.

## Reference

### `name`

Type: `string`. Required.

Service machine name. It must follow the [general Kubernetes name rules](../naming.md#general-kubernetes-names). If the service defines or inherits derivatives, use a name that starts with a letter so derivative names can satisfy the [Kubernetes service name rules](../naming.md#kubernetes-service-names).

### `type`

Type: `enum`. Required.

Allowed values:

- `service`
- `db`
- `infrastructure`
- `ssh`
- `datastore`
- `operator`
- `search`
- `storage`

This value is also used in selectors.

### `icon`

Type: `string`.

Icon name shown in the Wodby dashboard.

### `from`

Type: `string`.

Inherit configuration from an existing service available to your organization.

The service referenced by `from` is the base service. Inherited services must also set `fromVersion`,
`fromVersionConstraint`, or both. Use `fromVersion` for an exact base service version. Use
`fromVersionConstraint` without `fromVersion` to select the greatest compatible base service version and allow eligible
Git branch auto-updates to follow newer compatible revisions. Set `fromOptionVersionConstraint` when the inherited
service supports only a semantic-version range of the base service's runtime options.

When overriding inherited workloads or containers, use only workload names and container names declared by the base
service.

### `fromVersion`

Type: `string`.

Exact base service version used when Wodby imports and merges the inherited service.

When `from` is set, Wodby merges the base service revision with this version into the inherited service.

The version can be any revision in the base service's history, not only its current revision. An exact version
therefore remains usable after the base service publishes a newer revision. When the selected revision is older than the current base
service revision, the service page shows both versions and service update logs include a warning. The warning does not
change the selected revision or fail the update. If the exact version does not exist in the available revision history,
the import or update fails.

### `fromVersionConstraint`

Type: `string`.

Optional semantic-version constraint for allowed future base service updates, such as `^1.0.0`.

When `fromVersion` is omitted, Wodby selects the greatest compatible semantic version from the base service's available
revision history whenever the inherited service is imported or updated. If `fromVersion` is also set, that exact version
must satisfy the constraint.

A Git-backed inherited service that tracks a branch can follow newer compatible base service revisions automatically
when branch auto-update is enabled and its source template does not include an exact `fromVersion` pin. Tag-backed,
commit-pinned, and non-Git-backed inherited services do not receive automatic base revision updates. See
[Updates to inherited services](updates.md#updates-to-inherited-services).

### `fromOptionVersionConstraint`

Type: `string`.

Optional semantic-version constraint that filters the runtime options inherited from the base service:

```yaml
from: php-nginx
fromVersion: "1.0.4"
fromVersionConstraint: "^1.0.0"
fromOptionVersionConstraint: ">=1.27"
```

This differs from `fromVersionConstraint`, which applies to the version of the base service itself. The option
constraint is evaluated during every import. Existing matching options keep their inherited metadata and default, and
new matching options added to the base service are inherited automatically without an explicit child option list.

The field can only be used with `from`. Import fails if the constraint is invalid, an inherited option version is not
a semantic version, or no inherited option satisfies the constraint.

### `title`

Type: `string`. Required.

Human-readable service title.

### `guidance`

Type: `string`. Optional.

Path to a Markdown file in the service's repository, relative to the manifest, with notes for AI agents that work on
an application using the service. Agents see the code and the environment, but not what your image does on its own.
Without notes they configure again what the service already configures.

```yaml
guidance: GUIDANCE.md
```

Describe what the service sets up and what it leaves to the application:

- what the image generates or configures by itself, and where
- which environment variables each link provides
- conditions that switch optional features on
- how configuration is changed: variables, settings and config files, not generated files
- where data is stored, and what differs in a development workspace

Rules:

- The file must be UTF-8 text of at most 16 KiB.
- A service that inherits another with [`from`](#from) gets the base service's notes followed by its own. Describe
  only what your service adds.
- An app sees the notes of the service revision it runs.
- Everyone who can use the service can read the notes. Don't put secrets or internal host names in them.
- Don't name the file `AGENTS.md`: agents that edit the service's own repository read that file as instructions for
  themselves.

Wodby's own services ship such notes; see `GUIDANCE.md` in their repositories for examples.

### `clusterCapabilities`

Type: `object`.

Describes shared cluster controllers that the service requires or provides. These declarations are separate from
app-service links.

!!! warning "Declaration support only"

    Wodby accepts and validates these declarations, but application deployment does not yet enforce them or
    automatically install missing operators. Do not rely on this section to prepare a cluster for an application.

External services cannot declare cluster capabilities. The object must contain `requires`, `provides`, or both.

#### `clusterCapabilities.requires`

Each requirement supports:

- `name`: required capability identifier.
- `version`: required semantic-version constraint for the controller implementation, not its Helm chart version.
- `features`: optional list of required feature names.
- `apis`: optional list of required custom Kubernetes APIs. Each entry requires `group`, `version`, and `resource`
  (the plural resource name).

Inherited requirements are retained. Declaring the same capability in a child service adds a constraint; it does not
replace or relax the parent's requirements.

#### `clusterCapabilities.provides`

Only `infrastructure` and `operator` services can provide capabilities. Each declaration supports:

- `name`: required capability identifier.
- `version`: optional controller implementation version. Operator services default to the selected service option's
  version. Infrastructure services must set it explicitly because they do not have selectable options.
- `controller`: required controller detection profile, described below.
- `apis`: optional list of provided custom APIs, using the same `group`, `version`, and `resource` fields as requirements.
- `features`: optional feature detection rules, described below.

`controller` supports:

- `kind`: required, either `Deployment` or `DaemonSet` (case-sensitive).
- `namespace`: optional namespace restriction. Omitting it allows detection across namespaces.
- `matchLabels`: required, non-empty map of Kubernetes labels identifying the controller.
- `versionLabel`: required label key from which to read the controller implementation version.
- `checks`: optional configuration checks. Each has a non-empty `path` array of object keys or numeric array indexes
  and a `value` to match. Strings, numbers, and booleans are compared without type conversion.

Each `features` entry has a `name` and a non-empty `fields` list. Each field specifies an `api` that also appears in the
provided `apis` list, and a non-empty `path` of property names in that API's CRD schema. Array-item schema traversal is
not supported. All fields must be present to establish a feature.

A child service declaration with the same provided capability name replaces the entire inherited declaration,
including its controller detection profile. Other inherited provided capabilities are retained.

Detection profiles describe existing controllers; they do not grant permission to adopt, upgrade, or delete an
externally managed operator. Missing version information or ambiguous controller matches do not establish that an
operator is absent.

Adding a capability-providing operator to a stack requires a Wodby system administrator. See
[Operator services](types.md#operator) for the permission rules and [CRD charts](helm.md#crd-charts) for chart support.

### `external`

Type: `boolean`. Default: `false`.

Marks the service as externally managed.

### `basicAuth`

Type: `boolean`. Default: `false`.

Asks Wodby to protect the service's public HTTP endpoints with basic auth by default. Each new app service of this
service gets its own [auth entry](../apps/endpoints.md#basic-auth) with a generated password, which users reveal in Wodby.
Services inside the environment keep reaching it directly.

Use it for tools without a login of their own or with sensitive data, such as mail catchers and admin interfaces. Do
not use it for public applications, or for services whose clients send their own `Authorization` header, because a
request can carry only one. Stacks can override it with
[`services[].basicAuth`](../stacks/template.md#servicesbasicauth), and users can turn it off when they create an app.

### `scalable`

Type: `boolean`. Default: `false`.

Whether this service supports ordinary horizontal scaling by running multiple interchangeable replicas. This can only
be enabled for services of type `service`.

Set this to `true` only when replicas can safely share traffic and externalize or coordinate their state. Do not enable
it merely because the chart renders a Deployment or StatefulSet. Databases, queues, storage servers, controllers, and
other workloads with service-specific clustering or singleton semantics should remain fixed unless their scaling model
has been explicitly integrated and validated.

Only scalable services can run more than one replica and use autoscaling. Fixed services accept zero or one replica;
scalable services must render the requested replica count exactly.

### `deployment`

Type: `object`.

Optional service-wide rollout, readiness, and graceful-shutdown defaults. Each field can be overridden for an individual
workload, stack service, or app service.

The object supports:

- `strategy`: `rolling`, `recreate`, or `onDelete`, subject to the workload kind.
- `maxUnavailable`: non-negative integer or percentage from `0%` through `100%`.
- `maxSurge`: non-negative integer or percentage from `0%` through `100%`.
- `minReady`: duration a pod must remain ready before it is considered available.
- `progressDeadline`: maximum time a Deployment rollout may make no progress.
- `shutdownGracePeriod`: time Kubernetes gives containers to stop before forcefully terminating them.

Durations use Go duration syntax and must resolve to whole seconds. For workload-kind restrictions, precedence, and
examples, see [Deployment configuration](deployment.md).

### `labels`

Type: `array[string]`.

Labels used by selectors and service discovery rules.

### `env`

Type: `array`.

Service-wide environment variables. Uses the environment variable object described above.

Environment variable values can use [built-in runtime tokens](../apps/tokens.md) and service-defined tokens.

Use `build: true` when a service Dockerfile needs the value as a build argument. Use `runtime: false` with
`build: true` for build-only values that should not be injected into deployed containers.

### `options`

Type: `array`.

Application versions or deployment variants. Every service except an infrastructure service needs at least one option,
defined in its own manifest or inherited from its base service. Wodby refuses a service without one, because app
environments need a version of each service. An empty list counts as no options.

Each item supports:

- `version`: required option version.
- `tag`: optional image tag for that version.
- `digest`: optional image digest that pins one build of the tag. See [Pin an image build](#pin-an-image-build).
- `default`: optional boolean.
- `eol`: optional end-of-life date in ISO datetime format.

Only one option can be default. If none is marked as default, the first option becomes the default automatically.

The service release version, option version, and image tag identify different things. For example, a MariaDB service
could use:

| Value | Example | Identifies |
| --- | --- | --- |
| Service release version | `2.4.1` | The Wodby service definition |
| `options[].version` | `11.4` | The MariaDB version line |
| `options[].tag` | `11.4-r0` | A published MariaDB image revision |

`11.4-r0` combines the upstream version with Wodby's image revision. Wodby's own tools, such as Backup, use semantic
product versions. Previously published image tags remain available. See the
[image tag policy](https://github.com/wodby/images#image-revisions) for supported formats and revision counters.

Wodby-managed service and stack release tags keep semantic versions for compatibility and automatic updates. An image
revision number does not indicate compatibility; review the image's release notes before changing its tag.

#### Pin an image build

Image publishers can replace the build behind a tag, often to ship security fixes. A cluster that already has the tag
keeps running the build it pulled first, and nothing in the service shows that a newer build exists.

Set `digest` to deploy one exact build. The digest is `sha256:` followed by 64 lowercase hexadecimal characters:

```yaml
options:
  - version: "5.2"
    tag: "5.2.3"
    digest: sha256:7d0b1d9826aa1345a4cab1feded7b19b5f8b1d90579b3180fbc1353157e35c7b
    default: true
```

Wodby then deploys the image as `tag@digest`, so every cluster runs the same build. To move to a newer build, release
a new service version with the new digest. Stacks that use the service see it as a regular service update.

Use the digest of the tag's multi-platform image, which works on every node architecture. For example:

```bash
docker buildx imagetools inspect phpmyadmin:5.2.3
```

The `Digest` line at the top of the output is the value to use.

- Wodby checks that the image with this digest exists when you create or update the service.
- A digest identifies a single image. If the option's tag applies to more than one container image in the service,
  Wodby refuses the digest. A container whose `image` already includes its own tag keeps that tag and is not pinned.
- An inherited service keeps its base service's digest only for options that use the same tag. If it sets a
  different `tag` without a `digest`, Wodby deploys that tag as before.
- Options without a `digest` deploy by tag only.

### `workloads`

Type: `array`.

Workload definitions for the service. Non-external services normally define workloads unless they inherit them from `from`.

Each workload declares:

- a stable workload `name`
- a rendered Kubernetes target selected by `selector.matchLabels`
- a `kind`
- one or more `containers`
- optional workload-specific `deployment` settings
- optional workload- and container-level Helm value mappings

`workloads[].helm.replicas` maps the app service's effective replica count to a chart value for that workload.
`workloads[].helm.managedReplicas` instead applies the count directly to the rendered workload and removes a chart HPA
that targets it. The two fields are mutually exclusive, and `managedReplicas` is not supported for DaemonSets or for
the primary workload of a scalable service. See
[Workload-level Helm mappings](workloads.md#workload-level-helm-mappings).

`workloads[].containers[].helm.secretEnvFrom` passes the app service's secret environment variables to a chart's
`envFrom` value. See [Container-level Helm mappings](workloads.md#container-level-helm-mappings).

If the service has multiple workloads, mark one as `primary`. The primary workload is the default target used by
runtime features when no explicit workload is selected.

Full field reference and examples: [Service workloads](workloads.md).

### `build`

Type: `object`.

Build configuration for services of type `service`.

Each object supports:

- `dockerfile`: relative repository path to Dockerfile content. The file must exist.
- `dockerignore`: relative repository path to `.dockerignore` content. The file must exist.
- `dockerfileContent`: inline Dockerfile content.
- `dockerignoreContent`: inline `.dockerignore` content.
- `copySubdir`: subdirectory of the repository this build copies, applied to both the source and the destination so the
  path is preserved. May reference a service setting as `{{settings.<name>}}`. Leave unset to copy the whole context.
- `connect`: whether the service supports a connected git repository.
- `link`: service link whose target owns the build source for this image target.
- `boilerplates`: starter repositories users can clone as a starting point.

Set build image targets with `workloads[].containers[].build: true`. Services with build configuration must mark at least one container.

Do not specify both `dockerfile` and `dockerfileContent`, or both `dockerignore` and `dockerignoreContent`.

`build.link` must name an item from the service's `links` section. The resolved linked service must support connected
builds. Do not combine `build.link` with `connect: true`, `boilerplates`, or the legacy `templates` alias.

Docker build arguments are opt-in. Wodby passes only values marked with `build: true` from service env vars, service
settings, or app-service env vars. Runtime-only values are not passed to builds.

A `copySubdir` reference is resolved from the setting itself and does not require `build: true`. The referenced setting
must be declared by the same manifest and must not be secret, and the value must be a relative path without `..`;
import fails otherwise.

Each `build.boilerplates[]` item supports:

- `name`: required boilerplate name.
- `title`: required boilerplate title.
- `repo`: required GitHub repository URL in `https://github.com/...` format.
- `default`: marks the default starter repository. If no boilerplate is marked as default, the first boilerplate is used.
- `branch`: git branch to use.
- `tag`: git tag or tag pattern to use.
- `pipeline`: optional relative repository path to pipeline content. The file must exist.
- `pipelineContent`: optional inline pipeline content.
- `optionVersionConstraint`: optional semantic-version constraint for service option versions compatible with the
  boilerplate.

Specify either `branch` or `tag` for each build boilerplate.
Do not specify both `pipeline` and `pipelineContent`.

The legacy `build.templates` field remains supported for existing manifests but is deprecated. Use `build.boilerplates`
for new and updated manifests.

#### Boilerplate option compatibility

Set `optionVersionConstraint` when a boilerplate supports only some of the service's runtime options:

```yaml
options:
  - version: "8.5"
  - version: "8.4"
    default: true
  - version: "8.3"
  - version: "8.2"

build:
  boilerplates:
    - name: laravel
      title: Laravel
      repo: https://github.com/laravel/laravel
      tag: "^13"
      optionVersionConstraint: "^8.3"
```

Wodby checks the selected service option whenever this boilerplate is selected, including during app creation,
default-boilerplate assignment, and build-source replacement. In this example, PHP 8.3, 8.4, and 8.5 are compatible,
while PHP 8.2 is rejected.

The constraint applies to public and cloned build sources. It does not apply to connected repositories, filter the
service option catalog, or change the versions of existing app services during stack upgrades.

The constraint is evaluated using semantic-version rules. Service import fails if the constraint is invalid, the
service has no options, an option version is not a semantic version, or none of the service options satisfies the
constraint.

### `endpoints`

Type: `array`.

Service endpoints exposed by the service.

Each `endpoints[]` item supports:

- `name`: required endpoint name. It must follow the [general Kubernetes name rules](../naming.md#general-kubernetes-names).
- `workload`: optional workload name. If omitted, Wodby targets the primary workload.
- `main`: marks the main endpoint.
- `ports`: required list of ports.

Each `endpoints[].ports[]` item supports:

- `name`: required port name. It must follow the [port name rules](../naming.md#port-names).
- `number`: required port number.
- `protocol`: required protocol. Allowed values: `http`, `tcp`, `udp`.
- `private`: optional boolean.
- `main`: marks the main port within that endpoint.
- `routeToPublicPort`: target the assigned public port number on the rendered Kubernetes Service, and redeploy the
  owning app service right away when the port is published or unpublished. It is not supported for HTTP or private
  ports.
- `routeDefaults`: optional map of [HTTP route setting](../apps/endpoints.md#route-settings) names to default string
  values. It is supported only when `protocol` is `http`.
- `http2`: optional boolean. Domains that serve the port accept HTTP/2 from clients, for example gRPC clients. It is
  supported only when `protocol` is `http`. See [HTTP/2 and gRPC](networking.md#http2-and-grpc).

Only one endpoint can be main. If the service has a single endpoint, it becomes main automatically. If you define
multiple endpoints, mark one of them as main.

Only one port per endpoint can be main. If no port is marked as main, the first port becomes main automatically.

The endpoint backend service is resolved from the Helm chart based on the target workload and the endpoint ports. For
multi-workload services, set `workload` explicitly when the endpoint should target a non-primary workload.
Each endpoint must resolve to a distinct Kubernetes Service. Group all ports exposed by the same rendered Service under
one endpoint.

Route defaults are service-owned defaults rather than stack restrictions. App environment defaults and explicit domain
overrides remain available, and a domain override has the highest precedence. Inherited services merge route defaults
by endpoint, port, and setting name; child values replace only matching base values.

### `links`

Type: `array`.

Service links define which other services can be connected to this service in a stack.

Each item supports:

- `name`: required link name.
- `title`: required link title.
- `required`: optional boolean.
- `selectors`: required selectors. A linked service must match at least one selector.
- `env`: optional environment variables added when the link is set.
- `helm`: optional Helm values added when the link is set.
- `database.ca.filepath`: optional absolute path where Wodby mounts the CA certificate of the linked managed database
  server, when the server has one. Use it with
  [`{{link.database.caFile}}`](../apps/tokens.md#links) to connect to the server with TLS.
- `database.dbs`: optional extra databases the service needs next to its main database, up to 10. Each item has a
  `name`: a lowercase letter followed by up to 15 lowercase letters and digits. See
  [Extra databases on a link](#extra-databases-on-a-link).
- `values`: optional values the link hands to the service, whatever the link points at. Each item has `name`,
  optional `title`, `secret`, `optional`, and `from`. `from` says how a target service provides the value, usually
  with [`{{link.exports.<name>}}`](../apps/tokens.md#links). Read a value with `{{link.values.<name>}}` in the link's
  own `env`, or with `{{links.<link>.values.<name>}}` elsewhere. A variable that reads a secret value must be
  `secret: true`.
- `custom`: optional boolean. Lets users enter the link's `values` instead of choosing a target service, for example
  the address and key of a hosted backend. A custom link needs `values` and cannot set `helm`, `certs`, or `database`.
- `crossApp`: optional boolean. Lets the link point at a service of another app or app environment that accepts
  links from other apps. See [Links](networking.md#links).

Each `links[].selectors[]` item uses the selector object described above.

For example, a PHP service can pass the CA certificate path of a linked managed MySQL server to Laravel:

```yaml
links:
- name: db
  title: Database
  database:
    ca:
      filepath: /etc/wodby/db/ca.pem
  env:
  - name: MYSQL_ATTR_SSL_CA
    value: '{{link.database.caFile}}'
  selectors:
  - type: db
    labels:
    - mysql
```

The path is empty for a database without a CA certificate, such as one in the cluster, so the app connects as before.

When two links set the same environment variable, the link declared later wins. A link with values can use that to
let a specific destination override a default one:

```yaml
links:
- name: upstream
  title: Upstream
  custom: true
  crossApp: true
  selectors:
  - type: service
    labels:
    - opentelemetry-collector
  values:
  - name: endpoint
    title: OTLP endpoint
    from: '{{link.exports.otlp_http_endpoint}}'
  - name: authorization
    title: Authorization header
    secret: true
    optional: true
    from: '{{link.exports.otlp_http_authorization}}'
  env:
  - name: OTLP_ENDPOINT
    value: '{{link.values.endpoint}}'
  - name: OTLP_AUTHORIZATION
    value: '{{link.values.authorization}}'
    secret: true
```

#### Extra databases on a link

Some applications keep their data in more than one database on the same server. A link to a database service can ask
for them with `database.dbs`. When the service deploys, Wodby creates each extra database on the linked database
server, if it doesn't exist yet, and gives the linked database user full access to it. This works for databases that
run in the app and for standalone and cloud databases.

An extra database is named after the environment's main database with an underscore and the item's `name` at the end,
such as `main_messages`. Read the name with `{{link.database.dbs.<name>.name}}` in the link's own `env` and `helm`, or
with `{{links.<link>.database.dbs.<name>.name}}` elsewhere. See [Tokens](../apps/tokens.md#links).

For example, a service that keeps messages in a second PostgreSQL database:

```yaml
links:
- name: postgres
  title: PostgreSQL
  required: true
  database:
    dbs:
    - name: messages
  env:
  - name: DB_NAME
    value: '{{link.database.db.name}}'
  - name: MESSAGES_DB_NAME
    value: '{{link.database.dbs.messages.name}}'
  selectors:
  - type: db
    labels:
    - postgres
```

Importing the service fails when:

- a link with `database.dbs` has a selector whose `type` is not `db`
- a link lists the same name twice
- a token reads an extra database that its link does not list

The deployment fails when the linked database service can't create databases or grant access to them.

Backups, imports, environment migrations and preview environments cover only the main database. In a new environment,
and after a restore that replaces the database server's data, the extra databases start empty, so the application must
be able to set them up again. Removing an item from `database.dbs` in a newer revision keeps the database and its data.

### `linkGroups`

Type: `array`.

Link groups name links that are alternatives to one another. While the app service is enabled, at least `min` links of
each group must point at an enabled service or hold a custom target; otherwise Wodby reports a missing required link.
A disabled app service is not checked.

Each item supports:

- `name`: required group name.
- `title`: optional title shown in messages.
- `links`: required names of links the service declares.
- `min`: required minimum, between 1 and the number of links.

```yaml
linkGroups:
- name: destination
  title: Destination
  links: [upstream, traces, metrics, logs]
  min: 1
```

Because a target in another app or a custom target can only be set after the app exists, start a service with a link
group as disabled in the stack, then set its links and enable it. Wodby refuses a stack in which an enabled service
links fewer than `min` links of a group to enabled stack services, because no app environment could be created from it.

### `crossApp`

Type: `boolean`.

Lets services of other apps and app environments link to this service through links with `crossApp: true`. They read
only this service's [`exports`](#exports). Use it for services that authenticate requests, such as a collector with an
ingest token.

### `exports`

Type: `array`.

Values that linking services read as [`{{link.exports.<name>}}`](../apps/tokens.md#links). Each item has `name`, `value`,
and optional `secret`. Values use this service's tokens, and `{{url.<port>}}`, the base URL of an endpoint port as the
linking service reaches it:

- from the same app environment: `http://<service>:<port>`;
- from another app environment on the same cluster: `http://<service>.<namespace>.svc:<port>`;
- from another cluster: `https://<public domain of the port>`. The port needs a public domain.

```yaml
crossApp: true
exports:
- name: otlp_http_endpoint
  value: '{{url.otlp-http}}'
- name: otlp_http_authorization
  value: 'Bearer {{tokens.ingest_token}}'
  secret: true
```

A link that reads an export the target does not declare fails, so services that serve as the same kind of target
export the same names, with an empty value where they have nothing to provide.

### `volumes`

Type: `array`.

Service volumes.

Each item supports:

- `name`: required volume name. It must follow the [general Kubernetes name rules](../naming.md#general-kubernetes-names).
- `title`: required volume title.
- `shared`: optional boolean.
- `readOnly`: optional boolean.
- `link`: optional link name associated with this volume.
- `optional`: optional boolean. An optional volume may be omitted during app creation and added later from the app
  service's `Volumes` tab. Once added, it cannot be removed or resized through app-service settings.
- `path`: absolute mount path. Required when `shared` is `true` or `from` is set; optional for Helm-managed volumes that are not mounted directly by Wodby.
- `from`: optional link name to reuse a volume from a linked service.
- `size`: optional default size in GB. Minimum `1`.
- `import`: optional ownership settings for imported files.
- `helm`: optional Helm integration for the volume.

`volumes[].import` supports:

- `owner`: required numeric owner ID.
- `group`: required numeric group ID.

`volumes[].helm` supports:

- `labels`: optional Helm value path for labels.
- `values`: optional Helm values.

#### Storage-class selection contract

Wodby exposes storage-class selection only when it can prove that the selected value reaches the PVC.

An import volume, or another volume whose Helm values contain the exact `{{volumes.<name>.claim}}` token, uses a PVC
created by Wodby. Wodby applies the selected class directly to that claim.

When the Helm chart creates the PVC, the volume must:

- map the exact `{{volumes.<name>.storageClassName}}` token to the chart's storage-class value
- set `volumes[].helm.labels` to the chart value path used for PVC labels

For example:

```yaml
volumes:
  - name: data
    title: Data
    size: 10
    helm:
      labels: persistence.labels
      values:
        - name: persistence.storageClass
          value: "{{volumes.data.storageClassName}}"
```

Token matching is exact. Do not embed either token inside a larger string. If the class is unset while a new cluster is
being created, Wodby omits the chart-owned storage-class value instead of rendering `storageClassName: ""`.

Shared volumes and volumes with `from` inherit an existing claim and cannot implement an independent class selector.
Changing the class of an existing bound PVC requires a separate data migration.

### `integrations`

Type: `array`.

Integrations that can be connected to the service.

Each item supports:

- `name`: required integration name.
- `title`: required integration title.
- `type`: required integration type.
- `required`: optional boolean.
- `multiple`: optional boolean.
- `labels`: optional labels used to filter compatible provider kinds.
- `variables`: optional environment-variable contract for a variable integration.
- `env`: optional service-defined environment variables injected from a variable integration.
- `providers`: optional provider-specific overrides.

An attached integration is compatible only when one of its selected provider kinds has the required `type` and every
required label and variable. Requirements cannot be combined across different kinds, and an unselected kind does not
make the integration compatible. A provider may expose additional variables without affecting compatibility.

`variables` is supported only when `type` is `variable`. Each item supports:

- `name`: required environment variable name.
- `secret`: optional boolean. Defaults to `false`. It must exactly match whether the provider stores the field as a
  secret.
- `optional`: optional boolean. Defaults to `false`. A required service variable matches only a required provider
  field; an optional service variable matches either a required or optional provider field.

For example, this contract can be satisfied by a built-in or custom variable provider with matching fields:

```yaml
integrations:
  - name: billing
    title: Billing API
    type: variable
    required: true
    variables:
      - name: BILLING_API_URL
      - name: BILLING_API_TOKEN
        secret: true
      - name: BILLING_ACCOUNT_ID
        optional: true
```

A variable contract without `labels` does not require a matching provider to exist in the service owner's organization
when the service is imported. This allows a reusable service to declare its interface while each consuming organization
creates its own [custom variable provider](../providers/variable.md#custom-variable-providers). If the requirement also
uses `labels`, Wodby verifies during import that a current public or organization provider kind satisfies the complete
contract.

When `variables` is present without `env`, Wodby injects only the variables declared by the service, using their
provider variable names. Deployment fails if a required value is missing, resolves more than once, or is not stored
with the declared secret classification. Without `variables`, Wodby injects provider-wide fields plus fields belonging to the matching selected kinds. Fields belonging only to another selected
kind are not exposed through that service integration slot.

Define `integrations[].env` when the service should own the final runtime names or add service-specific literal values.
In this mode, `env` is the complete set of environment variables Wodby injects for the integration: raw provider
variables are not injected automatically. Reference a declared input with `{{integration.variables.NAME}}`:

```yaml
integrations:
  - name: billing
    title: Billing API
    type: variable
    variables:
      - name: BILLING_API_URL
      - name: BILLING_API_TOKEN
        secret: true
      - name: BILLING_ACCOUNT_ID
        optional: true
    env:
      - name: APP_BILLING_DRIVER
        value: external
      - name: APP_BILLING_ENDPOINT
        value: "{{integration.variables.BILLING_API_URL}}"
      - name: APP_BILLING_TOKEN
        value: "{{integration.variables.BILLING_API_TOKEN}}"
        secret: true
      - name: APP_BILLING_ACCOUNT
        value: "{{integration.variables.BILLING_ACCOUNT_ID}}"
```

Service-defined integration environment variables follow these rules:

- They are supported only for `type: variable`, require `variables`, and cannot be combined with `multiple: true` or
  `providers`.
- They can reference only variables declared by the same integration requirement. Provider field tokens are not
  available.
- A secret input can be injected only into an environment variable with `secret: true`.
- An optional variable token must be the complete `value`. Wodby omits that environment variable when the selected
  integration does not supply the optional input; embedding an optional token in a larger string is invalid.
- Literal values are allowed. Every output is runtime-only and is never passed to an image build.

This lets a service depend on a stable provider input shape while retaining control of the application-facing
environment names.

Do not combine `variables` with `providers`. A native variable contract consumes provider environment variables by
their declared names, while `providers` defines provider-specific environment variables.

Each `integrations[].providers[]` item supports:

- `name`: required provider name.
- `env`: optional provider-specific environment variables. These variables are runtime-only and cannot be build-scoped.

### `settings`

Type: `array`.

Service settings shown when creating or configuring an app.

Each item supports:

- `name`: required setting name.
- `title`: required setting title.
- `description`: optional description.
- `placeholder`: optional placeholder text.
- `default`: optional default value.
- `from`: optional link name to reuse the same setting from a linked service.
- `required`: optional boolean.
- `secret`: optional boolean. Defaults to `false`. Encrypts submitted values and makes the setting write-only.
- `var`: required environment variable name created from this setting.
- `runtime`: optional boolean. Defaults to `true`. When `false`, Wodby does not inject the setting-derived variable into runtime containers.
- `build`: optional boolean. Defaults to `false`. When `true`, Wodby can pass the setting-derived variable to CI builds as a Docker build argument when the Dockerfile declares a matching `ARG`.
- `validation`: optional [requirements](#setting-validation) a value must meet.

At least one of `runtime` or `build` must be enabled. Use `build: true` for settings such as document root paths that
must be available while building an image.

A secret setting cannot define `default`, and a stack template cannot embed its override value. Configure the value
after import. A setting inherited with `from` must have the same `secret` value as the matching setting on the linked
service. Runtime secret settings require the primary container's list-based `helm.env` mapping; `helm.envKV` is not
supported because it would place the decrypted value in Helm values.

Example:

```yaml
settings:
  - name: api_token
    title: API token
    description: Token used to authenticate outbound API requests
    placeholder: Enter a token
    var: API_TOKEN
    required: true
    secret: true
```

Wodby never returns the configured value for a secret setting. API responses return an empty `value` and expose `secret` and `hasValue` so clients can render a password control and configured state without revealing the
credential.

#### Setting validation

`validation` lists requirements a setting value must meet. Wodby refuses a value that does not meet them when it is
saved, and lists every unmet requirement in the error. An empty value is not checked; use `required` for that.

- `minLength`: optional minimum number of characters.
- `maxLength`: optional maximum number of characters.
- `rules`: optional list of requirements. Each item has:
  - `regex`: required regular expression in [RE2 syntax](https://github.com/google/re2/wiki/Syntax). It must match
    somewhere in the value; anchor it with `^` and `$` to match the whole value.
  - `message`: required text shown when the value does not match, for example `Include a digit.`

RE2 has no lookahead, so write a requirement such as "contains a digit and a special character" as separate rules.
A setting with `from` cannot define `validation`, and a `default` must meet the setting's own requirements.

Add requirements only for values the service cannot run with. An app service whose stored value does not meet them
reports a configuration problem until the value is changed.

Example:

```yaml
settings:
  - name: admin-password
    title: Admin password
    var: ADMIN_PASSWORD
    required: true
    secret: true
    validation:
      minLength: 24
      rules:
        - regex: '[A-Z]'
          message: Include an uppercase letter.
        - regex: '[a-z]'
          message: Include a lowercase letter.
        - regex: '[0-9]'
          message: Include a digit.
        - regex: '[^A-Za-z0-9]'
          message: Include a special character.
```

### `imports`

Type: `array`.

Service import definitions.

Each item supports:

- `name`: required import name.
- `title`: required import title.
- `volume`: required target volume name.
- `extensions`: required supported file extensions.
- `destination`: destination path for unpacking files.
- `init`: init-volume import settings.
- `args`: optional arguments.
- `command`: optional command override.

`imports[].destination` can use `{{import_pvc_uid}}`.

`imports[].init` supports:

- `mount`: required mount path.
- `env`: optional environment variables for the import.

### `tokens`

Type: `array`.

Service tokens. Each token must define either a fixed value or a generated value. Stack-wide and stack-service tokens
can override service tokens with the same name and environment type. A service can declare at most 50 tokens.

Each item supports:

- `name`: required token name. Names that start with `wodby_` are reserved; see
  [token names](../apps/tokens.md#token-names).
- `value`: fixed token value.
- `generate.regex`: regex used to generate the value.
- `secret`: optional boolean for fixed-value tokens.
- `envType`: optional environment type filter.

Generated tokens are always treated as secrets. Exactly one of `value` or `generate.regex` must be set.

### `keys`

Type: `array`.

Stable asymmetric key pairs generated for an app service. Use these for application signing protocols such as OpenID
Connect; use `certs` instead when the application needs an X.509 certificate or CA bundle. A service can declare at
most 5 keys.

Each item supports:

- `name`: required key name. It must follow the [general Kubernetes name rules](../naming.md#general-kubernetes-names).
- `type`: required key type. The supported value is `rsa`.
- `length`: required key length. Supported values are `2048`, `3072`, and `4096`.

Wodby generates a named key once per app service. The private key is encoded as PKCS#8 PEM and stored as an encrypted
secret; the public key is encoded as PKIX PEM. Ordinary deployments and service or stack upgrades preserve the pair.
Changing the type or length of an existing named key fails deployment instead of rotating it. Key rotation is not
supported.

```yaml
keys:
  - name: app-signing
    type: rsa
    length: 4096

env:
  - name: APP_SIGNING_PRIVATE_KEY
    value: "{{keys.app-signing.privateKeyBase64}}"
    secret: true
  - name: APP_SIGNING_PUBLIC_KEY
    value: "{{keys.app-signing.publicKeyBase64}}"
```

Reference generated material with these owner-only tokens:

- `keys.[name].privateKey`
- `keys.[name].privateKeyBase64`
- `keys.[name].publicKey`
- `keys.[name].publicKeyBase64`
- `keys.[name].fingerprint`

The `Base64` variants encode the complete PEM value. The fingerprint is the unpadded base64url-encoded SHA-256 digest
of the PKIX public-key DER. Key tokens resolve only for the app service that owns the key, and the `keys` namespace is
not available through service links. An environment variable that exposes `privateKey` or `privateKeyBase64` must set
`secret: true`.

### `actions`

Type: `array`.

Service actions.

Each item supports:

- `name`: required action name.
- `title`: required action title.
- `args`: required argument list.
- `command`: optional command override.
- `type`: required action type.
- `workload`: optional workload name. If omitted, Wodby targets the primary workload.
- `boilerplate`: optional build boilerplate name filter for `pre_deploy`, `post_deploy` and `post_deploy_once` actions.
- `depends`: optional list of actions that must run first.
- `timeoutSeconds`: optional limit on how long the action may run, from `1` to `3600` seconds. Without it, an action is
  stopped after 5 minutes and its deployment or task fails. Set it for slow actions such as a first install.

The legacy `template` action filter remains supported for existing manifests but is deprecated. Use `boilerplate` for
new and updated manifests.

Allowed `type` values:

- `button`: user-runnable action shown on the app service's `Actions` tab
- `output`: user-runnable action shown on the app service's `Actions` tab; output is available through the task logs
- `post_upgrade`: runs after an app environment is upgraded to a new stack revision
- `pre_deploy`: runs on every deployment, before the new version of the service is installed; see
  [`pre_deploy`](operations.md#pre_deploy)
- `post_deploy`
- `post_deploy_once`
- `empty`: no-op placeholder action, not user-runnable

### `backups`

Type: `array`.

Service backup definitions.

Each item supports:

- `name`: required backup name.
- `title`: required backup title.
- `upload`: required upload settings.
- `create`: optional action-based backup creation settings.
- `stream`: optional streamed action settings.

`backups[].create` supports:

- `args`: required argument list when `create` is used.

`backups[].stream` supports:

- `args`: required producer argument list.
- `command`: optional producer command override.
- `optionVersions`: required, non-empty list of unique service option versions whose images implement the streaming
  action.

A streamed backup must also define `create`, `upload.filepath`, and `upload.extension`. Wodby uses those definitions as
the staged fallback for historical service revisions and versions omitted from `optionVersions`. Every
`optionVersions` entry must match a version declared under the service's top-level `options` section.

`backups[].upload` supports:

- `filepath`: file to upload for action-based backups.
- `extension`: uploaded file extension for action-based backups.
- `dir`: directory to archive for simple file backups.
- `gzip`: optional gzip compression for simple file backups.

### `helm`

Type: `object`.

Helm integration for the service. Non-external services normally define `helm` unless they inherit it from `from`.

The object supports:

- `name`: required chart source name.
- `source`: optional Helm repository or OCI source URL.
- `chart`: required chart name.
- `version`: required chart version.
- `imagePullSecrets`: optional Helm value path for image pull secrets. Defaults to `image.pullSecrets`.
- `valueMappings`: optional paths for Wodby-managed app-service values. Omitted mappings use the documented defaults.
- `crds`: optional CRD file list.
- `crdCharts`: optional list of separate CRD charts. Each entry requires `name`, `chart`, and `version`, and can include
  `source` and `values` using the same value-entry format as `helm.values`. Available only to infrastructure services
  and capability-providing operators. See [CRD charts](helm.md#crd-charts).
- `values`: optional extra Helm values. `helm.values[].value` can use [built-in runtime tokens](../apps/tokens.md)
  and service-defined tokens.

Workload- and container-specific Helm mappings are defined under `workloads[].helm` and
`workloads[].containers[].helm`.

When a service is imported, Wodby validates configured Helm value paths against the chart and checks that the chart
renders Wodby-managed application names, replicas, and service-account values. See
[Service Helm Integration](helm.md#wodby-managed-value-mappings).

#### `helm.valueMappings`

Type: `object`.

Maps Wodby-managed app-service settings to chart-specific Helm value paths. The object and all its properties are
optional. An omitted property uses its default.

The object supports:

- `replicas`: replica-count path. When omitted, Wodby writes both `replicas` and `replicaCount`. When configured, only
  the configured path is written.
- `nameOverride`: application-name override path. Defaults to `nameOverride` for every service type except
  `infrastructure` and `operator`; those controller-oriented types opt in by mapping this property explicitly. Wodby
  uses the stack-local app-service name and verifies it reaches `app.kubernetes.io/name` in workload labels and
  selectors.
- `disableNameOverride`: disable managed application-name injection and validation for a third-party workload chart
  that does not implement the `nameOverride` label contract. It cannot be combined with `nameOverride`.
- `fullnameOverride`: resource-name override path. Defaults to `fullnameOverride`.
- `serviceAccountName`: Kubernetes service-account name path. Defaults to `serviceAccountName`.
- `serviceAccountCreate`: optional chart-owned service-account creation path. Wodby sets it to `false` when it supplies
  an annotated service account. There is no default because not every chart creates an account.
- `strategy`: rollout-strategy path. Defaults to `strategy` for a Deployment and `updateStrategy` for a StatefulSet or
  DaemonSet.
- `minReady`: minimum-ready-seconds path. Defaults to `minReadySeconds`.
- `progressDeadline`: Deployment progress-deadline-seconds path. Defaults to `progressDeadlineSeconds`.
- `shutdownGracePeriod`: pod termination-grace-period-seconds path. Defaults to `terminationGracePeriodSeconds`.

`serviceAccountName` must be explicit for service revisions that can use workload identity for an external database.
If the chart creates the named account, `serviceAccountCreate` is required as well.

`valueMappings` has no autoscaling paths. Wodby manages autoscaling and passes the ordinary replica value to the chart.

Deployment mappings at this level apply only to a service with one workload. Charts with multiple workloads define
these mappings under `workloads[].helm`. Wodby writes only deployment fields that have an effective configured value;
unset fields remain controlled by the chart. See [Deployment value mappings](helm.md#deployment-value-mappings).

Example:

```yaml
helm:
  name: wodby
  source: oci://registry-1.docker.io/wodby/ruby
  chart: oci://registry-1.docker.io/wodby/ruby
  version: 0.1.1
  valueMappings:
    serviceAccountName: serviceAccount.name
```

For the deployment contract, defaults, and import-time rendering checks, see
[Service Helm Integration](helm.md#wodby-managed-value-mappings).

### `certs`

Type: `array`.

Self-signed certificates generated for the service. A service can declare at most 5 certificates.

Each item supports:

- `name`: required certificate name.
- `days`: required lifetime in days. Allowed range: `365` to `36500`.
- `dns`: optional subject names. At most 10 names, each up to 253 characters.
- `key`: required key configuration.
- `helm`: required Helm mapping for the generated certificate.

`certs[].key` supports:

- `type`: required key type. Allowed value: `rsa`.
- `length`: required key length. Allowed values: `2048`, `4096`.

`certs[].helm` supports:

- `cert`: Helm value path for the certificate.
- `key`: Helm value path for the private key.
- `ca`: Helm value path for the CA certificate.

### `configs`

Type: `array`.

Service config files.

Each item supports:

- `name`: required config name. It must follow the [general Kubernetes name rules](../naming.md#general-kubernetes-names).
- `title`: optional config title.
- `config`: optional relative repository path to default config content. The file must exist.
- `configContent`: optional inline default config content.
- `default`: optional external default source. Currently, image-backed defaults are supported.
- `helm`: optional Helm value path that receives the resolved config content. Use this when the chart manages the
  ConfigMap or Secret for the config itself.
- `filepath`: optional mount path in the container. Wodby creates a ConfigMap and mounts it at this path.
- `filename`: optional filename to create in a ConfigMap without mounting it. Use this when the chart expects an
  existing ConfigMap name and mounts it on its own.
- `processTokens`: optional boolean. When `true`, Wodby resolves template tokens inside the effective config content
  before passing it to Helm or creating the ConfigMap. This is useful for generated configs such as Alloy or
  Prometheus agent configs. See [app tokens](../apps/tokens.md) for the public built-in token list. Leave it disabled
  for literal templates that use their own `{{ ... }}` syntax.
- `version`: optional service version this config applies to. Configs can repeat the same `name` for different
  versions. An exact version entry overrides the unversioned config with the same name; otherwise the unversioned
  config is used as the fallback.

Each config must specify at least one default with `config`, `configContent`, or `default`. Do not specify both `config`
and `configContent`. A content or file default can be present alongside `default`.

`default` supports:

- `source`: required default source. Currently supported value: `image`.
- `filepath`: required absolute path to the source file inside the image.
- `workload`: optional workload containing the source image.
- `container`: optional container containing the source image.

Set `workload` and `container` together when the source is not the primary container. If both are omitted, Wodby uses
the primary workload's first container. The top-level `filepath` is still the destination where an override is mounted;
it can differ from `default.filepath`. Wodby resolves the declared file for every service option while importing or
updating the service revision. If an image or file cannot be resolved, that import or update fails.

For a new config, specify exactly one delivery target with either `helm`, `filepath`, or `filename`. When overriding a
config inherited from `from`, you can reuse the existing target and only replace what you need. The combination of
`name` and `version` must be unique, including at most one unversioned fallback for each name.

For example, this displays the matching default from every Nginx option image and mounts an override at the same path
only when one exists:

```yaml
configs:
- name: main
  title: Main
  filepath: /etc/gotpl/config/nginx.conf.tmpl
  default:
    source: image
    filepath: /etc/gotpl/config/nginx.conf.tmpl
```

The same unversioned entry is resolved independently for every service option, so different image content alone does
not require version-specific config entries. Add an exact `version` entry only when that version uses a different
source path, source container, delivery target, or other manifest behavior:

```yaml
configs:
- name: main
  title: Main
  filepath: /etc/gotpl/default.vcl.tmpl
  default:
    source: image
    filepath: /etc/gotpl/default.vcl.tmpl
- name: main
  title: Main
  version: '6.0'
  filepath: /etc/gotpl/default.vcl.tmpl
  default:
    source: image
    filepath: /etc/gotpl/default.vcl.6.tmpl
```

Stack and app overrides use `name` as the logical config identity, so an override continues to apply when the service
changes versions. The selected manifest entry supplies the version-appropriate default and delivery settings.

Config delivery modes:

- `helm`: Wodby passes the resolved config content into a Helm value. Use this when the chart itself creates and mounts
  the ConfigMap or Secret.
- `filepath`: Wodby creates a ConfigMap and mounts the file into the container at the given path.
- `filename`: Wodby creates a ConfigMap entry but does not mount it. Use this when the chart expects the name of an
  existing ConfigMap and mounts it on its own.

### `cron`

Type: `array`.

Service cron schedules.

Each item supports:

- `name`: required schedule name.
- `title`: required schedule title.
- `command`: required command.
- `schedule`: required schedule string.

Use standard five-field crontab syntax such as `0 * * * *`. Cron schedules cannot run more often than once per hour.

### `annotations`

Type: `array`.

Service annotations. They are Kubernetes resource annotations where the service template maps annotations into Helm values. They are separate from [app endpoint route settings](../apps/endpoints.md#route-settings).

Each item supports:

- `name`: required annotation name.
- `value`: required annotation value.
- `envType`: optional environment type filter.

### `database`

Type: `object`.

Database configuration for services of type `db`.

The object supports:

- `type`: required database type name.
- `kind`: required database family.
- `port`: database port. Required for non-external database services.
- `ssl`: optional boolean.
- `root`: optional admin credentials.
- `db`: required database definition.
- `user`: required user definition.
- `charsets`: charset list. Required for non-external database services.

Allowed `kind` values:

- `mysql`
- `mariadb`
- `postgres`
- `sqlserver`
- `oracle`

`database.root` supports:

- `username`
- `password`

`database.db` supports:

- `name`: required database name.
- `charset`: required default charset.
- `collation`: required default collation.
- `actions`: optional database management actions.

`database.user` supports:

- `name`: required user name.
- `password`: required user password.
- `actions`: optional user management actions.

`database.db.actions` supports:

- `create.args`
- `drop.args`

`database.user.actions` supports:

- `create.args`
- `drop.args`
- `grant.args`
- `revoke.args`

`database.charsets[]` supports:

- `name`: required charset name.
- `title`: required charset title.
- `collation`: required collation.
- `default`: optional boolean.

### `derivatives`

Type: `array`.

Derivative services created from the main service.

Each item supports:

- `name`: required derivative service name.
- `previousNames`: optional names the derivative had in earlier versions of the service. See
  [Rename a derivative](derivatives.md#rename-a-derivative).
- `title`: required derivative title.
- `icon`: optional icon.
- `type`: required derivative service type.
- `args`: required container args.
- `default`: optional boolean.
- `required`: optional boolean.
- `env`: optional environment variables.
- `endpoints`: optional endpoint overrides.
- `resources`: optional resource defaults for the main container when this derivative runs. See
  [Resources object](#resources-object).
- `helm`: optional Helm values.

Derivative names must start with the parent service name followed by a dash and must follow the [Kubernetes service name rules](../naming.md#kubernetes-service-names). For example, derivatives of `php` should use names like `php-sshd`.

When a service inherits from another service with `from`, inherited derivative names are rewritten to use the child
service name as the prefix. For example, if `drupal11-php` inherits from `php`, the inherited `php-sshd` derivative is
named `drupal11-php-sshd`.

Each `derivatives[].endpoints[]` item uses the same structure as `endpoints[]`.

`derivatives[].helm` supports:

- `values`: optional Helm values.
