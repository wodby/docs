---
description: Connect AWS to Wodby for EKS clusters, RDS databases, S3 backups, SES email, secret stores and variables, with the IAM permissions each one needs.
---

# Amazon Web Services provider

Wodby AWS integrations can be used for EKS clusters, RDS managed databases, S3 backup storage, SES SMTP relay, secret
stores, and variables. Select only the integration kinds you need, and grant permissions for those kinds.

## Auth

Use an IAM access key pair and an AWS region for EKS, RDS, S3, SES, and variables. The access key belongs to the AWS
identity whose permissions are described below. For SES, you don't need to create separate SES SMTP credentials. See
[SES](#ses).

Existing integrations that store Amazon SES SMTP credentials remain supported. Those legacy credentials can relay mail,
but they cannot authenticate AWS API operations such as EKS, RDS, or S3 until you replace them with a raw IAM access key
pair.

## Required Permissions

Required AWS permissions depend on the selected integration kinds. If one AWS integration is used for multiple features,
the IAM user needs the combined permissions for those features. Use separate integrations when accounts or permission
scopes should differ.

| Integration kind | Credentials | Permissions |
| --- | --- | --- |
| EKS | IAM access key pair | Attach [AmazonEC2FullAccess](https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AmazonEC2FullAccess.html), [AWSCloudFormationFullAccess](https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AWSCloudFormationFullAccess.html), [IAMFullAccess](https://docs.aws.amazon.com/aws-managed-policy/latest/reference/IAMFullAccess.html), and the [custom EKS policy](#custom-eks-policy). |
| RDS | IAM access key pair | Attach [AmazonEC2FullAccess](https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AmazonEC2FullAccess.html), [AWSCloudFormationFullAccess](https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AWSCloudFormationFullAccess.html), and the [custom RDS policy](#custom-rds-policy). |
| S3 | IAM access key pair | Use the [custom S3 backup policy](#custom-s3-backup-policy). [AmazonS3FullAccess](https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AmazonS3FullAccess.html) also works, but grants more access than Wodby needs for backups. |
| SES | IAM access key pair | The IAM user must be allowed to send through SES. See the [SES send policy](#ses-send-policy). |
| Secrets Manager | IAM access key pair | `secretsmanager:GetSecretValue` and `secretsmanager:DescribeSecret` on the secrets app environments read. See [Secrets Manager and Parameter Store](#secrets-manager-and-parameter-store). |
| Parameter Store | IAM access key pair | `ssm:GetParameter` on the parameters app environments read. See [Secrets Manager and Parameter Store](#secrets-manager-and-parameter-store). |
| Variables | IAM access key pair | No AWS API permissions are required by Wodby. The integration only exposes the configured values to apps or stacks. |

AWS managed policy contents are maintained by AWS and can change over time. Attach AWS managed policies by name instead
of copying their JSON into your own customer-managed policies.

## EKS

Wodby provides a native integration with Amazon Elastic Kubernetes Service.

- Wodby creates CloudFormation stacks for the VPC, networking, EKS control plane, add-ons, and default node group.
- New EKS clusters are created across multiple Availability Zones in the selected region.
- Wodby creates one Network Load Balancer per cluster for public app traffic.
- Node disk size is configurable during cluster creation.
- Wodby does not add or remove EKS nodes automatically. A cluster has a fixed number of nodes, which you set when you
  create it and can change later from the cluster's settings.
- The node type selector shows only instance types Wodby supports for EKS: x86_64 instances available in the selected
  zone with more than 1 CPU, more than 4 GiB RAM, at most 32 GiB RAM, and without unsupported accelerator, Mac, or
  burstable families.

### Storage

Persistent storage is provided by Amazon Elastic Block Store through the cluster's selectable storage classes. Wodby
creates one EBS volume for each persistent volume claim and uses the default class when no other class is selected.

## RDS

Wodby provides a native integration with Amazon Relational Database Service.

- Wodby supports MySQL, MariaDB, and PostgreSQL.
- Wodby uses CloudFormation stacks to create and manage RDS resources.
- RDS instances can be created in a Wodby-managed VPC or in the VPC of an EKS cluster created under the same AWS
  integration.
- Wodby-created RDS resources use the `wodby-rds-` prefix.
- Database servers can be highly available with RDS Multi-AZ, or zonal when high availability is disabled.
- New database servers use General Purpose SSD (`gp3`) storage. The minimum storage size is 20 GiB.
- Storage size is configured during database creation. Wodby does not configure RDS storage autoscaling for these
  instances.
- You can manage databases and database users from the Wodby dashboard.

## S3

Wodby provides a native integration with Amazon Simple Storage Service. You can use S3 to store app and database backups.

- When configuring backups, select an available bucket or enter its exact name. Wodby resolves the bucket's region
  automatically.
- Bucket listing is optional. Grant `s3:ListAllMyBuckets` if you want Wodby to populate the bucket selector; it is not
  required when you enter the bucket name manually.
- The storage class override is optional. If you leave it empty, the bucket's default storage class is used.
- Supported storage classes are `STANDARD`, `STANDARD_IA`, `ONEZONE_IA`, `INTELLIGENT_TIERING`, `GLACIER`,
  `GLACIER_IR`, and `DEEP_ARCHIVE`.

If backups are stored in archive classes such as `GLACIER` or `DEEP_ARCHIVE`, AWS requires restoring the archived object
before it can be read for a Wodby download or restore.

## SES

Wodby provides a native integration with Amazon Simple Email Service. You can connect SMTP services such as OpenSMTPD to
use SES as a relay for outbound emails.

Use a raw IAM access key pair in the Wodby AWS integration form:

- `Access Key ID` is the IAM access key ID.
- `Secret Access Key` is the raw IAM secret access key.
- `Region` is the AWS region where you use SES.

You don't need to create SES SMTP credentials. One integration can support SES together with EKS, RDS, S3, or
variables when the IAM identity has their combined permissions.

Existing SES integrations that already contain an SMTP username and password continue to work. If you add an API-based
kind to one of these integrations, replace the stored values with a raw IAM access key pair. The update itself is not
rolled back when a permission check finds insufficient access; review the resulting task warnings before using the new
kind.

You must also verify the sender identity in Amazon SES and make sure the AWS account is allowed to send to your intended
recipients according to your SES sandbox or production sending status.

## Secrets Manager and Parameter Store

AWS integrations can be [secret stores](secret-store.md): app environments read environment variables from AWS
Secrets Manager, Systems Manager Parameter Store, or both, in the integration's region. Enable the kinds you use. When
both are enabled, each variable picks one.

Grant the integration's IAM user read access only to what your app environments read:

| Store | Permissions |
| --- | --- |
| Secrets Manager | `secretsmanager:GetSecretValue` and `secretsmanager:DescribeSecret` on the secrets, and `kms:Decrypt` on their key if it is a customer managed key. Add `secretsmanager:ListSecrets` so Wodby can check access when you test the integration's permissions. |
| Parameter Store | `ssm:GetParameter` on the parameters, and `kms:Decrypt` on the key of `SecureString` parameters encrypted with a customer managed key. Add `ssm:DescribeParameters` so Wodby can check access when you test the integration's permissions. |

| Field | Secrets Manager | Parameter Store |
| --- | --- | --- |
| Key | The secret's name or ARN, such as `prod/db` | The parameter's name, such as `/prod/api-key` |
| Property | Optional. One key of a JSON secret, such as `password` | Optional. One key of a JSON value |

Wodby reads the current version of the secret or parameter, decrypting `SecureString` parameters.

## Variables

AWS integrations can also be used as a `variable` provider. When you attach the integration to an app service or stack,
Wodby exposes:

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_REGION`

## Policy Reference

Use these customer-managed policies only when the permission matrix above asks for a custom policy.

### Custom EKS Policy

Create this policy and attach it to the IAM user used by Wodby for EKS integrations.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "eks:*",
      "Resource": "*"
    }
  ]
}
```

### Custom RDS Policy

Create this policy and attach it to the IAM user used by Wodby for RDS integrations.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "rds:*",
      "Resource": "*"
    }
  ]
}
```

### Custom S3 Backup Policy

The connected AWS credentials must be able to:

- get the selected bucket location: `s3:GetBucketLocation` on `arn:aws:s3:::BUCKET_NAME`
- upload backup objects: `s3:PutObject` on `arn:aws:s3:::BUCKET_NAME/*`
- read backup objects for downloads and restores: `s3:GetObject` on `arn:aws:s3:::BUCKET_NAME/*`
- clean up failed multipart uploads: `s3:AbortMultipartUpload` on `arn:aws:s3:::BUCKET_NAME/*`

`s3:DeleteObject` is not required.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetBucketLocation",
      "Resource": "arn:aws:s3:::BUCKET_NAME"
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:AbortMultipartUpload"
      ],
      "Resource": "arn:aws:s3:::BUCKET_NAME/*"
    }
  ]
}
```

Replace `BUCKET_NAME` with each bucket used as a Wodby backup destination.

To select an existing bucket in Wodby instead of entering its name manually, add this optional statement:

```json
{
  "Effect": "Allow",
  "Action": "s3:ListAllMyBuckets",
  "Resource": "*"
}
```

AWS's managed `AmazonS3FullAccess` policy includes `s3-object-lambda:*`. Wodby backups do not use S3 Object Lambda, so
that permission is not required when you use a custom policy.

### SES Send Policy

The IAM user behind the configured access key must be allowed to send email through SES. The minimum send action for the
SES SMTP interface is:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ses:SendRawEmail",
      "Resource": "*"
    }
  ]
}
```
