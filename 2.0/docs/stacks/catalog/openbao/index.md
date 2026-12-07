---
description: Deploy OpenBao, the open source, Vault-compatible secrets manager, on Wodby. Sign in as admin, store secrets in KV, and save snapshots.
---

# OpenBao stack guide

The Wodby OpenBao catalog stack runs [OpenBao](https://openbao.org/), the open source secrets manager forked from
HashiCorp Vault. Its API, the `bao` CLI and Vault client libraries work the same way as with Vault. The stack runs the
official OpenBao image as one server that stores its data on its own volume. The stack needs no repository. The current
composition is documented in [`wodby/stack-openbao`](https://github.com/wodby/stack-openbao).

| Service | What it does |
| --- | --- |
| OpenBao | Serves the web UI and the API, and stores secrets, policies and auth methods on its volume |

## Admin account

Set the **Admin password** in the OpenBao service's settings when you create the app. It is required and must have at
least 16 characters.

The first deployment sets up OpenBao with:

- an `admin` user with full access, signing in with the **Username** method
- a KV version 2 secrets engine at `secret/`

Open the app's main domain and go to `/ui/`. Choose the **Username** method and sign in as `admin` with the admin
password.

The setting is only used by the first deployment. Changing it later does not change the password. Change it in
OpenBao, for example with the CLI:

```bash
bao write auth/userpass/users/admin/password password='<new password>'
```

No root token is kept and no recovery keys are created. If you need a root token, generate one as the admin user and
revoke it after use.

### If the first deployment fails

If OpenBao can't finish its first setup, it refuses to start on the same data again, and the deployment keeps
failing. Nothing is stored yet: fix the cause, then delete the environment and create it again, so OpenBao starts
on an empty volume.

## Connect your applications

Applications in the same environment reach OpenBao at `http://<app service name>:8200`. Clients outside the cluster
use the app's HTTPS domain. Vault clients read the address from `VAULT_ADDR`, and the `bao` CLI also reads `BAO_ADDR`.

Don't give applications the admin user. Enable an auth method for them, such as AppRole or Kubernetes, with a policy
limited to the paths they read. API requests send the token as `X-Vault-Token` or `Authorization: Bearer`.

To use the CLI from your own computer, point it at the app's domain and sign in:

```bash
export BAO_ADDR=https://<your-domain>
bao login -method=userpass username=admin
bao kv put secret/my-app db_password='<password>'
```

In a [web terminal](../../../apps/web-terminal.md) on the OpenBao app service, the CLI already points at the local
server.

## Unsealing and the seal key

OpenBao unseals itself on every start with a key Wodby generates for the service, so it never waits for you to unseal
it. The key is the `seal_key` token in **Configuration > Tokens**. See [Tokens](../../../apps/tokens.md).

!!! warning "Never change the seal key"

    The seal key protects everything OpenBao stores. If `seal_key` is changed or regenerated, OpenBao stays sealed and
    the data can't be read until the old key is restored. Keep a copy of the key in a safe place, separate from your
    snapshots.

Anyone who has both the seal key and the volume or a snapshot can read the data. Limit who can see the OpenBao
service's secret variables. To rotate the key, follow the static seal key rotation steps in the OpenBao documentation
and override the OpenBao server configuration in **Configuration > Configs**.

## Audit log

OpenBao logs every request and response, with secret values hashed, to the container log. Read it in the environment's
[live logs](../../../apps/observability.md#live-logs), or collect it with your log tooling.

## Resources and replicas

OpenBao requests 0.02 CPU and 64 MB of memory, with a 512 MB memory limit. Change them in **Runtime > Resources**. See
[Resources tab](../../../apps/services.md#resources-tab).

OpenBao runs as a single instance on one volume and can't be scaled to more replicas. Clients outside the cluster
reach it through Wodby's router, so OpenBao sees the router's address, not theirs. Don't bind tokens to client IP
addresses for those clients.

## Data and backups

The OpenBao volume (5 GB by default) holds all of OpenBao's data. Wodby doesn't back up OpenBao. Save snapshots with a
user that can manage snapshots, such as the admin user:

```bash
bao operator raft snapshot save openbao.snap
```

Run it from your own computer, as shown in [Connect your applications](#connect-your-applications), so the snapshot is
saved outside the cluster. Restore a snapshot with `bao operator raft snapshot restore -force openbao.snap`. A
snapshot can only be restored with the same seal key.

## Upgrades

OpenBao upgrades its stored data when a newer version starts. Save a snapshot first, then choose the newer version on
the [General configuration](../../../apps/services.md#general-configuration) tab or upgrade the stack. Moving back to an
older version is not supported: restore the snapshot instead.

## Limits

- OpenBao runs as a single instance.
- Wodby doesn't back up OpenBao. Save snapshots yourself.
- OpenBao doesn't accept new audit devices through the API. Add them by overriding the OpenBao server configuration in
  **Configuration > Configs**.
