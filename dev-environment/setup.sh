#!/bin/bash

# Install Node.js and pnpm
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pnpm

# Install Python and pip
sudo apt-get install -y python3.9 python3-pip

# Install Docker and Docker Compose
sudo apt-get install -y docker.io docker-compose
