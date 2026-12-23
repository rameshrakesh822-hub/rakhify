#!/bin/bash

set -e

exec > >(tee /var/log/rakhify-setup.log) 2>&1

echo "Starting RAKHIFY EC2 Setup..."

# UPDATE UBUNTU
apt-get update -y
apt-get upgrade -y

# BASIC TOOLS
apt-get install -y \
    git \
    curl \
    wget \
    unzip \
    ca-certificates \
    gnupg \
    openjdk-21-jre

# INSTALL TERRAFORM
install -m 0755 -d /etc/apt/keyrings

curl -fsSL https://apt.releases.hashicorp.com/gpg \
    | gpg --dearmor -o /etc/apt/keyrings/hashicorp-archive-keyring.gpg

chmod 644 /etc/apt/keyrings/hashicorp-archive-keyring.gpg

echo "deb [signed-by=/etc/apt/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(. /etc/os-release && echo "$VERSION_CODENAME") main" \
    > /etc/apt/sources.list.d/hashicorp.list

apt-get update -y
apt-get install -y terraform

# INSTALL DOCKER
install -m 0755 -d /etc/apt/keyrings

curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
    | gpg --dearmor -o /etc/apt/keyrings/docker.gpg

chmod a+r /etc/apt/keyrings/docker.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
    > /etc/apt/sources.list.d/docker.list

apt-get update -y

apt-get install -y \
    docker-ce \
    docker-ce-cli \
    containerd.io \
    docker-buildx-plugin \
    docker-compose-plugin

systemctl enable docker
systemctl start docker

# INSTALL JENKINS
curl -fsSL https://pkg.jenkins.io/debian-stable/jenkins.io-2026.key \
    -o /usr/share/keyrings/jenkins-keyring.asc

echo "deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/" \
    > /etc/apt/sources.list.d/jenkins.list

apt-get update -y
apt-get install -y jenkins

# JENKINS DOCKER PERMISSION
usermod -aG docker jenkins
usermod -aG docker ubuntu

# ENABLE SERVICES
systemctl enable jenkins
systemctl restart jenkins

echo "=================================="
echo "RAKHIFY EC2 SETUP COMPLETED!"
echo "=================================="

git --version
terraform --version
docker --version
docker compose version
java -version

echo "RAKHIFY setup finished."