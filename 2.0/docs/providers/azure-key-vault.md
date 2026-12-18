---
description: Connect Azure Key Vault to Wodby with an application's client secret so app environments read environment variables from one key vault.
---

# Azure Key Vault provider

The Azure Key Vault provider is a [secret store](secret-store.md): app environments read environment variables from
the secrets of one key vault in the Azure public cloud. It is separate from the [Azure provider](azure.md), which
creates clusters, databases and storage.

## Setup

1. In Microsoft Entra ID, [register an application](https://learn.microsoft.com/en-us/entra/identity-platform/howto-create-service-principal-portal)
   and create a client secret for it.
2. Give the application read access to the key vault's secrets:
    - On a vault that uses Azure role-based access control, assign it the **Key Vault Secrets User** role on the vault.
      See [Provide access to Key Vault with Azure role-based access control](https://learn.microsoft.com/en-us/azure/key-vault/general/rbac-guide).
    - On a vault that uses access policies, give it the **Get** secret permission.
3. In Wodby, create an Azure Key Vault integration with the vault URI, the directory (tenant) ID, the application
   (client) ID and the client secret.

The cluster of each app environment connects to the key vault directly, so the vault's network settings must allow
your clusters. Wodby doesn't check the credentials when you save the integration: a wrong value fails the first
deployment that reads from the key vault, with Azure's own error. When the client secret expires, create a new one and
update the integration.

## Settings

| Setting | Value |
| --- | --- |
| Vault URI | The key vault's URI, such as `https://myvault.vault.azure.net` |
| Directory (tenant) ID | The tenant of the application |
| Application (client) ID | The application's ID |
| Client secret | The application's client secret |

## Keys

| Field | Value |
| --- | --- |
| Key | The secret's name, such as `db-credentials` |
| Property | Optional. One key of a JSON secret, such as `password`. Leave it empty to read the whole value |

Wodby reads the secret's current version.

## Related pages

- [Secret store providers](secret-store.md)
- [Azure provider](azure.md)
- [Environment variables](../apps/environment-variables.md)
