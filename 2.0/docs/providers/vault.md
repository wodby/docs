---
description: Connect HashiCorp Vault to Wodby with a token or an AppRole so app environments read environment variables from a KV secrets engine.
---

# HashiCorp Vault provider

The HashiCorp Vault provider is a [secret store](secret-store.md): app environments read environment variables from one KV
secrets engine, version 1 or 2.

## Setup

1. Write a policy that reads only the paths your app environments use. For a KV version 2 engine mounted at `secret`:

    ```hcl
    path "secret/data/myapp/*" {
      capabilities = ["read"]
    }
    ```

    For a KV version 1 engine, use the path without `data/`, such as `secret/myapp/*`.

2. Choose how Wodby signs in:
    - **Token:** a token with only that policy. Use a periodic or long-lived token, because Wodby doesn't renew it.
    - **AppRole:** a [role](https://developer.hashicorp.com/vault/docs/auth/approle) with only that policy, and its role ID and secret ID.
3. In Wodby, create a HashiCorp Vault integration with the server URL, the KV mount, and the token or the AppRole's role ID and
   secret ID.

The cluster of each app environment connects to Vault directly, so the server must be reachable from your clusters. Use
HTTPS outside a private network. Wodby doesn't check the credentials when you save the integration: a wrong value fails
the first deployment that reads from Vault, with Vault's own error.

## Settings

| Setting | Value |
| --- | --- |
| Server URL | The address of Vault, such as `https://vault.example.com:8200` |
| KV mount | The path the KV secrets engine is mounted at, such as `secret` |
| KV version | `v2` (default) or `v1` |
| Namespace | Optional. The Vault Enterprise or HCP Vault namespace that holds the engine |
| CA certificate | Optional. The PEM certificate of the authority that signed the server's certificate, when it isn't publicly trusted |
| AppRole mount | Optional. The path the AppRole auth method is mounted at. Defaults to `approle` |

## Keys

| Field | Value |
| --- | --- |
| Key | The secret's path under the KV mount, such as `myapp/db` |
| Property | Optional. One field of the secret, such as `password`. Leave it empty to read the whole secret as JSON |

For example, the key `myapp/db` with the property `password` reads the value that
`vault kv get -mount=secret -field=password myapp/db` prints.

## Related pages

- [Secret store providers](secret-store.md)
- [Vault stack guide](../stacks/catalog/vault/index.md)
- [Environment variables](../apps/environment-variables.md)
