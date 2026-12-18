---
description: Set up Single Sign-On for a Wodby organization with OIDC, Google Workspace, GitHub Organization or SAML 2.0, including domain verification.
---

# Single Sign-On

Single Sign-On (SSO) lets users sign in to Wodby through your organization's identity provider.

SSO is configured at the organization level from `Organization > SSO`. It is currently an additional sign-in option and does not disable email/password sign-in, GitHub sign-in, Google sign-in, or API keys.

## Subscription availability

Enabling and using organization SSO requires an active paid subscription. On the free Developer plan, organization
owners can configure providers and verify domains, but providers remain disabled and cannot be used to sign in. After
upgrading, enable each provider from `Organization > SSO`.

Before scheduling a downgrade to Developer, disable every SSO provider. Disabled provider configuration and verified
domains can remain in the organization and can be enabled again after upgrading.

## Supported providers

Wodby supports multiple SSO providers per organization.

Supported provider kinds:

- **OIDC** for OpenID Connect providers such as Okta, Microsoft Entra ID, Auth0, ZITADEL, or Keycloak
- **Google Workspace** for Google-managed organization domains
- **GitHub Organization** for GitHub organization membership checks
- **SAML 2.0** for SAML identity providers

SCIM directory sync, role mapping, and mandatory SSO enforcement are not supported yet.

## Callback URLs and setup values

Use these values when configuring identity-provider applications.

| Provider kind | Value to configure |
| ------------- | ------------------ |
| OIDC redirect URI | `https://apps.wodby.com/auth/sso/callback` |
| SAML ACS URL / Single sign-on URL | `https://apps.wodby.com/auth/sso/callback` |
| SAML Audience URI / SP Entity ID | `https://api.wodby.com/v1/org-sso/<org-name>/saml/metadata` |
| SAML SP metadata URL | `https://api.wodby.com/v1/org-sso/<org-name>/saml/metadata` |

## Who can configure SSO

Only organization owners can add, change, enable, disable, or delete SSO providers and verify their domains. Wodby
asks you to confirm your sign-in first if you have not signed in recently.

Organization admins can view the configured providers but cannot change them. SSO providers cannot be changed with an
API key or the Wodby CLI; use the dashboard.

Users who sign in through SSO must match the access rules of the selected provider. Most providers require a verified email address on a verified domain configured in Wodby.

## How SSO access works

When SSO is enabled for an organization:

- users can choose `Single Sign-On` on the sign-in page
- users enter the organization name and are redirected to an enabled SSO provider
- if more than one provider is available, users choose the provider before continuing
- Wodby checks the identity returned by the provider against the provider rules
- new users can be created automatically when Just-in-Time provisioning is enabled
- Just-in-Time users are added to the organization with the `Member` role

SSO does not change existing organization roles for current members.

## Domain verification

OIDC, Google Workspace, and SAML 2.0 providers require at least one email domain. Each domain must be verified before the provider can be enabled or used for sign-in.

GitHub Organization providers can be configured without domains. If domains are added to a GitHub Organization provider, Wodby also enforces email-domain matching and those domains must be verified.

When a provider uses verified domains, every SSO sign-in through that provider, including accepting an organization invitation via SSO, requires an email address matching one of those verified domains.

A domain can be configured for only one SSO provider in the same organization. After a domain is verified, it cannot be verified for another organization.

After saving a provider with domains, Wodby shows a DNS `TXT` record for each domain. Add the exact record name, type, and value in your DNS provider.

The record looks like this:

```text
_wodby-sso.example.com TXT "wodby-sso-verification=<token>"
```

After the DNS record is published, click `Verify domain`.

DNS propagation can take time. If verification fails, wait a few minutes and try again.

After the last required domain for a provider is verified, the provider can be enabled when the organization has an
active paid subscription. Providers that do not require domain verification, such as a GitHub Organization provider
without domains, can be enabled immediately on a paid subscription.

## Configure an OIDC provider

Prepare the following values from your identity provider:

- OIDC issuer URL
- OIDC client ID
- OIDC client secret
- one or more email domains allowed to use this provider

In your identity provider, create an OIDC web application and add the Wodby SSO callback URL as an allowed redirect URI:

```text
https://apps.wodby.com/auth/sso/callback
```

Use the dashboard domain you normally use to sign in to Wodby.

For Okta, use the issuer URL from the authorization server, not the Okta Admin Console URL. Okta issuer URLs usually look like one of these:

```text
https://example.okta.com
https://example.okta.com/oauth2/default
```

