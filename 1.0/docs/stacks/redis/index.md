---
description: Run Redis on Wodby 1, configure it with environment variables and connect from the same server or from outside through a published port.
---

# Redis stack guide

Redis can be configured with the following [environment variables](https://github.com/wodby/redis#environment-variables)

## Connecting to redis

To access Redis from another instance on the same server, use the `Internal hostname` from `[Instance] > Stack > [Redis service]`:

```
redis://default:[redis-pass]@redis.[app-instance-uuid]:6379
```

!!! warning "Infrastructure 7"
    On Infrastructure 7, instances can't connect to each other through their internal hostname. Publish the Redis port and connect to it as shown below. See [Connections between instances](../../infrastructure/index.md#connections-between-instances).

If you're accessing redis externally, you should expose redis port dynamically via node and connect as following:

```
redis://default:[redis-pass]@[node-ip]:[dynamic-node-redis-port]
```

## Changelog

This changelog is for Redis stack on Wodby, to see image changes see tags description on [repository page](https://github.com/wodby/redis/releases).

### 3.3.10

⬆️ Redis 8.4.10, 8.2.13

### 3.3.9

- ⬆️ Redis 8.4.8, 8.2.11, 7.4.12
- 🏔️ [Alpine Linux updates](https://alpinelinux.org/posts/alpine-3.21.10-3.22.8-3.23.8-3.24.4-released/) for Redis

### 3.3.8

🏔️ [Alpine Linux security updates](https://alpinelinux.org/posts/Alpine-3.21.9-3.22.7-3.23.7-3.24.3-released.html) for Redis

### 3.3.7

⬆️ Redis 8.4.7, 8.2.10

### 3.3.6

- ⬆️ Redis 8.4.6, 8.2.9, 7.4.11

### 3.3.5

⬆️ Redis 8.4.5, 8.2.8, 7.4.10

### 3.3.4

⬆️ Redis 8.6.4, 8.4.4, 8.2.7

### 3.3.3

⬆️ Redis 8.6.3, 8.4.3, 8.2.6, 7.4.9

### 3.3.2

⬆️ Redis 8.6.2

### 3.3.1

⬆️ Redis 8.4.2, 8.2.5, 7.4.8

### 3.3.0

⭐️ Added Redis 8.4

### 3.2.0

- ⭐️ Added Redis 8.2
- ️⬆️ Updated to 7.4.7
- ️📜️ Added config env var `REDIS_IO_THREADS`

### 3.1.3

⬆️ Redis 7.4.6

### 3.1.2

⬆️ Redis 7.4.5

### 3.1.1

⬆️ Redis 5.0.1

### 3.1.0

- 📜 Redis from now on will use hybrid data persistency method (AOF and RDB) when `$REDIS_SAVE_TO_DISK` set
- 🪦 Redis 6 has reached end of life

### 3.0.9

⬆️ Redis 7.4.0

### 3.0.8

⬆️ Redis 7.2.5

### 3.0.7

⬆️ Redis 7.2.4

### 3.0.6

🏔 Alpine Linux upgraded to 3.19

### 3.0.5

- ⬆️ Updated to 7.2.3, 6.2.14
- 🪦 Version 5 has reached end of life

### 3.0.4

⬆️ Redis 7.2.1

### 3.0.3

⬆️ Redis 7.0.12, 6.2.13

### 3.0.2

🏔 Alpine Linux upgraded to 3.18

### 3.0.1

⬆️ Redis 7.0.11, 6.2.12

### 3.0.0

- ⬆️ Updated to 7.0.10
- 🐞 Bugfix: redis saved to disk even when `REDIS_SAVE_TO_DISK` was not set

### 2.0.0

- ⚠️ This version of stack requires server infrastructure 6.0.0+
- ⬆️ Redis 7.0.8, 6.2.10

### 1.6.5

⬆️ Redis 7.0.7, 6.2.8

### 1.6.4

🏔 Base OS Alpine Linux updated to 3.16.3

### 1.6.3

⬆️ Redis 7.0.5

### 1.6.2

⬆️ Redis 7.0.4

### 1.6.1

⬆️ Redis 7.0.2

### 1.6.0

⭐️ Redis 7

### 1.4.1

⬆️ Redis 6.2.7

### 1.4.0

- ⬆️ Updated to 6.2.6, 5.0.14
- 🥶 Rebased to [wodby/base-redis](https://github.com/wodby/base-redis) with frozen Alpine 3.13

### 1.3.12

⬆️&nbsp; Alpine Linux freeze to 3.13

### 1.3.11

⬆️&nbsp; Redis 6.2.3

### 1.3.10

⬆️&nbsp; Redis 6.2.2

### 1.3.9

⬆️&nbsp; Redis 6.2.1, 5.0.12

### 1.3.8

⬆️&nbsp; Redis 6.2.0, 5.0.11

### 1.3.7

⬆️&nbsp; Base image Alpine Linux updated to 3.13.2

### 1.3.6

⬆️&nbsp; Redis 6.0.10

### 1.3.5

- ⬆️&nbsp; Base image Alpine Linux updated to 3.12.3
- 🦴&nbsp; `ImagePullPolicy` changed to `IfNotPresent`

### 1.3.4

Redis 6.0.9, 5.0.10

### 1.3.3

Redis 6.0.8

### 1.3.2

Redis 6.0.6

### 1.3.1

Redis 6.0.5

### 1.3.0

- Added redis 6
- Updated to 5.0.9
- Redis 4 now marked as EOL

### 1.2.9

Redis 5.0.8

### 1.2.8

Redis 5.0.7

### 1.2.7

Redis 3.1.3

### 1.2.6

Alpine Linux updated to 3.10.1

### 1.2.5

Redis updated to 5.0.5

### 1.2.4

Alpine Linux updated to 3.9.3

### 1.2.3

Redis updates: 5.0.4, 4.0.14

### 1.2.2

Redis updated to 4.0.13

### 1.2.1

Redis patch updates: 5.0.3, 4.0.12

### 1.2.0

Added Redis 5

### 1.1.1

Redis patch update: 4.0.11

### 1.1.0

* Redis updated to 4.0.8
* Default [memory request](../config.md#resources) set to 256m
* Bugfix: redis 4 init could not disable THP on some servers

### 1.0.4

* Redis updated to 3.2.11, 4.0.2
* Fix init failure when there's no `/sys/kernel/mm/transparent_hugepage/enabled`
* Health check timeout increased to 30 seconds

### 1.0.3

* New experimental 4.0 version
* Update to 3.2.10
* Bugfix: incorrect data volume permissions
* Changed data volume location from `/var/lib/redis` to `/data`

### 1.0.2

* Set `net.core.somaxconn` to `65535` during initial start
* Transparent Huge Pages are now disabled to improve performance

### 1.0.1

* Version freeze https://github.com/wodby/redis#versions
* Redis now always has persistent volume

### 1.0.0

Initial release
