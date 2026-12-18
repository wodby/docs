---
description: Deploy Sockudo, an open source Rust WebSocket server compatible with Pusher clients, on Wodby with Valkey for cross-replica scaling.
---

# Sockudo stack guide

The Wodby Sockudo catalog stack runs [Sockudo](https://sockudo.io/), an open source, Rust-based WebSocket server
compatible with the Pusher protocol, alongside Valkey for cross-replica pub/sub fanout, caching, and rate limiting.
Standard Pusher server SDKs and browser clients such as `pusher-js` and Laravel Echo connect without protocol changes.
The stack needs no repository. The current composition is documented in
[`wodby/stack-sockudo`](https://github.com/wodby/stack-sockudo).

| Service | What it does |
| --- | --- |
| Sockudo | Serves WebSocket connections and the Pusher-compatible HTTP API on port 6001, and Prometheus metrics on port 9601 |
| Valkey | Coordinates channel broadcasts, caching, and rate limiting across Sockudo replicas in memory |

## Application credentials

Wodby creates one default Pusher-compatible application on first deployment using generated tokens on the Sockudo
service:

| Token | Environment variable | Purpose |
| --- | --- | --- |
| `app_id` | `SOCKUDO_DEFAULT_APP_ID` | Application identifier for server SDKs |
| `app_key` | `SOCKUDO_DEFAULT_APP_KEY` | Public key for server SDKs and browser clients |
| `app_secret` | `SOCKUDO_DEFAULT_APP_SECRET` | Secret signing key for server SDKs and private channel authorization |

Read the generated values from the Sockudo service under **Configuration > Tokens**. See
[Tokens](../../../apps/tokens.md).

## Connect your applications

Applications in the same environment reach Sockudo's Pusher-compatible HTTP API at `http://<app service name>:6001`.
External servers and browsers connect to the Sockudo service's HTTPS domain on port `443`.

Configure server-side Pusher SDKs with `app_id`, `app_key`, `app_secret`, and the custom host (with TLS disabled only
for cluster-internal HTTP traffic). Configure browser clients such as `pusher-js` with `app_key`, `wsHost` set to the
Sockudo HTTPS domain, `wssPort: 443`, `forceTLS: true`, and `enabledTransports: ['ws', 'wss']`.

## Configuration and limits

Client-to-client whisper events are disabled by default (`SOCKUDO_DEFAULT_APP_ENABLE_CLIENT_MESSAGES=false`). Set that
environment variable to `true` on the Sockudo service if your application uses client events.

Default rate and connection limits are set through `SOCKUDO_DEFAULT_APP_MAX_CONNECTIONS` (`10000`),
`SOCKUDO_DEFAULT_APP_MAX_BACKEND_EVENTS_PER_SECOND` (`10000`), and `SOCKUDO_DEFAULT_APP_MAX_READ_REQUESTS_PER_SECOND`
(`1000`). Override any of them under **Configuration > Environment variables** when your workload needs different
bounds.

## Metrics and health endpoints

Sockudo exposes Prometheus metrics at `/metrics` on private port `9601` inside the cluster. Health endpoints on port
`6001` are `/up`, `/ready`, and `/live`.

## Resources, scaling, and data

Sockudo requests 0.05 CPU and 64 MB of memory, with a 1 CPU and 512 MB memory limit. Increase replicas in
**Runtime > Scaling** for high availability or zero-downtime rolling updates; all replicas share the linked Valkey
service automatically.

Neither Sockudo nor its Valkey service stores persistent application data, so no volume or backup configuration is
required.