Do not use an admin URL such as:

```text
https://example-admin.okta.com
```

The OIDC application must be allowed to request these scopes:

```text
openid profile email
```

The identity provider must return a stable subject identifier and a verified email claim.

Wodby uses the OIDC `sub` claim as the stable SSO identity subject. The provider must return an `email` value and `email_verified: true` in the ID token or from the userinfo endpoint. If the provider does not confirm that the email is verified, Wodby rejects the SSO sign-in.

To create the provider:

1. Open `Organization > SSO`.
2. Click `New provider`.
3. Choose `OIDC`.
4. Enter a provider name, issuer URL, client ID, and client secret.
5. Add the email domains allowed to sign in through this provider.
6. Choose whether Just-in-Time provisioning should be enabled.
7. Click `Create provider`.
8. Verify every configured domain.
9. After the last domain is verified, enable the provider.

The OIDC client secret is write-only. When editing an OIDC provider, leave the client secret field blank to keep the existing secret.

## Configure a Google Workspace provider

Google Workspace providers let users sign in with a Google account from a verified Google Workspace domain.

Prepare one or more Google Workspace email domains, such as `example.com`.

To create the provider:

1. Open `Organization > SSO`.
2. Click `New provider`.
3. Choose `Google Workspace`.
4. Enter a provider name.
5. Add the Google Workspace email domains allowed to sign in through this provider.
6. Choose whether Just-in-Time provisioning should be enabled.
7. Click `Create provider`.
8. Verify every configured domain.
9. After the last domain is verified, enable the provider.

During sign-in, Wodby requires a Google verified email address and a hosted domain claim that matches one of the provider domains.

Google Workspace SSO creates an organization SSO identity in Wodby. It does not automatically create a personal Google sign-in identity for the user.

## Configure a GitHub Organization provider

GitHub Organization providers require membership in a GitHub organization.

Prepare the GitHub organization slug or URL, such as `wodby` or `https://github.com/wodby`.

Domains are optional. If you add domains, Wodby also checks the user's verified primary GitHub email domain.

To create the provider:

1. Open `Organization > SSO`.
2. Click `New provider`.
3. Choose `GitHub Organization`.
4. Enter a provider name.
5. Enter the GitHub organization slug or URL.
6. Optionally add email domains allowed to sign in through this provider.
7. Choose whether Just-in-Time provisioning should be enabled.
8. Click `Create provider`.
9. Verify any configured domains.

If no domains are configured, the provider can be enabled immediately after it is created. If domains are configured,
verify every domain before enabling the provider. An active paid subscription is required in both cases.

During sign-in, Wodby requires GitHub organization membership and a verified primary GitHub email. If the provider has no domains, users must select the provider from the organization's SSO provider list because email-domain discovery cannot identify it.

GitHub Organization SSO requires GitHub's `read:org` permission so Wodby can check organization membership. If your GitHub organization restricts OAuth app access, a GitHub organization owner may need to approve the Wodby OAuth app before members can sign in.

GitHub Organization SSO creates an organization SSO identity in Wodby. It does not automatically create a personal GitHub sign-in identity for the user.

## Configure a SAML 2.0 provider

First configure Wodby as a service provider in your identity provider. Use the SAML setup values from the table above. The service provider metadata URL uses the organization machine name, so it is available before the SAML provider is created in Wodby.

Then prepare one of the following from your identity provider:

- IdP metadata URL
- IdP metadata XML

Also prepare one or more email domains allowed to use this provider.

To create the provider:

1. Open `Organization > SSO`.
2. Click `New provider`.
3. Choose `SAML 2.0`.
4. Enter a provider name.
5. Enter either the IdP metadata URL or the IdP metadata XML.
6. Add the email domains allowed to sign in through this provider.
7. Choose whether Just-in-Time provisioning should be enabled.
8. Click `Create provider`.
9. Verify every configured domain.
10. After the last domain is verified, enable the provider.

After the provider is created, Wodby shows SAML setup values:

- IdP entity ID parsed from the metadata
- Wodby service provider entity ID
- Wodby service provider metadata URL
- Assertion Consumer Service (ACS) URL

Use the service provider metadata URL when your identity provider can import SP metadata. Otherwise, configure the service provider entity ID and ACS URL manually.

The service provider metadata URL is public and returns Wodby's SAML SP metadata XML for that provider. Wodby uses the same URL as the service provider entity ID:

```text
https://api.wodby.com/v1/org-sso/<org-name>/saml/metadata
```

