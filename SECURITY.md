# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 6.x     | :white_check_mark: |
| < 6.0   | :x:                |

## Reporting a Vulnerability

Please report security vulnerabilities by opening a private security advisory on GitHub.

**Do not** report security vulnerabilities through public GitHub issues.

We will respond within 48 hours and work with you to understand and resolve the issue.

# sudo ss -tulpn

Netid State Recv-Q Send-Q Local Address:Port Peer Address:Port Process
udp UNCONN 0 0 127.0.0.54:53 0.0.0.0:* users:(("systemd-resolve",pid=475,fd=16))
udp UNCONN 0 0 127.0.0.53%lo:53 0.0.0.0:* users:(("systemd-resolve",pid=475,fd=14))
tcp LISTEN 0 511 0.0.0.0:443 0.0.0.0:* users:(("node /root/apps",pid=5092,fd=31))
tcp LISTEN 0 4096 0.0.0.0:22 0.0.0.0:* users:(("sshd",pid=978,fd=3),("systemd",pid=1,fd=170))
tcp LISTEN 0 4096 127.0.0.1:27017 0.0.0.0:* users:(("mongod",pid=725,fd=9))
tcp LISTEN 0 4096 127.0.0.53%lo:53 0.0.0.0:* users:(("systemd-resolve",pid=475,fd=15))
tcp LISTEN 0 200 127.0.0.1:5432 0.0.0.0:* users:(("postgres",pid=20390,fd=7))
tcp LISTEN 0 511 127.0.0.1:6379 0.0.0.0:* users:(("redis-server",pid=734,fd=20))
tcp LISTEN 0 4096 127.0.0.54:53 0.0.0.0:* users:(("systemd-resolve",pid=475,fd=17))
tcp LISTEN 0 200 [::1]:5432 [::]:* users:(("postgres",pid=20390,fd=6))
tcp LISTEN 0 511 [::1]:6379 [::]:* users:(("redis-server",pid=734,fd=21))
tcp LISTEN 0 4096 [::]:22 [::]:* users:(("sshd",pid=978,fd=4),("systemd",pid=1,fd=171))

# sudo ufw status

Status: active

To Action From

---

OpenSSH ALLOW Anywhere
443 ALLOW Anywhere
OpenSSH (v6) ALLOW Anywhere (v6)
443 (v6) ALLOW Anywhere (v6)
