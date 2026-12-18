---
description: Keep app secrets in AWS, Google Cloud, 1Password, Vault, OpenBao or Azure Key Vault and let environment variables read them at deploy time.
---

# Secret store providers

A secret store integration lets an app environment read environment variable values from a secrets manager you
already use, instead of keeping the values in Wodby. You choose one store per app environment, and each variable that
should come from it names the key to read.

Machine name: `secret_store`

## Supported providers

| Provider | Store | Sign-in |
| --- | --- | --- |
| [Amazon Web Services](aws.md#secrets-manager-and-parameter-store) | Secrets Manager, Systems Manager Parameter Store | IAM access key pair |
| [Google Cloud Platform](gcp.md#secret-manager) | Secret Manager | Service account key |
| [1Password](onepassword.md) | One vault | Service account token |
| [HashiCorp Vault](vault.md) | A KV secrets engine | Token or AppRole |
| [OpenBao](openbao.md) | A KV secrets engine | Token or AppRole |
| [Azure Key Vault](azure-key-vault.md) | One key vault | Application client secret |

You can run Vault or OpenBao on Wodby itself from the catalog: see the [Vault](../stacks/catalog/vault/index.md) and
[OpenBao](../stacks/catalog/openbao/index.md) stack guides.

## Before you start

- Give the integration read access only to the secrets your app environments need. Wodby stores the integration's
  credentials on the cluster of each app environment that reads from it.
- The cluster connects to the store directly. A store on a private network must be reachable from the cluster that runs
  the app environment.
- The integration must belong to your organization and be available to the app's project and environment type. An
  integration shared from another organization can't be a secret store.

## Choose a store for an app environment

Pick the store under **Secrets** when you create an app or an app environment. To add, change or remove it later, open
`Apps > [App] > [Environment] > Settings > Secret store`.

Infrastructure apps, development workspaces and app environments on serverless clusters can't use a secret store.
They keep their secrets in Wodby.

You can't remove the store, or switch to one without the same store kind, while variables still read from it. Change
those variables first.

## Read a variable from the store

In the app service's variable form, set **Value from** to the store, then enter:

- **Store:** which store kind to read, when the integration has more than one, such as Secrets Manager or Parameter
  Store on AWS.
- **Key:** the secret to read. Its format depends on the provider; see the provider's page.
- **Property:** optional. A field of the secret, such as one key of a JSON secret or one field of a 1Password item.
  Leave it empty to use the whole value.

Variables that read from a store are available at runtime only, not to builds. The variables list shows their key in
place of a value. Other variables of the app service keep their values in Wodby.

## Deployments

Every deployment of the app environment reads the values from the store before it starts the new version:

- The first deployment that reads from a store on a cluster takes a few minutes longer while Wodby prepares the cluster.
- If a key doesn't exist or the integration can't read it, the deployment fails before anything is rolled out. The error
  names the variables Wodby couldn't read, with their keys. Containers that are already running keep their values.
- A value you change in the store reaches the containers when you deploy the app environment again, which restarts
  them. Until then, running containers keep the value they started with.

When a deployment fails with a store error, check the key and property, the integration's credentials and permissions,
and that the store is reachable from the cluster, then deploy again.

## Related pages

- [Environment variables](../apps/environment-variables.md)
- [Integration types](../integrations/types.md)
- [Integrations overview](../integrations/index.md)
