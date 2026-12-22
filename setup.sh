#!/usr/bin/env bash
#
# setup_mongodb_redis.sh
# Installs MongoDB 8.0 and Redis, then verifies both services are running.
# Tested on Ubuntu 24.04 (noble).
#
set -euo pipefail

# -------------------------
# Helper functions
# -------------------------
log()  { echo -e "\n\033[1;34m[INFO]\033[0m $*"; }
ok()   { echo -e "\033[1;32m[ OK ]\033[0m $*"; }
warn() { echo -e "\033[1;33m[WARN]\033[0m $*"; }
err()  { echo -e "\033[1;31m[FAIL]\033[0m $*" >&2; }

require_root() {
    if [[ $EUID -ne 0 ]]; then
        err "This script must be run as root (use sudo)."
        exit 1
    fi
}

# Check if a systemd service exists
service_exists() {
    systemctl list-unit-files --type=service 2>/dev/null | grep -q "^$1\.service" \
        || systemctl list-unit-files --type=service 2>/dev/null | grep -q "^$1\.service"
}

# Wait until a service is "active", with a timeout
wait_for_service() {
    local svc="$1"
    local timeout="${2:-30}"
    local count=0

    log "Waiting for $svc to become active (timeout ${timeout}s)..."
    until systemctl is-active --quiet "$svc"; do
        sleep 1
        ((count++))
        if (( count >= timeout )); then
            err "$svc did not become active within ${timeout}s."
            systemctl status "$svc" --no-pager || true
            return 1
        fi
    done
    ok "$svc is active."
}

# Install a service only if its package is not already installed
pkg_installed() { dpkg -s "$1" >/dev/null 2>&1; }

# -------------------------
# Pre-flight
# -------------------------
require_root

log "Updating apt package index..."
apt-get update -y
apt-get install -y lsb-release curl gnupg ca-certificates apt-transport-https

# =========================================================
# 1. MongoDB 8.0
# =========================================================
if pkg_installed mongodb-org; then
    ok "mongodb-org is already installed, skipping installation."
else
    log "Installing MongoDB 8.0..."

    curl -fsSL https://www.mongodb.org/static/pgp/server-8.0.asc \
        | gpg -o /usr/share/keyrings/mongodb-server-8.0.gpg --dearmor --yes

    echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu noble/mongodb-org/8.0 multiverse" \
        | tee /etc/apt/sources.list.d/mongodb-org-8.0.list

    apt-get update -y
    apt-get install -y mongodb-org
fi

log "MongoDB version:"
mongod --version | head -n 1

systemctl enable mongod
systemctl start mongod

if systemctl is-active --quiet mongod; then
    ok "mongod service is running."
else
    err "mongod service is NOT running."
    systemctl status mongod --no-pager || true
    exit 1
fi

# =========================================================
# 2. Redis
# =========================================================
if pkg_installed redis; then
    ok "redis package is already installed, skipping installation."
else
    log "Installing Redis..."

    curl -fsSL https://packages.redis.io/gpg \
        | gpg --dearmor -o /usr/share/keyrings/redis-archive-keyring.gpg --yes
    chmod 644 /usr/share/keyrings/redis-archive-keyring.gpg

    echo "deb [signed-by=/usr/share/keyrings/redis-archive-keyring.gpg] https://packages.redis.io/deb $(lsb_release -cs) main" \
        | tee /etc/apt/sources.list.d/redis.list

    apt-get update -y
    apt-get install -y redis
fi

# Redis package may ship as `redis` (from packages.redis.io) or `redis-server`
REDIS_UNIT=""
for unit in redis-server redis; do
    if systemctl list-unit-files --type=service | grep -q "^${unit}\.service"; then
        REDIS_UNIT="$unit"
        break
    fi
done

if [[ -z "$REDIS_UNIT" ]]; then
    err "Could not find a redis systemd unit (redis-server or redis)."
    exit 1
fi
log "Using Redis systemd unit: $REDIS_UNIT"

systemctl enable "$REDIS_UNIT"
systemctl start "$REDIS_UNIT"

if systemctl is-active --quiet "$REDIS_UNIT"; then
    ok "$REDIS_UNIT service is running."
else
    err "$REDIS_UNIT service is NOT running."
    systemctl status "$REDIS_UNIT" --no-pager || true
    exit 1
fi

# =========================================================
# 3. Final verification
# =========================================================
log "Verifying connectivity..."

if pgrep -x mongod >/dev/null; then
    ok "mongod process detected."
else
    warn "No mongod process found."
fi

if redis-cli ping 2>/dev/null | grep -q PONG; then
    ok "Redis responded to PING."
else
    warn "Redis did not respond to PING."
fi

log "Service summary:"
systemctl --no-pager --type=service --state=running | grep -E 'mongod|redis' || true

ok "Setup complete. MongoDB and Redis are installed and running."


# # 1. Save the script
# nano setup_mongodb_redis.sh

# # 2. Make it executable
# chmod +x setup_mongodb_redis.sh

# # 3. Run as root
# sudo ./setup_mongodb_redis.sh

# curl -fsSL https://www.mongodb.org/static/pgp/server-8.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-8.0.gpg --dearmor
# echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu noble/mongodb-org/8.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-8.0.list
# sudo apt update
# sudo apt install -y mongodb-org
# mongod --version
# sudo systemctl enable mongod
# sudo systemctl start mongod
# sudo systemctl status mongod


# sudo apt update
# sudo apt install -y lsb-release curl gpg
# curl -fsSL https://packages.redis.io/gpg | sudo gpg --dearmor -o /usr/share/keyrings/redis-archive-keyring.gpg
# sudo chmod 644 /usr/share/keyrings/redis-archive-keyring.gpg
# echo "deb [signed-by=/usr/share/keyrings/redis-archive-keyring.gpg] https://packages.redis.io/deb $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/redis.list
# sudo apt update
# sudo apt install -y redis

# sudo systemctl enable redis-server
# sudo systemctl start redis-server
# sudo systemctl status redis-server

# redis-cli