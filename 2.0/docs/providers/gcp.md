---
description: Connect Google Cloud to Wodby for GKE clusters, Cloud SQL databases, Cloud Storage backups and Secret Manager. Two authentication methods.
---

# Google Cloud Platform provider

## Auth

We support two methods of authenticating your GCP account:

### 1. OAuth2

This is the simplest method. After creating the integration and passing through the OAuth2 authentication flow you will be asked to select an appropriate GCP project. All resources we create will be created under the selected project.


### 2. Creating service account for GKE

1. Select a project in GCP where you want to create your cluster. We recommend creating a separate project for Wodby resources to keep track on your cloud costs
2. Go to _IAM & Admin_, select _Service Accounts_ on the left menu
3. Click _CREATE SERVICE ACCOUNT_
4. On step 1 enter a unique name (we recommend using prefix `wodby` for identification)
5. On step 2 add following roles:
    - Kubernetes Engine Admin (`roles/container.admin`)
    - Compute Viewer (`roles/compute.admin`)
    - Service Account User (`roles/iam.serviceAccountUser`)
    - Viewer (`roles/viewer`)
6. On step 3 click _Done_
7. Click on the newly created service account
8. Add a new key with `JSON` type
9. Download JSON key and upload it on the new GCP integration form

## GKE

Wodby provides native integration with Google Kubernetes Engine. 

- We use deployment manager to create and manage all resources we create
- We currently do not support serverless clusters
- All resources we create have `wodby-gke-` prefix
- GKE cluster can be either highly available (multi-AZ) or not (single zone)
- Node disk size can be configured upon creation

### Storage

Persistent storage is provided by GCP Compute Engine Persistent Disks through the cluster's selectable storage classes.
Wodby creates a new block storage volume for each persistent volume claim and uses the default class when no other
class is selected.

## Cloud SQL

Wodby provides native integration with Google Cloud SQL.

- We support MySQL and PostgreSQL
- All resources we create have `wodby-sql-` prefix
- Databases can be resided with a GKE cluster created under the same integration
- We create database with SSD disks
- Auto resize can be optionally enabled (with the limit of twice the size)
- Database server can either be highly available (regional) or not (zonal)
- You can manage your DBs and users form Wodby dashboard

## Cloud Storage

Wodby provides a native integration with Google Cloud Storage. You can use it to store your applications' backups.

- When configuring backups, select an available bucket or enter its exact name. You do not need to select a region
  separately
- For a manually supplied service account, grant `roles/storage.objectAdmin` on each bucket Wodby may use. Project-level
  bucket listing is not required when you enter the bucket name manually
- To populate the bucket selector for a manually supplied service account, also grant a project-level role containing
  `storage.buckets.list`. OAuth integrations request bucket listing for this convenience
- Supported storage classes: `STANDARD`, `NEARLINE`, `COLDLINE`, `ARCHIVE`
- The storage class override is optional. If you leave it empty, the bucket's default storage class will be used

## Secret Manager

A Google Cloud integration can be a [secret store](secret-store.md): app environments read environment variables
from Secret Manager in the integration's project. It needs an integration connected with a service account key; an
integration connected with OAuth can't be a secret store.

- Enable the Secret Manager API in the project.
- Grant the service account Secret Manager Secret Accessor (`roles/secretmanager.secretAccessor`) on the secrets your
  app environments read.
- Add Secret Manager Viewer (`roles/secretmanager.viewer`) so Wodby can check access when you test the integration's
  permissions.

| Field | Value |
| --- | --- |
| Key | The secret's name, such as `db-credentials` |
| Property | Optional. One key of a JSON secret, such as `password`. Leave it empty to read the whole value |

Wodby reads the secret's latest version.