Replace `<org-name>` with the organization's machine name shown in `Organization > Settings`.

In Okta and many other SAML identity providers, use these mappings:

| Identity provider field     | Wodby value                                                    |
|-----------------------------|----------------------------------------------------------------|
| Single sign-on URL          | `https://apps.wodby.com/auth/sso/callback`                     |
| ACS URL                     | `https://apps.wodby.com/auth/sso/callback`                     |
| Recipient / Destination     | `https://apps.wodby.com/auth/sso/callback`                     |
| Audience URI / SP Entity ID | `https://api.wodby.com/v1/org-sso/<org-name>/saml/metadata` |
| SP metadata URL             | `https://api.wodby.com/v1/org-sso/<org-name>/saml/metadata` |

When editing a SAML 2.0 provider, leave both metadata fields blank to keep the existing IdP metadata. Enter a metadata URL or metadata XML only when replacing the IdP metadata. Do not enter both at the same time.

The SAML identity provider metadata must include an HTTP-Redirect SSO endpoint.

The SAML assertion must include a stable subject identifier and an email address that matches a verified provider domain. Wodby uses the SAML `NameID` as the stable SSO identity subject and accepts common email attributes, including `email`, `mail`, and email-address claim URIs.

## Provider enablement

Providers that require domain verification are created disabled.

After every required domain is verified, organization owners can enable the provider when the organization has an
active paid subscription.

Wodby does not enable an SSO provider while any configured domain is unverified. If you edit the domain list later, Wodby disables the provider until every configured domain is verified again.

The free Developer plan keeps provider configuration and domain verification available for setup, but blocks enabling
providers and all SSO sign-in attempts.

## Update SSO settings

You can update the provider name, provider-specific settings, allowed domains, and Just-in-Time provisioning setting from `Organization > SSO`.

If a provider is enabled and you add or change domains, Wodby disables that provider. Verify every configured domain,
then enable the provider again.

Provider kind cannot be changed after creation. Create a new provider when you need a different protocol or identity source.

## Sign in with SSO

To sign in:

1. Open the Wodby sign-in page.
2. Choose `Single Sign-On`.
3. Enter the organization name.
4. If prompted, choose the SSO provider.
5. Complete authentication with the identity provider.

If the organization has one enabled SSO provider, Wodby redirects directly to that provider. If more than one provider is available, choose the provider first.

Use the `Single Sign-On` flow for organization SSO. The regular Google and GitHub sign-in buttons do not automatically use an organization's SSO provider, even when that provider is Google Workspace or GitHub Organization.

If multiple SSO providers match the same account, choose the organization first and then select the provider.

## Invitations and Just-in-Time provisioning

If an invited user accepts an organization invitation through SSO, the email returned by the identity provider must match the invitation email. When the SSO provider uses verified domains (all OIDC, Google Workspace, and SAML 2.0 providers, as well as GitHub Organization providers with domains configured), that email address must also match one of the provider's verified domains.

Users invited with an email address outside the provider's verified domains cannot accept the invitation through that SSO provider. They can accept the invitation using another sign-in method (such as email/password, GitHub, or Google sign-in), or, if the domain belongs to your organization, an organization owner can add and verify it for the provider.

If Just-in-Time provisioning is enabled, a user whose identity matches the SSO provider rules can be created automatically and added as an organization `Member`.

If Just-in-Time provisioning is disabled, the user must be invited before signing in with SSO.

## Disabling or deleting SSO

Disabling an SSO provider stops new SSO sign-ins through that provider.

Deleting an SSO provider removes that provider, its domain verification records, and the SSO identity links created through that provider.

Disabling or deleting SSO does not:

- delete Wodby users
- remove organization memberships
- revoke API keys
- disable email/password sign-in
- disable GitHub or Google sign-in

If you delete and recreate a provider, users sign in through the new provider as new SSO identities, even when the identity provider returns the same email address.

## Security notes

- Verify only domains your organization controls.
- Use dedicated identity-provider applications for Wodby.
- Do not share OIDC client secrets or SAML metadata XML from private IdPs.
- For SAML providers, prefer metadata URLs when your IdP rotates signing certificates.
- Keep at least one owner account able to sign in without SSO until mandatory SSO enforcement is available.
- Review organization membership regularly when Just-in-Time provisioning is enabled.

## Related pages

- [Organization](org.md)
- [Access control](access-control.md)
- [User identities](user/identities.md)
- [API keys](user/api-keys.md)
