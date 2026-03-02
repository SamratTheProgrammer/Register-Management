# Hackathon Registration Portal

A professional Hackathon Registration Portal built with a static frontend (HTML, CSS, Vanilla JS) and Node.js + Express backend, storing data in Azure Cosmos DB NoSQL.

## Project Structure
- `/client`: Static frontend files (HTML, CSS, JS).
- `/server`: Node.js Express API and Cosmos DB client.

## Setup Instructions

### 1. Create Cosmos DB NoSQL
- Go to Azure Portal.
- Create a new "Azure Cosmos DB for NoSQL" account.
- Note the URI and Primary Key.
- Create a new database named `HackathonDB`.
- Create a new container named `Registrations` within `HackathonDB`. Let the partition key be `/id`.

### 2. Configure Environment Variables
Inside the `/server` directory, create a `.env` file based on `.env.example`:
```env
COSMOS_URI=your_cosmos_db_uri
COSMOS_KEY=your_cosmos_db_key
COSMOS_DATABASE=HackathonDB
COSMOS_CONTAINER=Registrations
ADMIN_PASSWORD=your_secure_admin_password
PORT=3000
```

### 3. Running Locally
Navigate to the `/server` directory and install dependencies:
```bash
cd server
npm install
```

Run the server:
```bash
node server.js
```
The frontend will be served statically from the backend at `http://localhost:3000`. You can access the registration page at `/` and the admin panel at `/admin.html`.

### 4. Deployment
#### Deploying to Azure App Service
1. Create a Web App on Azure App Service (Node.js runtime).
2. Set the Environment variables corresponding to the `.env` file under the App Service Configuration settings.
3. Deploy the project files. The `server.js` serves the `/client` directory statically as `/`. 
4. The start command will be `node server.js`.
