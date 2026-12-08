---
description: Deploy HashiCorp Vault, the secrets manager, on Wodby. Sign in as admin, store secrets in KV, and save snapshots.
---

# Vault stack guide

The Wodby Vault catalog stack runs [HashiCorp Vault](https://developer.hashicorp.com/vault), the secrets manager. The
stack runs the official Vault image as one server that stores its data on its own volume. The stack needs no
repository. The current composition is documented in [`wodby/stack-vault`](https://github.com/wodby/stack-vault).

HashiCorp distributes Vault under the [Business Source License](https://github.com/hashicorp/vault/blob/main/LICENSE).
[OpenBao](../openbao/index.md), its open source fork, is also in the catalog.

| Service | What it does |
| --- | --- |
| Vault | Serves the web UI and the API, and stores secrets, policies and auth methods on its volume |

## Admin account

Set the **Admin password** in the Vault service's settings when you create the app. It is required and must have at
least 16 characters.

The first deployment sets up Vault with:

- an `admin` user with full access, signing in with the **Username** method
- a KV version 2 secrets engine at `secret/`

Open the app's main domain and go to `/ui/`. Choose the **Username** method and sign in as `admin` with the admin
password.

The setting is only used by the first deployment. Changing it later does not change the password. Change it in Vault,
for example with the CLI:

```bash
vault write auth/userpass/users/admin/password password='<new password>'
```

No root token is kept. If you need a root token, generate one as the admin user and revoke it after use.

### If the first deployment fails

If Vault can't finish its first setup, the log shows `the first setup did not finish`, and Vault has no admin user.
Nothing is stored yet: fix the cause, then delete the environment and create it again, so Vault starts on an empty
volume.

## Connect your applications

Applications in the same environment reach Vault at `http://<app service name>:8200`. Clients outside the cluster use
the app's HTTPS domain. Vault clients read the address from `VAULT_ADDR`.

Don't give applications the admin user. Enable an auth method for them, such as AppRole or Kubernetes, with a policy
limited to the paths they read. API requests send the token as `X-Vault-Token` or `Authorization: Bearer`.

To use the CLI from your own computer, point it at the app's domain and sign in:

```bash
export VAULT_ADDR=https://<your-domain>
vault login -method=userpass username=admin
vault kv put secret/my-app db_password='<password>'
```

In a [web terminal](../../../apps/web-terminal.md) on the Vault app service, the CLI already points at the local
server.

## Unsealing and the seal key

Vault unseals itself on every start with a key Wodby generates for the service, so it never waits for you to unseal
it. The key is the `seal_key` token in **Configuration > Tokens**. See [Tokens](../../../apps/tokens.md).

!!! warning "Never change the seal key or rekey Vault"

    If `seal_key` is changed or regenerated, Vault stays sealed and the data can't be read until the old key is
    restored. The same happens after `vault operator rekey`, which replaces the unseal key Vault starts with. Keep a
    copy of the seal key in a safe place, separate from your snapshots.

When Vault can't unseal, the log shows `could not unseal Vault`. Anyone who has both the seal key and the volume can
read the data. Limit who can see the Vault service's secret variables.

## Audit log

Vault logs every request and response, with secret values hashed, to the container log. Read it in the environment's
[live logs](../../../apps/observability.md#live-logs), or collect it with your log tooling.

## Resources and replicas

Vault requests 0.02 CPU and 64 MB of memory, with a 512 MB memory limit. Change them in **Runtime > Resources**. See
[Resources tab](../../../apps/services.md#resources-tab).

Vault runs as a single instance on one volume and can't be scaled to more replicas. Clients outside the cluster reach it
through Wodby's router, so Vault sees the router's address, not theirs. Don't bind tokens to client IP addresses for
those clients.

## Data and backups

The Vault volume (5 GB by default) holds all of Vault's data. Wodby doesn't back up Vault. Save snapshots with a user
that can manage snapshots, such as the admin user:

```bash
vault operator raft snapshot save vault.snap
```

Run it from your own computer, as shown in [Connect your applications](#connect-your-applications), so the snapshot is
saved outside the cluster. Restore a snapshot with `vault operator raft snapshot restore -force vault.snap` into the
same app it was saved from: a snapshot can only be unsealed with the keys of the Vault that made it.

## Upgrades

Vault upgrades its stored data when a newer version starts. Save a snapshot first, then choose the newer version on the
[General configuration](../../../apps/services.md#general-configuration) tab or upgrade the stack. Moving back to an
older version is not supported: restore the snapshot instead.

## Limits

- Vault runs as a single instance.
- Wodby doesn't back up Vault. Save snapshots yourself.
- Don't rekey Vault: it would stay sealed on its next start.
