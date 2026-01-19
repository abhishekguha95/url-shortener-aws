# Deployment Learning Guide: URL Shortener on AWS

This guide is designed to not just tell you *what* to do, but *why* you are doing it. We are moving from a "Local Docker" setup to a "Production AWS" setup.

## The Mental Model: Mapping Local to Cloud

| Local Component | AWS Service | Why the Switch? |
| :--- | :--- | :--- |
| **Docker Compose** | **ECS (Elastic Container Service)** or **EC2** | Compose is great for one machine. ECS/EC2 manages containers across a fleet of servers (or just one robust one). |
| **Postgres Container** | **RDS (Relational Database Service)** | Data persistence in containers is risky. RDS is a managed service that handles backups, updates, and scaling for you. |
| **Localstack SQS** | **Amazon SQS** | Localstack is a simulation. AWS SQS is the real, infinitely scalable queue service. |
| `.env` file | **AWS Parameter Store** or **Secrets Manager** | Storing secrets in plain text files is insecure. AWS Secrets Manager rotates and encrypts them. |
| **Localhost:3000** | **Load Balancer (ALB) + Domain** | You need a stable public entry point that distributes traffic and handles SSL (HTTPS). |

---

## Step-by-Step Deployment (Manual Learning Path)

We will use the **"EC2 + Docker"** approach first. It's the closest to your local setup and the best way to understand the basics before letting managed services (like ECS) hide the magic.

### Phase 1: The Database (RDS)
**Goal:** a Postgres database that lives outside your code.
1.  **Go to AWS Console -> RDS**.
2.  **Create Database**: Standard Create -> PostgreSQL.
3.  **Template**: "Free Tier" (to save money).
4.  **Settings**: Name it `url-shortener-db`. Set a master username/password (Save these!).
5.  **Connectivity**: Public access: **No** (Security practice: Only your app should talk to it).
6.  *Learning Moment*: You will get an "Endpoint" URL (e.g., `db.xyz.us-east-1.rds.amazonaws.com`). This replaces `postgres` in your `DATABASE_URL`.

### Phase 2: The Queue (SQS)
**Goal:** An infinite buffer for your analytics events.
1.  **Go to AWS Console -> SQS**.
2.  **Create Queue**: Type: **Standard**. Name: `analytics-queue`.
3.  **URL**: Copy the URL (e.g., `https://sqs.us-east-1.amazonaws.com/123/analytics-queue`).
4.  *Learning Moment*: This replaces `http://localhost:4566/0000/analytics-queue`.

### Phase 3: The Container Registry (ECR)
**Goal:** A place to store your compiled code (Docker images).
1.  **Go to AWS Console -> ECR**.
2.  **Create Repository**:
    - `url-shortener-api`
    - `url-shortener-worker`
3.  **Push Commands**: AWS gives you the exact commands to login, build, and push your docker images from your local machine.

### Phase 4: The Server (EC2)
**Goal:** A computer in the cloud to run your Docker containers.
1.  **Go to AWS Console -> EC2**.
2.  **Launch Instance**: Amazon Linux 2023 or Ubuntu.
3.  **Key Pair**: Create one so you can SSH in.
4.  **Security Group** (Firewall):
    - Allow SSH (Port 22) from My IP.
    - Allow HTTP (Port 80) from Anywhere (0.0.0.0/0).
5.  **IAM Role** (Crucial Step):
    - Create a Role with `AmazonSQSFullAccess` and `AmazonEC2ContainerRegistryReadOnly`.
    - Attach this role to your instance.
    - *Why?*: This lets your code access SQS and ECR *without* hardcoding `AWS_ACCESS_KEY_ID` in your .env file!

### Phase 5: The "Go Live"
1.  **SSH into EC2**: `ssh -i my-key.pem ec2-user@<public-ip>`
2.  **Install Docker**:
    ```bash
    sudo yum update -y
    sudo yum install docker -y
    sudo service docker start
    sudo usermod -a -G docker ec2-user
    ```
3.  **Authenticate Docker**: `aws ecr get-login-password ... | docker login ...`
4.  **Run API**:
    ```bash
    docker run -d -p 80:3000 \
      -e DATABASE_URL="postgresql://user:pass@rds-endpoint:5432/db" \
      -e QUEUE_URL="https://sqs..." \
      -e JWT_SECRET="prod-secret" \
      --name api \
      <your-ecr-uri>/url-shortener-api:latest
    ```
