---
description: Every Wodby application is built from a stack. Learn how app environments move between stack revisions with manual upgrades and auto-upgrade.
---

# Application stack

```mermaid
flowchart TD
    subgraph App2["<div style='margin-top:10px; white-space: nowrap;'>Your app</div>"]
        subgraph group[ ]
            Dev["Dev environment"]
            Staging["Staging environment"]
            Prod["Production Environment"]
        end
        style group fill:none,stroke:none,stroke-width:0px
    end   

    subgraph Stack["<div style='margin-top:10px; margin-right: 60px; white-space: nowrap;'>App stack</div>"]
        subgraph group3[ ]
            Rev1["Revision #1"]
            Rev2["Revision #2"]
        end
        style group3 fill:none,stroke:none,stroke-width:0px            
    end
    
    Dev --> Rev1
    Staging --> Rev2
    Prod --> Rev2
```

Every application is built from a stack.

Think of a stack as the blueprint for the app:

- it defines the services the app uses
- it defines default configuration for those services
- each published stack change produces a new stack revision

All [app environments](environments.md) of the same app share the same stack, but they can run different stack revisions.

The usual model is one stack per application. When the stack changes, you upgrade environments revision by revision so environments can move forward at their own pace.

## Upgrade

When a new published stack revision is available, you can upgrade an app environment to it. Unpublished stack drafts are
not available for app upgrades and do not mark app environments as outdated.

Open `Apps`, select the app, select an app environment, and go to `Stack > Operations`. The `Manual stack upgrade` card
shows the current stack revision, stack version, and status. The status is `Outdated` when a newer stack revision is
available and `Up to date` when the environment already uses the latest revision.

When an upgrade is available, the card shows the target stack version and revision. Its `Service changes` table
identifies stack services that will be added, removed, or moved to another service revision. The table shows the current
and target service versions and revision numbers. Stack services that use the same service revision in both stack
revisions are omitted.

The `Upgrade` button is enabled only when the app environment is outdated. If the environment already uses the latest stack
revision, the button says `Stack is up to date`.

Wodby does not force every possible override during upgrade. Instead, the upgrade flow lets you decide which parts of the latest stack revision should replace the current app environment overrides.

Stack upgrades deploy only the app services affected by the target revision and the configuration changes applied during
the upgrade. Changes to a build-source service's build inputs or selected service revision require a new build.
Runtime-only changes reuse the last safely deployable build and redeploy that image without rebuilding it. Unaffected
services are omitted from the deployment.

