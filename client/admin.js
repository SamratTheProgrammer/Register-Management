document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const loginOverlay = document.getElementById('loginOverlay');
    const dashboardContent = document.getElementById('dashboardContent');
    const loginForm = document.getElementById('loginForm');
    const adminPasswordInput = document.getElementById('adminPassword');
    const logoutBtn = document.getElementById('logoutBtn');

    // Table and filters
    const tableBody = document.getElementById('tableBody');
    const searchInput = document.getElementById('searchInput');
    const filterCollege = document.getElementById('filterCollege');
    const filterSize = document.getElementById('filterSize');
    const totalCount = document.getElementById('totalCount');
    const exportCsvBtn = document.getElementById('exportCsvBtn');

    // Modals
    const detailsModal = document.getElementById('detailsModal');
    const closeDetailsBtn = document.getElementById('closeDetailsBtn');
    const deleteModal = document.getElementById('deleteModal');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

    // State
    let token = localStorage.getItem('adminToken') || '';
    let registrations = [];
    let deleteTargetId = null;

    // --- Authentication ---
    if (token) {
        showDashboard();
    }

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        token = adminPasswordInput.value.trim();
        localStorage.setItem('adminToken', token);
        showDashboard();
    });

    logoutBtn.addEventListener('click', () => {
        token = '';
        localStorage.removeItem('adminToken');
        dashboardContent.style.display = 'none';
        loginOverlay.style.display = 'flex';
        adminPasswordInput.value = '';
    });

    function showDashboard() {
        loginOverlay.style.display = 'none';
        dashboardContent.style.display = 'block';
        fetchRegistrations();
    }

    // --- Data Fetching ---
    async function fetchRegistrations() {
        tableBody.innerHTML = '<tr><td colspan="7" class="empty-state">Loading registrations...</td></tr>';
        try {
            const res = await fetch('/api/registrations', {
                headers: { 'x-admin-password': token }
            });
            if (res.status === 401) {
                showToast("Invalid password.", "error");
                logoutBtn.click();
                return;
            }
            if (!res.ok) throw new Error("Failed to fetch");

            const data = await res.json();
            registrations = data;
            populateCollegesDropdown();
            renderTable();
            showToast("Data loaded successfully.", "success");
        } catch (error) {
            console.error(error);
            showToast("Error loading data.", "error");
            tableBody.innerHTML = '<tr><td colspan="7" class="empty-state" style="color:red">Failed to load data.</td></tr>';
        }
    }

    function populateCollegesDropdown() {
        const colleges = [...new Set(registrations.map(r => r.college))].sort();
        const currentVal = filterCollege.value;
        filterCollege.innerHTML = '<option value="">All Colleges</option>';
        colleges.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c;
            opt.textContent = c;
            filterCollege.appendChild(opt);
        });
        if (colleges.includes(currentVal)) {
            filterCollege.value = currentVal;
        }
    }

    function getFilteredData() {
        const query = searchInput.value.toLowerCase();
        const col = filterCollege.value;
        const size = filterSize.value;

        return registrations.filter(r => {
            const matchQuery = !query ||
                r.teamName.toLowerCase().includes(query) ||
                r.projectTitle.toLowerCase().includes(query) ||
                r.members.some(m => m.email.toLowerCase().includes(query) || m.name.toLowerCase().includes(query));
            const matchCol = !col || r.college === col;
            const matchSize = !size || r.teamSize.toString() === size;

            return matchQuery && matchCol && matchSize;
        });
    }

    // --- Rendering ---
    function renderTable() {
        const filtered = getFilteredData();
        totalCount.textContent = `Total: ${filtered.length}`;

        if (filtered.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" class="empty-state">No registrations found.</td></tr>';
            return;
        }

        tableBody.innerHTML = filtered.map(r => {
            const leader = r.members[0] || {};
            const date = new Date(r.createdAt).toLocaleDateString();
            return `
                <tr>
                    <td style="font-weight: 500">${r.teamName}</td>
                    <td>${r.college}</td>
                    <td>${r.teamSize}</td>
                    <td>${leader.name || '-'}</td>
                    <td>${leader.email || '-'}</td>
                    <td>${date}</td>
                    <td class="actions-col">
                        <button class="btn btn-secondary view-btn" style="padding:0.25rem 0.5rem; font-size: 0.8rem;" data-id="${r.id}">View</button>
                        <button class="btn btn-danger delete-btn" style="padding:0.25rem 0.5rem; font-size: 0.8rem;" data-id="${r.id}" data-name="${r.teamName}">Del</button>
                    </td>
                </tr>
            `;
        }).join('');

        // Attach listeners
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => openDetailsModal(e.target.dataset.id));
        });
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => confirmDelete(e.target.dataset.id, e.target.dataset.name));
        });
    }

    // --- Filters Listeners ---
    searchInput.addEventListener('input', renderTable);
    filterCollege.addEventListener('change', renderTable);
    filterSize.addEventListener('change', renderTable);

    // --- Details Modal ---
    function openDetailsModal(id) {
        const r = registrations.find(x => x.id === id);
        if (!r) return;

        document.getElementById('modalTeamName').textContent = r.teamName;

        document.getElementById('modalTeamInfo').innerHTML = `
            <h4>Team Info</h4>
            <div style="margin-bottom:0.5rem"><strong>ID:</strong> <span style="font-family:monospace">${r.id}</span></div>
            <div style="margin-bottom:0.5rem"><strong>College:</strong> ${r.college}</div>
            <div style="margin-bottom:0.5rem"><strong>Size:</strong> ${r.teamSize}</div>
            <div style="margin-bottom:0.5rem"><strong>Registered:</strong> ${new Date(r.createdAt).toLocaleString()}</div>
        `;

        document.getElementById('modalProjectInfo').innerHTML = `
            <h4>Project Idea</h4>
            <div style="margin-bottom:0.5rem"><strong>Title:</strong> ${r.projectTitle}</div>
            <div style="margin-bottom:0.5rem;"><strong>Description:</strong></div>
            <p style="background:var(--bg-color); padding: 0.5rem; border-radius:4px; font-size:0.9rem;">${r.projectDescription || '<em>No description provided.</em>'}</p>
        `;

        document.getElementById('modalMembersList').innerHTML = r.members.map((m, idx) => `
            <div style="background:var(--bg-color); padding: 0.75rem; border-radius:4px; margin-bottom: 0.5rem;">
                <strong>Member ${idx + 1} (${m.role})</strong><br>
                👤 ${m.name}<br>
                📧 <a href="mailto:${m.email}">${m.email}</a>
                ${m.phone ? `<br>📞 ${m.phone}` : ''}
            </div>
        `).join('');

        const jsonView = document.getElementById('jsonView');
        jsonView.textContent = JSON.stringify(r, null, 2);
        jsonView.style.display = 'none';

        detailsModal.classList.add('active');
    }

    document.getElementById('toggleJsonBtn').addEventListener('click', () => {
        const jsonView = document.getElementById('jsonView');
        jsonView.style.display = jsonView.style.display === 'none' ? 'block' : 'none';
    });

    closeDetailsBtn.addEventListener('click', () => detailsModal.classList.remove('active'));

    // --- Delete Functionality ---
    function confirmDelete(id, name) {
        deleteTargetId = id;
        document.getElementById('deleteTeamName').textContent = name;
        deleteModal.classList.add('active');
    }

    cancelDeleteBtn.addEventListener('click', () => {
        deleteTargetId = null;
        deleteModal.classList.remove('active');
    });

    confirmDeleteBtn.addEventListener('click', async () => {
        if (!deleteTargetId) return;
        const btn = confirmDeleteBtn;
        btn.textContent = 'Deleting...';
        btn.disabled = true;

        try {
            const res = await fetch(`/api/registrations/${deleteTargetId}`, {
                method: 'DELETE',
                headers: { 'x-admin-password': token }
            });

            if (res.ok) {
                showToast("Registration deleted.", "success");
                registrations = registrations.filter(r => r.id !== deleteTargetId);
                populateCollegesDropdown();
                renderTable();
            } else {
                showToast("Failed to delete.", "error");
            }
        } catch (err) {
            console.error(err);
            showToast("Network error.", "error");
        } finally {
            btn.textContent = 'Yes, Delete';
            btn.disabled = false;
            deleteTargetId = null;
            deleteModal.classList.remove('active');
        }
    });

    // --- CSV Export ---
    exportCsvBtn.addEventListener('click', () => {
        const filtered = getFilteredData();
        if (filtered.length === 0) {
            showToast("No data to export.", "error");
            return;
        }

        // CSV Header
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "ID,Team Name,College,Team Size,Project Title,Created At,Role,Name,Email,Phone\n";

        // Flatten data (one row per member for thoroughness)
        filtered.forEach(r => {
            const commonData = `"${r.id}","${r.teamName.replace(/"/g, '""')}","${r.college.replace(/"/g, '""')}","${r.teamSize}","${r.projectTitle.replace(/"/g, '""')}","${r.createdAt}"`;

            r.members.forEach(m => {
                const memberData = `"${m.role}","${m.name.replace(/"/g, '""')}","${m.email.replace(/"/g, '""')}","${(m.phone || '').replace(/"/g, '""')}"`;
                csvContent += `${commonData},${memberData}\n`;
            });
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `hackathon_registrations_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast("CSV exported successfully.", "success");
    });

    // --- Helpers ---
    function showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast show ${type}`;
        setTimeout(() => {
            toast.className = 'toast';
        }, 3000);
    }
});