5.  **Run Worker**:
    ```bash
    docker run -d \
      -e DATABASE_URL="..." \
      -e QUEUE_URL="..." \
      --name worker \
      <your-ecr-uri>/url-shortener-worker:latest
    ```

### Verification
- Visit `http://<ec2-public-ip>/health`.
- Register a user and shorten a URL.
- Check the RDS table to see if data appears!

---
## Level 2: The "Bus Factor" (Load Balancers + Autoscaling)
**Problem:** In Level 1, if your EC2 instance dies, your app is down. If you get 1 million users, that one EC2 melts.
**Solution:** Don't rely on one server. Rely on a fleet.

### Phase 6: Application Load Balancer (ALB)
**Goal:** A simplified "Front Door" that routes traffic to healthy servers.
1.  **Create Target Group**: Define a group of EC2 instances listening on Port 80.
2.  **Create Load Balancer**: Select ALB. Attach it to your Target Group.
3.  **Why?**
    - **SSL Termination**: You upload your certificate (ACM) to the ALB, not the server.
    - **Health Checks**: ALB pings `/health`. If a server fails, ALB stops sending users there.

### Phase 7: Auto Scaling Group (ASG)
**Goal:** Automatically create/destroy servers based on demand.
1.  **Launch Template**: Take your "Go Live" commands (Phase 5) and put them in a startup script (User Data).
2.  **Create ASG**: Tell AWS "Keep 2 instances running at all times. If CPU > 70%, add 2 more."
3.  **Magic**: You can now kill an EC2 instance manually. The ASG will notice and spawn a fresh replacement immediately.

---

## Level 3: Stop Managing Servers (ECS Fargate)
**Problem:** Managing EC2 updates, security patches, and Docker versions is boring work.
**Solution:** Container Orchestration (Serverless Containers).

### Phase 8: ECS Fargate
**Goal:** Just tell AWS "Run this Docker image." AWS finds the computer.
1.  **Create Cluster**: A logical grouping (e.g., `production-cluster`).
2.  **Task Definition**: A blueprint (Json) that describes your container (Image URL, CPU, Memory, Env Vars).
3.  **Service**: Runs the Task Definition.
    - Connects to your **ALB**.
    - Handles **Auto Scaling** automatically.
    - **No SSH**: You never log in. Logs go to CloudWatch.
**Result**: This is the modern standard for 90% of companies.

---

## Level 4: Infrastructure as Code (IaC)
**Problem:** Clicking around the console is error-prone. "Did I enable port 80? I forgot."
**Solution:** Define your infrastructure in code (Terraform or AWS CDK).

### Phase 9: Terraform / CDK
**Goal:** Recreate your entire startup with one command: `terraform apply`.
**Concept**:
```hcl
resource "aws_db_instance" "default" {
  engine = "postgres"
  instance_class = "db.t3.micro"
}

resource "aws_ecs_service" "app" {
  name = "url-shortener"
  desired_count = 2
}
```
**Why?**
- **Version Control**: Your infrastructure history is in Git.
- **Replicability**: Spin up `staging`, `prod`, and `dr` environments identically.

---

## Level 5: Sleep at Night (Observability)
**Problem:** Users are complaining the site is slow, but you don't know why.
**Solution:** Metrics, Logs, and Tracing.

### Phase 10: CloudWatch & X-Ray
1.  **Structured Logs**: Your App is already sending JSON logs. Stream them to **CloudWatch Logs Insights**.
    - Query: `fields @timestamp, msg | filter level = "error"`
2.  **Alarms**:
    - "If `5xx` error rate > 1% for 5 minutes, page me (PagerDuty/SNS)."
    - "If SQS Queue Depth > 1000, scale up Worker."
3.  **distributed Tracing (X-Ray)**:
    - See the full path: `Request -> ALB -> API -> DB -> SQS -> Worker`.
    - Find exactly which step is slow.

---
## Final Summary: The Journey
1.  **Student**: Run code on `localhost`.
2.  **Junior**: Run code on one EC2 (Manual).
3.  **Mid-Level**: Run highly available (ALB + ASG).
4.  **Senior**: Automated, Serverless (ECS Fargate + Terraform + Observability).

You are currently at **Step 2**. The best way to learn is to try to break it, then move to **Step 3** to fix the breakage.
