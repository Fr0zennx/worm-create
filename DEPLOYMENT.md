# Deploying Worm Bot to a VPS ☁️

This guide will help you deploy the Worm Market Bot to a Virtual Private Server (VPS) like DigitalOcean, AWS EC2, or Hetzner.

## Prerequisites

- A VPS running Linux (Ubuntu 22.04 LTS recommended)
- SSH access to your VPS
- Your `WORM_AUTH_TOKEN` ready

## Step 1: Connect to your VPS

Open your terminal and SSH into your server:
```bash
ssh user@your_vps_ip
```

## Step 2: Install Docker

If Docker is not already installed, run the following command (for Ubuntu/Debian):

```bash
# Update packages
sudo apt update

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group (optional, avoids using sudo for docker)
sudo usermod -aG docker $USER
# You might need to log out and log back in for this to take effect
```

## Step 3: Deployment Options

You have two main ways to deploy:

### Option A: Quick & Easy (Copy Files)

1.  **Create a directory:**
    ```bash
    mkdir worm-bot
    cd worm-bot
    ```

2.  **Copy specific files from your local machine to VPS:**
    (Run these commands from your **local** project folder, NOT the VPS)
    ```bash
    # Replace user@your_vps_ip with your actual details
    scp Dockerfile package.json package-lock.json index.js body.json .dockerignore user@your_vps_ip:~/worm-bot/
    scp -r assets user@your_vps_ip:~/worm-bot/
    ```

3.  **Create .env file on VPS:**
    ```bash
    # On VPS
    nano .env
    ```
    Paste your `WORM_AUTH_TOKEN=...` inside and save (Ctrl+O, Enter, Ctrl+X).

### Option B: Using Git (Recommended)

1.  **Clone your repository:**
    ```bash
    git clone https://github.com/yourusername/worm-create.git
    cd worm-create
    ```

2.  **Create .env file:**
    ```bash
    cp .env.example .env
    nano .env
    # Add your actual token
    ```

## Step 4: Build and Run

1.  **Build the Docker image:**
    ```bash
    docker build -t worm-bot .
    ```

2.  **Run in background:**
    ```bash
    docker run -d \
      --name worm-bot \
      --restart unless-stopped \
      --env-file .env \
      worm-bot
    ```

## Step 5: Verify

Check if the bot is running:
```bash
docker ps
```

View logs:
```bash
docker logs -f worm-bot
```

## Maintenance

- **Stop bot:** `docker stop worm-bot`
- **Restart bot:** `docker restart worm-bot`
- **Update bot:**
  1. `git pull` (or re-upload files)
  2. `docker build -t worm-bot .`
  3. `docker stop worm-bot`
  4. `docker rm worm-bot`
  5. Run the `docker run` command from Step 4 again.
