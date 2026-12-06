---
description: Add SSH public keys, including post-quantum keys, in Wodby user settings. Keys reach the SSHD app services you can modify and your development workspaces.
---

# SSH keys

Manage your SSH public keys from `User settings > SSH keys`.

These keys are propagated to supported SSHD app services that you can modify.

## What happens when you add or remove a key

Wodby adds your SSH keys to SSHD app services with a published port in apps where you have writable access.

Changing your SSH keys triggers redeployment of those SSHD services so the updated authorized keys can be applied.

## Development workspaces

[Development workspaces](../apps/workspaces.md#connect-your-editor-or-agent) use the owner's registered keys for their
personal SSH runner. Other users with writable app access do not receive workspace SSH access. Key changes refresh
access and end active runner sessions; an unreachable cluster can delay that refresh.

## Supported key formats

The dashboard accepts the following public key types:

- `ssh-rsa`
- `ssh-ed25519`
- `ecdsa-sha2-nistp256`
- `ecdsa-sha2-nistp384`
- `ecdsa-sha2-nistp521`
- `ssh-mldsa44-ed25519` (post-quantum)

### Post-quantum keys

Create a post-quantum key with OpenSSH 10.6 or newer, then add the contents of `~/.ssh/id_mldsa44_ed25519.pub`:

```sh
ssh-keygen -t mldsa44-ed25519
```

Keys created with OpenSSH's earlier experimental support use a different type name and are not accepted. Create a new
key instead.

A post-quantum key signs you in only where the SSHD service or workspace also runs OpenSSH 10.6 or newer. Elsewhere the
key is ignored, so keep a classic key such as `ssh-ed25519` registered to keep access. To check a service, connect with
`ssh -v` and look for the remote software version in the output.

## Key details

The key details page shows the key fingerprint and lets you delete the key.

Deleting a key also triggers redeployment of affected SSHD services.

## Related pages

- [User settings](index.md)
- [App services](../apps/services.md)
