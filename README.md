# ChamaConnect Security PoC

!Next.js
!TypeScript
!MongoDB
!Mongoose

This project is a Proof of Concept (PoC) demonstrating the identification and remediation of several common web application vulnerabilities within a Next.js application.

## The Exploit Chain

The original application was vulnerable to a chain of exploits that could lead to a full data breach:

1.  **Insecure Cookie Configuration**: The session cookie lacked `HttpOnly` and `SameSite` flags, making it vulnerable to theft via Cross-Site Scripting (XSS).
2.  **Data Exposure**: An API endpoint leaked sensitive user information, including password hashes and OTP data, which could be used for offline attacks.
3.  **Mass Assignment**: A profile update endpoint allowed users to modify any field in their user document, including their role, enabling privilege escalation.
4.  **BOLA Data Harvest**: After taking over an account, the attacker could exploit a Broken Object Level Authorization (BOLA) vulnerability in the groups API endpoint. By iterating through group IDs (`/api/groups/1`, `/api/groups/2`, etc.), the attacker could exfiltrate data from any group in the system, regardless of their membership status.

## Table of Contents

- How to Set Up and Test This PoC
  - Prerequisites
  - Step 1: Project Setup
  - Step 2: Environment Configuration
  - Step 3: Database Seeding
  - Step 4: Run the Application
  - Step 5: Executing the Tests
- Summary of Security Fixes
- Learn More
- Deploy on Vercel

## How to Set Up and Test This PoC

Follow these steps to set up the environment, seed the database, and test each of the vulnerability remediations.

### Prerequisites

- Node.js (v18 or later)
- A free MongoDB Atlas account.

### Step 1: Project Setup

1.  Clone the repository and navigate into the project directory.
2.  Install dependencies:
    ```bash
    npm install
    ```

### Step 2: Environment Configuration

1.  **Create a MongoDB Cluster**: Log in to your MongoDB Atlas account and create a new, free-tier cluster.
2.  **Create a Database User**: In your Atlas cluster, go to `Database Access` and create a new database user with a username and password. Grant this user `Read and write to any database` permissions.
3.  **Allow Network Access**: Go to `Network Access` and add your current IP address to the IP Access List. This is crucial for your local machine to connect to the database.
4.  **Get Connection String**: In your cluster's `Overview` tab, click `Connect` -> `Drivers`. Copy the connection string (URI).
5.  **Create `.env.local` file**:
    ```bash
    cp .env.example .env.local
    ```
6.  **Edit `.env.local`**:
    *   **`MONGODB_URI`**: Paste the connection string you copied from Atlas. Replace `<password>` with the actual password for the database user you created. Also, ensure the database name in the URI is `chamaconnect`.
    *   **`JWT_SECRET`**: Generate a strong, random secret for signing session tokens. You can use the following command:
        ```bash
        openssl rand -base64 32
        ```
    Your `.env.local` file should look like this:
    ```dotenv
    MONGODB_URI="mongodb+srv://your_user:your_password@your_cluster_url/chamaconnect?retryWrites=true&w=majority"
    JWT_SECRET="your_super_secret_and_long_random_string"
    ```

### Step 3: Database Seeding

Run the seed script to populate your database with test data. This will create three users and one group.

```bash
npm run db:seed
```

After it runs successfully, the script will output the credentials for the test users and the ID of the test group. **Copy the Group ID**—you will need it for testing.

### Step 4: Run the Application

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### Step 5: Executing the Tests

#### Test 1: Secure Cookie Configuration

This test verifies that the session cookie is configured securely to prevent session hijacking.

1.  Log in with any of the test users (e.g., `test@example.com` / `Password123!`).
2.  Open your browser's developer tools (usually by pressing F12).
3.  Go to the `Application` (or `Storage`) tab and find the `Cookies` section for `http://localhost:3000`.
4.  **Verification**: Select the `auth_token` cookie and inspect its properties. You should see that:
    *   `HttpOnly` is checked (✔). This prevents JavaScript from accessing the cookie.
    *   `SameSite` is set to `Strict`. This helps mitigate CSRF attacks.
    *   (Note: The `Secure` flag will only be set when the application is deployed over HTTPS).

#### Test 2: Data Exposure Prevention

This test verifies that sensitive user data (like passwords and OTPs) is not exposed through API endpoints.

1.  Log in with the admin user: `test@example.com` / `Password123!`.
2.  On the dashboard, use the "Update Profile" form to change the First Name to "Updated".
3.  Open your browser's developer tools and go to the `Network` tab.
4.  Find the `update-profile` request that was just made.
5.  **Verification**: Look at the `Response` (or `Preview`) for this request. The returned `user` object should contain `firstName`, `lastName`, and `email`, but it **must not** contain `password`, `otpMessages`, or `blockchainAddress`. This is because of the `select: false` in the Mongoose model and the explicit `.select()` in the API route.

#### Test 3: Mass Assignment Fix

This test verifies that a user cannot maliciously modify their own permissions or other sensitive data that is not meant to be user-editable.

1.  Log in with the admin user: `test@example.com` / `Password123!`.
2.  On the dashboard, use the "Update Profile" form to change the First Name and Last Name.
3.  **Verification**: The API endpoint (`/api/users/update-profile`) is specifically designed to only accept `firstName` and `lastName` from the request body, ignoring any other fields (like `email`, `role`, etc.) that an attacker might try to inject.

#### Test 4: Broken Object Level Authorization (BOLA) Fix

This test verifies that users can only access data for groups they are members of.

**Scenario A: Accessing a group you are a member of**

1.  Log out, then log in with the regular member user:
    *   **Email**: `member@example.com`
    *   **Password**: `Password456!`
2.  On the dashboard, in the "View Group Details" section, paste the **Group ID** you copied from the seed script output.
3.  Click "Fetch Group".
4.  **Expected Result**: You should see the group's details ("General Savings"). This confirms that a valid member can access their group's data.

**Scenario B: Attempting to access a group you are NOT a member of**

1.  Log out, then log in with the non-member user:
    *   **Email**: `nonmember@example.com`
    *   **Password**: `Password789!`
2.  On the dashboard, paste the same **Group ID** into the form.
3.  Click "Fetch Group".
4.  **Expected Result**: You should see an error message: `Forbidden: You are not a member of this group.`. This proves the BOLA fix is working correctly and preventing unauthorized data access.
