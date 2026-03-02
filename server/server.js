const express = require('express');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { initDb, getContainer } = require('./db');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../client')));

// Initialize Cosmos DB connection
initDb();

// --- API ENDPOINTS ---

// POST /api/registrations
app.post('/api/registrations', async (req, res) => {
    try {
        const { teamName, college, projectTitle, projectDescription, teamSize, members } = req.body;

        // 1. Validation
        if (!teamName || !college || !projectTitle || !teamSize || !members) {
            return res.status(400).json({ error: 'Missing required fields.' });
        }

        if (teamName.length < 3 || teamName.length > 30) {
            return res.status(400).json({ error: 'Team Name must be between 3 and 30 characters.' });
        }

        if (projectDescription && (projectDescription.length < 30 || projectDescription.length > 300)) {
            return res.status(400).json({ error: 'Project Description must be between 30 and 300 characters.' });
        }

        const size = parseInt(teamSize, 10);
        if (isNaN(size) || size < 1 || size > 6) {
            return res.status(400).json({ error: 'Team size must be between 1 and 6.' });
        }

        if (!Array.isArray(members) || members.length !== size) {
            return res.status(400).json({ error: 'Members array length must equal teamSize.' });
        }

        // Validate members
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const memberEmails = new Set();

        for (let i = 0; i < members.length; i++) {
            const member = members[i];
            if (!member.name || !member.email) {
                return res.status(400).json({ error: `Member ${i + 1} is missing a name or email.` });
            }
            if (!emailRegex.test(member.email)) {
                return res.status(400).json({ error: `Member ${i + 1} has an invalid email format.` });
            }
            if (memberEmails.has(member.email)) {
                return res.status(400).json({ error: `Duplicate email found within the team: ${member.email}` });
            }
            memberEmails.add(member.email);
        }

        // Ensure leader logic
        const hasLeader = members.some(m => m.role === 'Leader');
        if (!hasLeader && members.length > 0) {
            members[0].role = 'Leader';
        }

        const container = getContainer();

        // 2. Uniqueness check for teamName
        const querySpec = {
            query: "SELECT * FROM c WHERE c.teamName = @teamName",
            parameters: [{ name: "@teamName", value: teamName }]
        };

        let existingTeams = [];
        try {
            const { resources } = await container.items.query(querySpec).fetchAll();
            existingTeams = resources;
        } catch (dbErr) {
            console.error("DB Query error, might not be initialized yet:", dbErr.message);
            return res.status(503).json({ error: 'Database service unavailable right now.' });
        }

        if (existingTeams.length > 0) {
            return res.status(409).json({ error: 'Team Name is already taken.' });
        }

        // 3. Save to DB
        const registrationData = {
            id: uuidv4(),
            teamName,
            college,
            projectTitle,
            projectDescription: projectDescription || '',
            teamSize: size,
            members,
            createdAt: new Date().toISOString()
        };

        const { resource } = await container.items.create(registrationData);

        return res.status(201).json({ ok: true, id: resource.id });

    } catch (error) {
        console.error("Error creating registration:", error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
});

// GET /api/registrations (Admin)
app.get('/api/registrations', async (req, res) => {
    const adminPass = req.headers['x-admin-password'];
    if (adminPass !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized.' });
    }

    try {
        const container = getContainer();
        const querySpec = {
            query: "SELECT * FROM c ORDER BY c.createdAt DESC"
        };
        const { resources } = await container.items.query(querySpec).fetchAll();
        return res.json(resources);
    } catch (error) {
        console.error("Error fetching registrations:", error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
});

// DELETE /api/registrations/:id (Admin)
app.delete('/api/registrations/:id', async (req, res) => {
    const adminPass = req.headers['x-admin-password'];
    if (adminPass !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized.' });
    }

    try {
        const id = req.params.id;
        const container = getContainer();

        await container.item(id, id).delete();
        return res.json({ ok: true, deletedId: id });
    } catch (error) {
        if (error.code === 404) {
            return res.status(404).json({ error: 'Registration not found.' });
        }
        console.error("Error deleting registration:", error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});
