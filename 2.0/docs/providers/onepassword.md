---
description: Connect 1Password to Wodby with a service account so app environments read environment variables from items in one 1Password vault.
---

# 1Password provider

The 1Password provider is a [secret store](secret-store.md): app environments read environment variables from the
items of one 1Password vault.

## Setup

1. In 1Password, create a [service account](https://developer.1password.com/docs/service-accounts/get-started/) with
   read access to the vault that holds your app environments' secrets. A service account can read only the vaults you
   grant it when you create it.
2. In Wodby, create a 1Password integration with the service account token and the vault's name or ID.

Wodby doesn't check the token when you save the integration. A wrong token or vault fails the first deployment that
reads from 1Password.

## Keys

| Field | Value |
| --- | --- |
| Key | The item's name or ID |
| Property | The field's label, such as `password`. For a field in a section, use `section/field`. 1Password needs a field to read, so don't leave it empty. |

## Related pages

- [Secret store providers](secret-store.md)
- [Environment variables](../apps/environment-variables.md)
