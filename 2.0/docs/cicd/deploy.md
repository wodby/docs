---
description: Deploy pushed images from CI with wodby ci deploy, review the deployment history of an app environment, and run pre- and post-deployment scripts.
---

# Continuous deployments

This page covers deployments triggered by CI. For more information about deployments in general see [app deploys](../apps/deploys.md).

Use `wodby ci deploy [SERVICE]...` to deploy previously pushed images. If you do not specify services, Wodby deploys all services with pushed images from the current build.

Each CI deployment is associated with the Wodby build created during `wodby ci init`. You can review the deployment
history, including failed deployments, from `Apps > [App] > [Environment] > CI/CD > Deploys`.

If a service being deployed is missing a required setting, `wodby ci deploy` fails with an error that names the
missing settings, and nothing is deployed. Set them in the app service settings and rerun the CI job. See
[app deploys](../apps/deploys.md) for details.

CI-triggered deployments use the same [rollback behavior](../apps/deploys.md#deployment-rollback) as manual deployments.

## Pre-deployment scripts

If the build contains `.wodby/pre-deployment.yml`, Wodby runs those jobs as part of the deployment, before the new
build rolls out. If a job fails, the deployment fails and the previous version keeps serving. `--skip-post-deploy`
does not skip them. See [Pre-deployment scripts](../apps/deploys.md#pre-deployment-scripts).

## Post-deployment scripts

If the build contains `.wodby/post-deployment.yml`, Wodby runs those jobs in a separate task after the application
rollout completes. Pass `--skip-post-deploy` to `wodby ci deploy` when you want to skip them for a specific deployment.

No later rollout runs between a deployment's rollout and its post-deployment scripts. If the rollout fails or is
canceled, the scripts do not run and the post-deployment status is `not run`.

A post-deployment failure does not change the successful deployment or app status and does not trigger rollback.
Deployment details show a separate post-deployment warning and task log. You can retry only the failed
post-deployment task without redeploying the application.

`wodby ci deploy` records the build with pushed images as deployable and returns without waiting for the rollout or
post-deployment task. The deployment can remain `Awaiting` while other selected builds finish or the cluster completes
infrastructure maintenance. When all inputs are ready, its normal deployment task becomes `Queued` until execution
capacity is available. Eligible independent partial deployments can roll out concurrently; conflicting deployments and
deployments with pre- or post-deployment scripts remain ordered. See
[Deployment readiness and queueing](../apps/deploys.md#deployment-readiness-and-queueing) and
[parallel partial deployments](../apps/deploys.md#parallel-partial-deployments).

Operational CLI commands that stream deployment logs or explicitly wait for a deployment follow both tasks and return
a non-zero exit code when the post-deployment task fails. The error identifies that the rollout completed successfully
and the failure came from post-deployment scripts.
