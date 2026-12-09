---
description: Update a Wodby stack by moving to new service revisions, updating from Git or syncing with its origin, then publish the draft and upgrade apps.
---

# Stack updates

Stacks are versioned. Dashboard-managed stack configuration edits create or update an unpublished draft revision first.
The currently published revision remains active for running app environments until you publish the draft.
Manual stack service revision updates also create or update an unpublished draft. Git updates, sync with origin, and
automatic stack updates create a new published stack revision directly after the update task succeeds.

When a new revision is published, from a draft or by a stack update, app environments with
[auto-upgrade](../apps/stack.md#auto-upgrade) enabled move to it during their upgrade time window. Other app
environments keep their current revision until you upgrade them.

There are several common update paths.

## Update stack service revisions

Use this when the stack should keep the same stack definition but move included services to newer service revisions.

Open `Stacks`, select the stack, and go to `Operations`. Owned stacks show a `Service update` card with the available
updates and actions to update all eligible services.

When updates are available, the card lists the affected services and shows the current and latest service revision
versions. When every unpinned service already uses the latest available service revision, the card shows an `Up to date`
tag and the update button is disabled.

When a service's update fixes vulnerabilities known or likely to be exploited in the images the stack uses now, update
that service first. See
[Stack updates that fix vulnerabilities](../apps/vulnerability-scanning.md#stack-updates-that-fix-vulnerabilities).

Select `Ignore this version` on an update row when that exact target revision should not be used by this stack. Confirming
the action removes it from the update suggestions and prevents service revision auto-update from selecting it. Ignoring
does not create a stack draft or change running app environments. If the service later publishes another revision, that
new revision is suggested again even when it has the same visible version label.

An ignore applies to the named root stack service and its derivatives. If a stack includes the same underlying service
under another root name, that other inclusion keeps its own update choice. Ignore choices are not copied when you create
a new stack from an existing one.

Select `Show changelog` to review published release notes before updating. For semantic-version updates, the changelog
includes stable release tags after the current version through the target version and groups them by service. For other
version formats, Wodby can show the target tag's notes when the service is tag-backed. Release notes come from the Git
provider, so services without published tag or release descriptions show that no release notes were found.

When a service used by the stack has a newer service revision, Wodby can update the stack services in a new or existing
draft. Review the task warnings and publish the draft when it is ready.

This is also the path to refresh service option metadata used for EOL review. If a stack shows an `EOL` flag, update the
stack services to the latest service revisions before checking exact EOL dates or selecting newly available non-EOL
versions.

This update keeps stack service names and valid stack-level configuration. It is intended for service-template changes
inside services that are already part of the stack, such as newer images, Helm changes, added settings, added configs,
added links, new resource defaults, or new cron definitions.

If a stack-level override no longer matches the new service revision, Wodby may remove the invalid override while keeping
the rest of the stack configuration. For example, a config override can be removed if the service no longer defines that
config, a cron override can be removed if it targets a workload that no longer exists, or an integration can be removed if
the linked integration no longer satisfies the service requirements.

When Wodby chooses a safe fallback during the update, the update task can finish with warnings. Open the task logs to
review what changed. Warnings can include removed invalid overrides or derivative stack services created with a fallback
name because the expected name was already taken.

If a new service revision introduces a required link, Wodby preserves any existing compatible target but does not guess
a new one. A missing or incompatible target remains an unresolved draft issue and blocks publication. Configure the
link target on the affected stack service, then publish the draft. If a required link already selects a compatible
disabled stack service, Wodby enables that target and its required dependencies automatically.

This workflow can be used for dashboard-managed and Git-backed stacks. For Git-backed stacks, it does not fetch the
stack repository or apply `stack.yml` changes. Use `Update from Git` when the stack manifest itself changed, or when you
want to change a pinned/versioned service reference from Git.

## Auto-update stack service revisions

Use this for stacks that should follow newer service revisions without a manual stack update step.

When auto-update is enabled for stack service revisions, Wodby can create a new stack revision after a service used by
the stack gets a newer revision. A service revision that would introduce an unresolved required link is skipped and the
update outcome reports why. Other safe service revision updates can continue in the same run.

Automatic updates preserve compatible link mappings and remove invalid optional mappings. When an existing
compatible mapping becomes required, its target and required dependencies are enabled automatically. Wodby never
chooses a target for a missing required mapping.

For custom stacks, auto-update is disabled by default. Git-backed stacks can use this setting for service revision
updates; Wodby updates the stack services in a new stack revision without fetching the stack repository.

In the dashboard, open `Stacks`, select the stack, and go to `Operations`. Service revision automation is configured in
the `Services auto update` card. For Git-backed stacks, this card is shown separately from `Auto update from git`, which
controls Git imports.

Wodby catalog stacks added from the catalog enable this setting by default unless you turn off `Services auto update`
in the `Add stack` form. Their default policy updates stateless services only, uses semantic-version mode, allows patch
and minor updates, and disables major updates.

Pinned stack services are skipped by manual and automatic service revision updates. They do not make the stack
`Outdated`. Pin a stack service when it should stay on its current service revision until you explicitly unpin it or
update the stack from Git with a different service reference.

A stack service that `stack.yml` pins with [`serviceRevPinned`](template.md#servicesservicerevpinned) and an unversioned
`service` reference keeps its current service revision when the stack is updated from Git or from a stack template.
Remove the pin, or use a versioned reference such as `php:8.3`, to change it.

Disabled stack services are still considered by manual and automatic service revision updates. If a disabled service
should stay on its current service revision, pin it. To skip only the update currently being offered, use `Ignore this
version` in the `Service update` card instead.

The stack auto-update policy controls which service revision changes are allowed. Choose the service update scope and
one version mode: semantic-version updates, non-semver updates, or revision updates.

| Option | Effect |
| --- | --- |
| Update stateless only | Update only services whose target manifests have no database, StatefulSet workloads, or owned persistent volumes. |
| Patches for stateful | Update stateless services as the policy allows, and services that keep data only to a newer patch release of the version they run, when the policy allows patch updates. In revision mode, services that keep data move only to a new revision of the same version. Services that keep data and use non-semver versions are not updated. |
| Update all services | Allow stateful and stateless services. Use this only when the stack can accept automatic stateful-service changes. |
| Semantic-version updates | Update only when the target service version is a stable semantic version. If the current service version is also semantic-version compatible, the target must be newer. If the current version is not semantic-version compatible, Wodby allows the first move to a stable semantic-version target. |
| Non-semver updates | Update only when the target service version is non-empty, non-semver, and different from the current service version. |
| Revision updates | Update whenever the target service revision changed, even when the service version string stayed the same. |
| Allow patch, minor, or major versions | In semantic-version mode, limit updates by version segment. |

By default, the saved policy allows patch and minor semantic-version updates for stateless services. It does not allow
major version updates or non-semver version changes unless you enable those options. When you enable service revision
auto-update for a Git-backed stack in the dashboard, `Update stateless only` is selected by default; review the scope
before saving if the stack can accept automatic stateful-service changes.

For the `Update stateless only` scope, a service that mounts storage from another service is not treated as the storage
owner. Volumes that borrow storage with `from` or delegate storage to a linked storage service with `shared` and `link`
can still be updated under the stateless-only policy.

Use revision mode for services imported from a branch, such as `main`, when each service revision may keep the same
service version string.

## Update from Git

Use this for stacks imported from a Git repository.

Open `Stacks`, select the stack, and go to `Operations`. Git-backed stacks show an `Update from Git` card with the
current repository, ref type, and Git ref. Select the Git tag or branch to import and click `Update`.

Wodby imports the stack definition from the selected Git ref, finds the same stack by name, and creates a new stack
revision from the updated `stack.yml`.

If an updated service revision adds a required link, `stack.yml` must include a compatible target for that link. Git
updates fail instead of selecting a target or publishing an unresolved revision.

Use this workflow when the stack manifest itself changed in Git, for example when services were added or removed,
stack-level defaults changed, or stack service configuration changed.

The update form is available only on the latest stack revision. Older stack revisions can be viewed, but they cannot be
updated from Git.

### Service versions on updates from Git

An update from Git decides what happens to existing stack services that `stack.yml` names without a version, such as
`service: mariadb`:

- **Automatic updates**, which run when the repository gets new commits or tags, follow `Service versions` in the
  `Git auto update settings` card on `Operations`. The default is `Use service auto update settings`.
- **Manual updates** move these stack services to the service's latest version, including major versions. This
  covers the `Update from Git` form, the API, and updating every stack and service that uses the same repository. The
  `Update from Git` form has its own `Service versions` choice for that one update.

| Option | What the update does with existing stack services |
| --- | --- |
| Always update to latest | Moves them to the service's latest version, including major versions. |
| Use service auto update settings | Moves them only when `Services auto update` is enabled and its policy allows the update, for example `Update stateless only` or no major updates. Otherwise they keep their version. |
| Do not update services | Keeps their current versions. |

In every mode:

- a versioned reference such as `php:8.3` selects that version;
- a stack service pinned with [`serviceRevPinned`](template.md#servicesservicerevpinned) keeps its version;
- a stack service that is new in `stack.yml` uses the latest version;
- a stack service whose `stack.yml` configuration needs a newer version, for example an option, volume, or link that
  only the newer version has, moves to that version.

The update task log lists the stack services it kept and the ones it moved anyway, with the reason.

## Delete a Git-backed stack

Open `Stacks`, select the stack, and go to `Edit`. Git-backed stacks show the delete action on the `Edit` tab, not on
the `Operations` tab. The delete action is available only on the latest stack revision.

## Auto-update from Git

Git-backed stacks can be updated automatically when a supported Git provider sends a push event for the stack source.
Auto-update works like a manual `Update from Git`, but it is started by the push event instead of a dashboard action.

In the dashboard, Git auto-update settings for stacks are shown in `Operations > Auto update from git`. Keep them
separate from `Services auto update`: Git auto-update imports the stack manifest from Git, while service revision
auto-update keeps the current stack revision definition and updates eligible stack service revision references.

The auto-update settings decide which push events are allowed:

- Branch updates run only when the pushed branch matches the stack's tracked Git ref.
- Tag updates run only when the stack currently tracks a valid semantic-version tag and the pushed tag is a newer
  semantic version.
- Tag updates can be limited to patch, minor, or major version changes.
- Commit-pinned stacks are not auto-updated.

When auto-update is enabled, choose either branch updates or semantic-version tag updates. Semantic-version tag updates
can be enabled only when the stack currently tracks a valid semantic-version Git tag.

New Git-backed catalog stacks default to auto-update enabled. Branch-based stacks follow the tracked branch. Tag-based
stacks follow newer semantic-version tags, with patch and minor updates allowed by default and major updates disabled.
Custom Git-backed stacks can use the same settings when they should follow their source repository automatically.

Auto-update is skipped while a stack is already updating, while another stack update task is active, or while the stack
has an unpublished draft. Resolve the draft first, then run the update again or wait for the next matching push event.

## Sync with origin

A copied catalog stack keeps a reference to the origin stack revision it was copied from or last synced to. Syncing with
origin creates a new stack revision that brings in what changed in the origin since then.

Open `Stacks`, select the copied stack, and go to `Operations`. If the stack has an origin, the `Sync with origin stack`
card appears with a `Sync with origin` button.

### How sync merges changes

Sync applies what changed in the origin since your stack was copied or last synced, item by item. Items include stack services, their settings, options, volumes, tokens, environment variables, Helm
values, configs, cron schedules, annotations, links, resources, and fields such as the title or replicas.

- What you left unchanged follows the origin: new items are added, changed values are updated, and items the origin
  removed are removed.
- What you changed in your stack keeps your value. When the origin changed the same item, the sync task log lists it
  under `Kept this stack's own changes`.
- What you removed from your stack stays removed.
- A stack service that the origin removed is deleted only when you didn't change it in your stack and none of your app
  environments turned it on. Otherwise it is kept, and the task log says why.
- If the stack ends up without a main HTTP service, Wodby picks the first stack service whose main endpoint exposes a
  public HTTP port.

Each stack service keeps its own service version. The service revision, pin, build source, update schedule,
integrations, and SSH keys of a stack service are never taken from the origin.

### Service updates during sync

When the origin moved a stack service to a newer service version and configured something only that version has, such as
a new option, volume, or link, your stack service has to move to the same version to take the change. Sync updates only
the stack services that need it, to the service version the origin uses, and lists them before it runs.

Sync never updates a pinned stack service or a service version your stack ignores, and never moves a stack service to an
older version. If such a stack service blocks the sync, the sync stops and names it. Update it yourself, or unpin it, and
then sync again.

### Preview and confirm

Selecting `Sync with origin` first shows a preview of what the sync would do with the chosen options:

- the stack services it has to update, with the current and target service versions and what needs the newer version;
- the changes it would make, as its task log will list them;
- the reason the sync can't run, if it can't.

Nothing changes until you confirm. When the preview lists stack services to update, confirm with `Update services and
sync`. When your stack already follows the latest origin revision, the sync runs without a preview.

### Delete what the origin doesn't have

The sync form also has options for cases where you want your stack to become closer to the origin. Each option deletes
items that the origin doesn't have, including items you added or changed yourself:

| Dashboard option | Effect |
| --- | --- |
| Origin Helm values only | Delete stack-level Helm values that do not exist in the origin. |
| Origin env vars only | Delete stack-level environment variables that do not exist in the origin. |
| Origin tokens only | Delete stack-level tokens that do not exist in the origin. |
| Origin annotations only | Delete stack-level annotations that do not exist in the origin. |
| Origin services only | Delete stack services that do not exist in the origin. |
| Origin service config only | For services that exist in both stacks, delete service-level configuration entries that do not exist in the origin. |

Use the deletion options only when you are comfortable removing local stack customizations that are no longer present in
the origin.

Sync enables explicitly configured required-link targets and does not publish a revision with a missing or
incompatible required link.

## Auto-sync with origin

Use this for copied catalog stacks that should follow their origin stack automatically.

When origin auto-sync is enabled, Wodby can create a new stack revision after the origin stack publishes a new
revision.

When you add a Wodby catalog stack, the `Add stack` form shows `Auto sync with origin` enabled by default. Turning that
switch off creates the stack with origin auto-sync disabled. When enabled by default, origin auto-sync uses
semantic-version mode with patch and minor updates allowed, major updates disabled, and no deletion options. Origin
auto-sync is available only for stacks that have an origin stack revision and are not Git-backed.

In the dashboard, origin auto-sync settings are shown in the `Auto sync with origin stack` card next to
`Services auto update`.

The origin version policy controls which origin revisions are allowed:

| Option | Effect |
| --- | --- |
| Semantic-version updates | Sync only when the target origin version is a stable semantic version. If the previously tracked origin version is also semantic-version compatible, the target must be newer. If the previously tracked version is not semantic-version compatible, Wodby allows the first move to a stable semantic-version target. |
| Non-semver updates | Sync only when the target origin version is non-empty, non-semver, and different from the previously tracked origin version. |
| Allow patch, minor, or major versions | In semantic-version mode, limit updates by version segment. |

The default origin auto-sync version policy uses semantic-version mode with patch and minor updates allowed and major
updates disabled. EOL status does not control origin auto-sync.

If the previously tracked origin version is not semantic-version compatible and the target origin version is semantic
version compatible, semantic-version mode allows the sync as the first move to a stable semantic-version target.
Non-semver mode still skips that change because it accepts only non-semver target versions.

Automatic sync merges changes the same way as a [manual sync](#how-sync-merges-changes). When the origin's changes need
a newer service version for some stack services, automatic sync updates them only if `Services auto update` is enabled
for your stack and its policy allows each update, for example `Update stateless only` or the allowed version changes.
Otherwise your stack keeps its current origin revision until you update those stack services or sync manually.

You can also configure origin auto-sync to delete items that no longer exist in the origin, including items you added
or changed yourself. The available auto-sync deletion options match manual sync:

| Auto-sync option | Effect |
| --- | --- |
| Keep only origin stack env vars | Delete stack-level environment variables that do not exist in the origin. |
| Keep only origin stack Helm values | Delete stack-level Helm values that do not exist in the origin. |
| Keep only origin stack tokens | Delete stack-level tokens that do not exist in the origin. |
| Keep only origin stack-level annotations | Delete stack-level annotations that do not exist in the origin. |
| Keep only origin stack services | Delete stack services that do not exist in the origin. |
| Keep only origin stack services configuration | For services that exist in both stacks, delete service-level configuration entries that do not exist in the origin. |

Use deletion options only when the copied stack should closely mirror the catalog origin. Leave them disabled when the
stack has local customizations that should survive catalog changes.

## Publish or discard a draft

After any stack configuration edit creates a draft, the stack shows an unpublished draft notice.

Use `Publish draft` when you are ready to release the draft as a real stack revision. Publishing is the point where app
environments using older stack revisions can become outdated.

Every required service link must have a compatible target before publication. A configured target is enabled
automatically when an enabled source requires it, but Wodby does not select missing targets. Resolve every required-link
issue on the affected stack service before retrying publication.

Use `Discard` to delete the draft and abandon the unpublished changes. After discard, the stack returns to its current
published revision and app environments are unaffected.

## App environment upgrades

After a draft is published as a new stack revision, app environments still run their current stack revision until you
upgrade them.

Open `Apps`, select the app, select an app environment, and go to `Stack > Operations`. See
[Application stack](../apps/stack.md#upgrade) for the app environment upgrade workflow, available upgrade settings,
selective deployment behavior, and the rules for repository post-deployment scripts.