When an affected build-source service reuses an existing build, Wodby skips that build's repository-defined
`.wodby/pre-deployment.yml` and `.wodby/post-deployment.yml` scripts. If the upgrade creates a new build, its
pre-deployment scripts run before the rollout and its post-deployment scripts run after the rollout succeeds. This skip does not apply to service-manifest `pre_deploy` and `post_deploy` actions. See
[Automated redeployments](deploys.md#automated-redeployments) for details.

The dashboard always upgrades to the latest stack revision. There is no revision selector in the upgrade form.

A [development workspace](workspaces.md#upgrade-the-stack) upgrades the same way, but the upgrade also stops its code
services, runs its setup again and restarts its SSH runner.

All upgrade options are disabled by default. This is a valid, non-destructive upgrade: Wodby adds configuration that
the new stack requires but preserves existing app environment choices where possible. Select `Show overrides
configuration` to review the options that let the stack replace those existing choices. The control stays collapsed
by default and shows how many options are selected.

### Deploy without rebuilding

By default, an upgrade builds the services whose build inputs or service revision changed before deploying them. To
deploy the new stack configuration now and let a later build pick up the image changes, clear `Rebuild affected services
before deploying` and select `Upgrade`. The option is available only when `Deploy affected services after upgrade` is
selected. API clients set `rebuild` to `false` in the stack upgrade request.

Without the rebuild:

- Each of those services is deployed with its last successfully deployed build and is marked
  [`needs rebuild`](builds.md#needs-rebuild). Changes that need a new image, such as a new service version, take effect
  after the service's next build, for example the next push your CI builds.
- A service with no build to reuse, such as one the upgrade adds, is built as usual.
- As with any reused build, the build's `.wodby/post-deployment.yml` scripts are skipped.

### Review the upgrade changelog

Select `Show changelog` in the `Manual stack upgrade` card to load published release notes for service revision changes.
The changelog reflects the latest published stack revision, including one published after the page loaded.

For a newer semantic service version, the changelog includes stable release tags after the current version through the
target version. For same-version revision changes and other version formats, Wodby can show the target tag's notes when
the service is tag-backed. Added and removed services do not have release-note ranges. Release notes come from the Git
provider, so some updated services show that no published release notes were found.

The service-change table is not a complete configuration diff. A newer stack revision can change environment variables,
Helm values, links, resources, or other stack configuration without adding, removing, or changing a service revision.
When no service membership or revision changes are detected, the card and changelog call out that the revision may still
contain configuration changes.

## Auto-upgrade

An app environment can be configured to upgrade its stack automatically. With auto-upgrade enabled, Wodby moves the app
environment to the stack's latest published revision, however that revision was published: by an automatic stack
update, a manual stack update or sync, or a published draft.
This is an app environment setting, so production, staging, and development environments can use different behavior even when
they belong to the same app.

Auto-upgrade uses the same settings as the manual `Upgrade stack` form. The saved settings decide which app environment
overrides Wodby replaces with values from the latest stack revision.

Turning auto-upgrade on or off, or changing its settings, needs the `Upgrade`
[permission](../access-control.md#environment-permissions) in the environment, the same as upgrading the stack manually.

Automatic stack updates, such as Git-backed stack auto-updates, automatic stack service revision updates, and automatic
sync with origin, start auto-upgrades right away. Wodby also regularly checks for app environments with auto-upgrade
enabled that run an older revision, so revisions you publish yourself are applied too.

Use an [automation time window](../automation-time-windows.md) when an app environment should start automatic stack
upgrades only during selected hours.

The new app and new app environment forms enable auto-upgrade by default for development, staging, test, and feature
environments, and disable it by default for production environments. You can override this suggested value during
creation and change it later from the app environment stack settings. Enable auto-upgrade only where it is acceptable to
move to the latest stack revision without a manual review step. If the stack upgrade creates app services that need
extra configuration, Wodby records warnings and waits for you to finish the service configuration before deployment,
the same as a manual stack upgrade.

To control the rollout of a stack change yourself, disable auto-upgrade for the app environments you want to upgrade
manually, or keep the change in a draft until you are ready. Unpublished drafts are never applied.

During upgrade, Wodby matches existing app services to stack services by stack service name.

- If a matching stack service still exists, the app service is moved to the new stack revision and the upgrade settings below decide which app-level values are replaced.
- If a stack service was added, Wodby creates the missing app service during the upgrade.
- If a stack service was removed, the obsolete app service is deleted and removed from the cluster after the upgrade.

Wodby does not delete a customer route implicitly when its target disappears. If the target stack revision would
remove an app service, endpoint, or port still used by a custom route, the upgrade stops before committing. Retarget or
delete the listed route, then retry the upgrade. Changes that only rename the primary endpoint or primary port preserve
the existing target and do not require retargeting.

Service revision, title, type, icon, and required status are updated to match the new stack service. Required services
must remain enabled.

Wodby always reconciles structural requirements introduced by the target stack. This includes missing app services,
settings, configs, cron schedules, links, volumes, tokens, integrations, certificates, and generated keys. Existing
app environment choices are preserved unless an override option explicitly replaces them or preserving them would leave
an invalid service. The upgrade task logs both the changes it applies and the existing values it preserves.

An existing app service cannot silently change into an unrelated service or switch between a primary service and a
derivative during an upgrade. Wodby stops before committing such a change so the stack can be corrected. Renaming or
moving a derivative under another compatible parent is reconciled safely.

An upgrade also stops before changing anything when the new stack revision changes where a volume keeps its data, for
example when a service that mounted another service's files now has storage of its own, or the other way round. An
upgrade cannot move the data, and the service would see an empty or different volume. The error names the service and
the volume, and the environment keeps running on its current stack revision. To use the new revision, back up the
volume, create a new environment from the latest stack revision, and [import](imports.md) the backup into it. Automatic
upgrades stop with the same message.

New or updated app services may need app-specific configuration that cannot be selected safely at stack-upgrade time,
such as a build source, an external database, a compatible integration, or a required setting. This includes a required
setting without a default that a newer service version adds to an app service you already have. These gaps do not stop
the stack upgrade. Wodby records them as warnings on the upgrade task, creates or updates the app service, and waits for
you to finish the service configuration before deploying.

Required service links are structural rather than post-upgrade configuration. The upgrade stops without committing if
a required link is missing, has an incompatible target, or creates a dependency cycle. If the target is compatible but
disabled, Wodby enables it and its configured required-link dependencies automatically instead of leaving a broken app.

If a newly added service supports build boilerplates, Wodby uses the default build boilerplate automatically. If no
boilerplate is marked as default, the first boilerplate is used. If the default boilerplate cannot be applied, Wodby
records a warning and asks you to select the build source after the upgrade.

When a stack upgrade leaves unresolved service configuration, Wodby skips the automatic post-upgrade deployment.
Finish the reported configuration before deploying when possible. If you start a deployment before resolving the
issues, Wodby allows it to proceed and records the relevant issues as warnings in the deployment task.

### When changed services are deployed

`Deploy changed services` decides when auto-upgrade deploys the app services that a stack upgrade changes:

- `Right after the upgrade` (default): Wodby deploys the changed services as soon as the upgrade is applied.
- `With the next deployment`: Wodby applies the upgrade but does not deploy it. Your next deployment of a new build,
  for example from a CI push, also deploys the changed services that keep no data. Databases and other services that
  keep data are never deployed together with a code change: they wait for a deployment you start yourself.

With the next deployment, whatever is still waiting after the number of days set in `Deploy what still waits after`
(7 by default, 1 to 30) is deployed by the next automatic upgrade, inside the automation time window when one is set.
Later stack upgrades do not move this date. While changes wait, `Stack > Operations` shows the date, and the
auto-upgrade notification says that the changes were not deployed yet.

`Rebuild affected services before deploying` is selected by default. Clear it to keep running each changed service's
last deployed build until its next build, the same as a [manual upgrade without
rebuild](#deploy-without-rebuilding). A service whose runtime version the upgrade changes, for example from PHP 8.3 to
PHP 8.4, is still built before it is deployed.

### Update versions to default

By default, Wodby keeps existing app-service versions during upgrade. Enable `Versions` when you want top-level app
services to move to the default versions defined by the latest stack revision.

This does not stop the app service from moving to the latest service revision used by the stack. It controls the
app-service version option, such as the PHP, MariaDB, or Redis version selected for that service.

Use this when the latest stack revision changes an app service from an EOL default version to a supported default
version. If you want to choose a different supported version, upgrade the stack first and then edit the app service from
`Stack > App services`.

### Update replicas

When `Replicas` is enabled, Wodby updates app-service replica counts to match the latest stack revision.

Replicas are not applied to app services that remain disabled. If the same upgrade also enables a service through
`Enabled services`, replicas are applied after the service is enabled.

An exception applies when Wodby must enable a disabled app service to make it the main service. If that service has
zero replicas, Wodby restores the replica count from the target stack even when `Replicas` is disabled, so the
root technical route does not target a service with no running pods.

### Override resources

When enabled, Wodby updates resource requests and limits to the values from the latest stack revision.

If disabled, existing app-level resource values are kept. Stack-defined containers that had no resource values still
receive them.

### Override integrations

When enabled, Wodby replaces app-service integration selections with the defaults defined by the latest stack revision.
Selections that are no longer defined by the stack service are removed.

If disabled, existing app-service integration selections are kept. Wodby still adds a missing default integration when
the target service introduces a new integration requirement. For an integration that accepts one selection, an existing
compatible selection wins over the new default. For an integration that accepts multiple selections, Wodby adds any
missing defaults without removing other selections.

If no compatible integration can be selected, or a preserved selection is no longer compatible with the target
service, the service reports an integration configuration warning. Complete the integration selection before
deploying. Provider credentials generated for a newly attached integration are provisioned automatically and can be
retried safely if the provider is temporarily unavailable.

### Override enabled services

When enabled, Wodby aligns enabled and disabled services with the latest stack revision.

If disabled, existing app-service enabled or disabled state is kept for services that still exist in the stack. This
option does not keep obsolete app services when their stack service was removed.

The preserved state must still satisfy required-service and required-link rules. Required services cannot be disabled.
A required-link target may be disabled only while its source is also disabled. When an enabled source requires a
configured disabled target, Wodby enables the target even if `Enabled services` is disabled.

### Override service settings

When enabled, Wodby replaces service-setting values with the latest stack defaults.

New settings introduced by the service revision are created during upgrade. If disabled, existing app-level setting
values are kept unless the setting changes from a direct value to a linked value or back.

### Override links

When enabled, Wodby updates service links to the latest stack configuration and deletes app-service links that no longer
exist in the stack service.

If disabled, existing optional link targets and extra app-service links are kept. Missing links from the new stack are
still created. Required links are updated to the target stack mapping when necessary even when this option is disabled,
because an override cannot preserve a missing or obsolete required target. Link changes cannot create dependency cycles.

### Override tokens

When enabled, Wodby replaces app-service token definitions with the latest service and stack definitions. Tokens that
are no longer defined are removed.

When the same token name and environment type is defined in multiple places, Wodby applies service-defined tokens first,
then stack-wide tokens, then stack-service tokens.

If the resulting definition generates a token that already exists with the same name and environment type, Wodby keeps
its current generated value. Enabling this option therefore updates token definitions without implicitly rotating
generated credentials. New generated tokens receive a new value, while literal token values follow the latest
definition.

If disabled, existing tokens are left unchanged, and missing tokens introduced by the target service or stack are
added. This supplies new runtime requirements without replacing secrets that may have been intentionally customized for
one app environment.

### Override configs

When enabled, Wodby replaces app-service config overrides with the latest stack configuration.

New configs introduced by the service revision are created when the stack provides an override. Existing config
overrides are kept when this setting is disabled.

### Override cron schedules

New cron schedules introduced by the service or stack are created during upgrade, and schedules they no longer define
are removed. Cron schedules you created yourself are never changed.

When disabled, a cron schedule from the service or stack follows the latest definition in everything you have not
changed: its title, command, workload, schedule, environment type, and whether it is enabled. What you changed is
kept. For example, if you moved a nightly job to 3 AM and the service changes its command, the job gets the new command
and still runs at 3 AM.

When enabled, Wodby replaces your changes too, and every cron schedule from the service or stack matches the latest
service and stack configuration.

### Override volumes

The dashboard shows `May cause data loss` below the `Volumes` option.

When enabled, the upgrade deletes volumes, with their data, that the latest stack revision no longer uses:

- a volume that the service no longer defines;
- the volumes of an app service whose stack service the latest stack revision no longer has. The whole app service is
  deleted.

When disabled, an upgrade that would delete such a volume stops before changing anything and names the volumes. This
also applies to automatic upgrades, which fail with the same message. Back up anything you need, then upgrade with
`Volumes` enabled. An app service that was never deployed has no stored data, so it is removed without asking, and
volumes an app service only mounts from another service don't count.

When an upgrade would delete volumes, the `Manual stack upgrade` card shows a warning that lists them before you
upgrade.

New volumes introduced by the service revision are created during upgrade. Existing volume sizes are not changed for
running app environments.

Existing volume storage classes are also kept. A new volume uses the storage class that the environment's existing
volumes share when possible; otherwise it uses the cluster's single default class. The upgrade stops if Wodby cannot
read the cluster's storage classes or cannot choose one class unambiguously.
See [Application persistent storage](storage.md#changing-a-storage-class).

### Override main app service

When enabled, Wodby changes the main app service to match the latest stack revision. Wodby retargets the existing root
technical route to the new main app service's primary public HTTP endpoint while preserving the route's hostname,
certificate, settings, and canonical `Main` flag. A separate custom or technical `Main` route remains unchanged.

If this option is not selected and the current main app service can still own the root technical domain, it remains
main even when the target stack revision selects a different service.

Wodby applies the latest stack's main-service selection even when this option is not selected if the current main app
service cannot remain the technical-domain owner. This includes cases where it is removed, becomes external, no longer
exposes a public HTTP port on its main endpoint, or would be disabled by an enabled service override.

If this automatic fallback selects an app service that is currently disabled by an app-level override, Wodby enables
it even when `Enabled services` is disabled. Enabling it can increase billable app-service usage, so Wodby
performs the normal quota and billing checks before committing the upgrade.

## Related pages

- [Applications overview](index.md)
- [App environments](environments.md)
- [App services](services.md)
- [Stack updates](../stacks/updates.md)
