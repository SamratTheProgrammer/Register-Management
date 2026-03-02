document.addEventListener('DOMContentLoaded', () => {
    // Stepper elements
    const steps = [
        document.getElementById('step1'),
        document.getElementById('step2'),
        document.getElementById('step3')
    ];
    const indicators = [
        document.getElementById('indicator-step1'),
        document.getElementById('indicator-step2'),
        document.getElementById('indicator-step3')
    ];
    const lines = document.querySelectorAll('.step-line');

    // Form elements
    const form = document.getElementById('registrationForm');
    const teamNameInput = document.getElementById('teamName');
    const collegeInput = document.getElementById('college');
    const projectTitleInput = document.getElementById('projectTitle');
    const projectDescInput = document.getElementById('projectDescription');
    const teamSizeSelect = document.getElementById('teamSize');
    const membersContainer = document.getElementById('membersContainer');
    const membersError = document.getElementById('membersError');
    const summaryView = document.getElementById('summaryView');
    const confirmationCheckbox = document.getElementById('confirmation');
    const submitBtn = document.getElementById('submitBtn');

    // Buttons
    const nextToStep2 = document.getElementById('nextToStep2');
    const nextToStep3 = document.getElementById('nextToStep3');
    const backToStep1 = document.getElementById('backToStep1');
    const backToStep2 = document.getElementById('backToStep2');

    let currentStep = 0;

    // --- Navigation Functions ---
    function updateStepper() {
        steps.forEach((step, idx) => {
            if (idx === currentStep) step.classList.add('active');
            else step.classList.remove('active');
        });

        indicators.forEach((indicator, idx) => {
            indicator.classList.remove('active', 'completed');
            if (idx === currentStep) {
                indicator.classList.add('active');
            } else if (idx < currentStep) {
                indicator.classList.add('completed');
            }
        });

        lines.forEach((line, idx) => {
            if (idx < currentStep) line.classList.add('completed');
            else line.classList.remove('completed');
        });
    }

    function showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast show ${type}`;
        setTimeout(() => {
            toast.className = 'toast';
        }, 3000);
    }

    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function removeValidationStyles(elements) {
        elements.forEach(el => el.classList.remove('is-invalid'));
    }

    // --- Validation Functions ---
    function validateStep1() {
        let isValid = true;
        const requiredFields = [teamNameInput, collegeInput, projectTitleInput];
        removeValidationStyles([...requiredFields, projectDescInput, teamSizeSelect]);

        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                field.classList.add('is-invalid');
                isValid = false;
            }
        });

        if (teamNameInput.value.length < 3 || teamNameInput.value.length > 30) {
            teamNameInput.classList.add('is-invalid');
            isValid = false;
            showToast("Team name must be 3-30 characters.", "error");
        }

        const pd = projectDescInput.value.trim();
        if (pd && (pd.length < 30 || pd.length > 300)) {
            projectDescInput.classList.add('is-invalid');
            isValid = false;
            showToast("Project description must be 30-300 characters.", "error");
        }

        if (!teamSizeSelect.value) {
            teamSizeSelect.classList.add('is-invalid');
            isValid = false;
        }

        return isValid;
    }

    function validateStep2() {
        let isValid = true;
        membersError.textContent = '';

        const size = parseInt(teamSizeSelect.value, 10);
        const emails = new Set();

        for (let i = 0; i < size; i++) {
            const nameInput = document.getElementById(`member-name-${i}`);
            const emailInput = document.getElementById(`member-email-${i}`);
            const phoneInput = document.getElementById(`member-phone-${i}`); // optional
            // remove prev error states
            removeValidationStyles([nameInput, emailInput]);

            if (!nameInput.value.trim()) {
                nameInput.classList.add('is-invalid');
                isValid = false;
            }
            const email = emailInput.value.trim();
            if (!email || !validateEmail(email)) {
                emailInput.classList.add('is-invalid');
                isValid = false;
            } else {
                if (emails.has(email)) {
                    emailInput.classList.add('is-invalid');
                    membersError.textContent = `Duplicate email found: ${email}`;
                    isValid = false;
                }
                emails.add(email);
            }
        }

        if (!isValid && !membersError.textContent) {
            membersError.textContent = "Please fill out all required fields with valid info.";
        }
        return isValid;
    }

    // --- Dynamic Content Generation ---
    function generateMemberInputs() {
        const size = parseInt(teamSizeSelect.value, 10);
        // Save old values if they exist
        const oldData = [];
        for (let i = 0; i < 6; i++) {
            const name = document.getElementById(`member-name-${i}`);
            if (name) {
                oldData.push({
                    name: name.value,
                    email: document.getElementById(`member-email-${i}`).value,
                    phone: document.getElementById(`member-phone-${i}`).value,
                    role: document.getElementById(`member-role-${i}`).value
                });
            }
        }

        membersContainer.innerHTML = '';
        for (let i = 0; i < size; i++) {
            const isLeader = i === 0;
            const data = oldData[i] || { name: '', email: '', phone: '', role: isLeader ? 'Leader' : 'Developer' };

            const card = document.createElement('div');
            card.className = 'member-card';
            card.innerHTML = `
                <h3>Member ${i + 1} ${isLeader ? '(Leader)' : ''}</h3>
                <div class="member-grid">
                    <div class="form-group">
                        <label>Full Name <span class="required">*</span></label>
                        <input type="text" id="member-name-${i}" required placeholder="John Doe" value="${data.name}">
                    </div>
                    <div class="form-group">
                        <label>Email <span class="required">*</span></label>
                        <input type="email" id="member-email-${i}" required placeholder="john@example.com" value="${data.email}">
                    </div>
                    <div class="form-group">
                        <label>Phone <span class="optional">(Optional)</span></label>
                        <input type="tel" id="member-phone-${i}" placeholder="+1 234 567 890" value="${data.phone}">
                    </div>
                    <div class="form-group">
                        <label>Role</label>
                        <select id="member-role-${i}" ${isLeader ? 'disabled' : ''}>
                            <option value="Leader" ${data.role === 'Leader' ? 'selected' : ''}>Leader</option>
                            <option value="Developer" ${data.role === 'Developer' ? 'selected' : ''}>Developer</option>
                            <option value="Designer" ${data.role === 'Designer' ? 'selected' : ''}>Designer</option>
                            <option value="Pitcher" ${data.role === 'Pitcher' ? 'selected' : ''}>Pitcher</option>
                            <option value="Other" ${data.role === 'Other' ? 'selected' : ''}>Other</option>
                        </select>
                    </div>
                </div>
            `;
            membersContainer.appendChild(card);
        }
    }

    function generateSummary() {
        const size = parseInt(teamSizeSelect.value, 10);
        let membersHtml = '';
        const payloadMembers = [];

        for (let i = 0; i < size; i++) {
            const name = document.getElementById(`member-name-${i}`).value;
            const email = document.getElementById(`member-email-${i}`).value;
            const phone = document.getElementById(`member-phone-${i}`).value;
            let role = document.getElementById(`member-role-${i}`).value;
            if (i === 0) role = "Leader"; // force leader

            payloadMembers.push({ name, email, phone, role });

            membersHtml += `
                <div class="member-summary-row">
                    <strong>Member ${i + 1} (${role}):</strong> 
                    ${name} &lt;${email}&gt; 
                    ${phone ? `| ${phone}` : ''}
                </div>
            `;
        }

        window.currentPayload = {
            teamName: teamNameInput.value,
            college: collegeInput.value,
            projectTitle: projectTitleInput.value,
            projectDescription: projectDescInput.value,
            teamSize: size,
            members: payloadMembers
        };

        summaryView.innerHTML = `
            <div class="summary-section">
                <h4>Team Info</h4>
                <div class="summary-item"><strong>Team Name:</strong> <span>${window.currentPayload.teamName}</span></div>
                <div class="summary-item"><strong>College:</strong> <span>${window.currentPayload.college}</span></div>
                <div class="summary-item"><strong>Team Size:</strong> <span>${window.currentPayload.teamSize}</span></div>
            </div>
            <div class="summary-section">
                <h4>Project Info</h4>
                <div class="summary-item"><strong>Title:</strong> <span>${window.currentPayload.projectTitle}</span></div>
                <div class="summary-item"><strong>Description:</strong> <span>${window.currentPayload.projectDescription || 'N/A'}</span></div>
            </div>
            <div class="summary-section">
                <h4>Members</h4>
                ${membersHtml}
            </div>
        `;
    }

    // --- Event Listeners ---
    nextToStep2.addEventListener('click', () => {
        if (validateStep1()) {
            generateMemberInputs();
            currentStep = 1;
            updateStepper();
        } else {
            if (!document.querySelector('.is-invalid')) showToast("Please check all fields.", "error");
        }
    });

    backToStep1.addEventListener('click', () => {
        currentStep = 0;
        updateStepper();
    });

    nextToStep3.addEventListener('click', () => {
        if (validateStep2()) {
            generateSummary();
            currentStep = 2;
            updateStepper();
        }
    });

    backToStep2.addEventListener('click', () => {
        currentStep = 1;
        updateStepper();
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!confirmationCheckbox.checked) return;

        submitBtn.classList.add('loading');

        try {
            const response = await fetch('/api/registrations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(window.currentPayload)
            });

            const data = await response.json();

            if (response.ok) {
                document.getElementById('regIdDisplay').textContent = data.id;
                document.getElementById('successModal').classList.add('active');
                form.reset();
                currentStep = 0;
                updateStepper();
            } else {
                showToast(data.error || "Failed to register.", "error");
            }
        } catch (err) {
            console.error(err);
            showToast("Network error. Please try again.", "error");
        } finally {
            submitBtn.classList.remove('loading');
        }
    });

    // Copy ID functionality
    document.getElementById('copyRegId').addEventListener('click', () => {
        const id = document.getElementById('regIdDisplay').textContent;
        navigator.clipboard.writeText(id).then(() => {
            showToast("ID copied to clipboard!", "success");
        });
    });

    document.getElementById('closeModalBtn').addEventListener('click', () => {
        document.getElementById('successModal').classList.remove('active');
    });
});
