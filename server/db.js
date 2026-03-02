const { CosmosClient } = require('@azure/cosmos');
require('dotenv').config();

const endpoint = process.env.COSMOS_URI;
const key = process.env.COSMOS_KEY;
const databaseId = process.env.COSMOS_DATABASE || 'HackathonDB';
const containerId = process.env.COSMOS_CONTAINER || 'Registrations';

let client, database, container;

async function initDb() {
  if (!endpoint || !key) {
    console.warn("COSMOS_URI or COSMOS_KEY not provided. Database operations will fail unless set.");
    return;
  }
  
  try {
    client = new CosmosClient({ endpoint, key });
    
    // Attempt to create database if it doesn't exist
    const { database: db } = await client.databases.createIfNotExists({ id: databaseId });
    database = db;
    
    // Attempt to create container if it doesn't exist
    const { container: cont } = await database.containers.createIfNotExists({
      id: containerId,
      partitionKey: { paths: ['/id'] }
    });
    container = cont;
    
    console.log(`Successfully connected to Cosmos DB: ${databaseId} / ${containerId}`);
  } catch (error) {
    console.error("Error initializing Cosmos DB:", error.message);
  }
}

function getContainer() {
  if (!container) {
    if (client) {
      container = client.database(databaseId).container(containerId);
    } else {
      throw new Error("Cosmos DB client is not initialized.");
    }
  }
  return container;
}

module.exports = { initDb, getContainer };
