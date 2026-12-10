---
description: How to keep a Wodby 1 server's operating system up to date, which components Wodby updates, which ports to keep closed to the public internet, and how Wodby support signs in to your server.
---

# Server security

You keep your server's operating system up to date. Wodby releases updates for the infrastructure components it installs, such as Agent and Edge. See [infrastructure maintenance](maintenance.md).

* [Infrastructure maintenance](maintenance.md)
* [Stacks maintenance](../stacks/maintenance.md)

We release unplanned updates to our infrastructure for all critical security updates and notify all affected customers by email (you cannot unsubscribe from those emails).

!!! warning "Do not independently upgrade the container runtime or Kubernetes"
    Wodby infrastructure uses coordinated, pinned versions of Docker, Kubernetes, containerd, cri-dockerd, and networking components. Uncoordinated package upgrades can make existing applications unavailable.

## Automatic security updates

On Infrastructure 6, Wodby turned on automatic operating-system security updates when the server was connected.

On Infrastructure 7, Wodby doesn't change the server's update settings. Many Ubuntu images install security updates automatically, while Debian images often don't. To check, run:

```shell
apt-config dump APT::Periodic::Unattended-Upgrade
```

If it prints nothing or `"0"`, turn automatic updates on, and answer **Yes** when asked:

```shell
sudo apt-get install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

By default, automatic updates install packages from your distribution's own repositories, not Docker or Kubernetes, and don't reboot the server.

## Install operating-system updates on Infrastructure 7

You can install regular package updates at any time. Applications keep running while packages are updated.

Infrastructure 7 locks Docker, containerd, kubelet, kubeadm and kubectl at the versions Wodby installed, so package upgrades skip them. cri-dockerd and the networking components aren't installed from packages.

1. Check that the locked packages are listed:

    ```shell
    apt-mark showhold
    ```

    The output should include `containerd.io`, `docker-ce`, `docker-ce-cli`, `kubeadm`, `kubectl` and `kubelet`.

2. Install the updates:

    ```shell
    sudo apt-get update
    sudo apt-get upgrade
    ```

3. If a new kernel was installed, reboot the server during a maintenance window with `sudo reboot`. Kernel updates take effect only after a reboot. On Ubuntu, the file `/var/run/reboot-required` exists when an update needs one. All applications on the server are unavailable until it has started again, usually for a few minutes.
4. Check that your applications are accessible over HTTP and HTTPS and that the server is healthy in the Dashboard.

Wodby never reboots your server. Avoid updating or rebooting while a deployment or backup is running.

!!! warning "Keep the locked versions"
    Don't unlock the packages with `apt-mark unhold`, don't run `apt-get full-upgrade` or `apt-get dist-upgrade`, and don't turn swap back on. To upgrade to a new Ubuntu or Debian release, or to change Docker or Kubernetes, contact [Wodby support](../support.md) first.

## Network access

Keep Kubernetes API, kubelet, and etcd ports inaccessible from the public internet. Public application traffic normally requires ports 80 and 443, plus the documented NodePort range when an application exposes a direct service. See [UFW configuration](ufw.md).

## Wodby support access

Wodby support can sign in to your server as root over SSH to investigate a problem or repair the infrastructure. Each sign-in uses a short-lived certificate that works only on your server, for at most four hours.

Every certificate issued for your server appears in the server's task history as **Wodby support SSH access**. The task shows who from Wodby support requested it, why, and until when it is valid. It also shows the certificate's serial number, which your server's SSH log records with every sign-in that uses it.

To allow this, Wodby adds its certificate authority to your server's SSH settings: the files in `/etc/ssh/wodby` and a section of the SSH configuration marked `Wodby support access`. Your own keys and other SSH settings stay as they are. On AWS Lightsail, browser-based SSH keeps working.

Don't edit or remove these settings. Without them, Wodby support can't sign in to help you. If your firewall allows SSH only from your own addresses, Wodby support may ask you for access when needed.

Servers connected earlier have a Wodby SSH key in root's authorized keys. Wodby removes it once certificate access works on the server.
