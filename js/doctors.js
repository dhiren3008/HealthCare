const DOCTORS_URL = 'http://localhost:3000/doctors';

// Status banner
const doctorListStatus = document.getElementById('doctor-list-status');

// Table & empty state
const doctorTbody = document.getElementById('doctors-tbody');
const tableWrapper = document.getElementById('doctors-table-wrapper');
const emptyState = document.getElementById('doctors-empty-state');


let doctors = [];

function showStatus(el, message, type) {
    if (!el) return;
    el.textContent = message;
    el.classList.remove('is-success', 'is-error');

    if (!message) return;

    if (type === 'success') {
        el.classList.add('is-success');
    } else if (type === 'error') {
        el.classList.add('is-error');
    }
}

// Fetch doctors from db.json
async function loadDoctors() {
    try {
        const response = await fetch(DOCTORS_URL);

        if (!response.ok) {
            throw new Error('Failed to load doctors');
        }

        doctors = await response.json();

        if (doctorTbody) {
            renderDoctors(doctors);
        }
    } catch (error) {
        console.error(error);
        if (tableWrapper) tableWrapper.hidden = true;
        showStatus(doctorListStatus, 'Could not load doctors. Make sure json-server is running (restart it if you just updated db.json).', 'error');
    }
}

// Render doctors into the table
function renderDoctors(list) {
    if (!doctorTbody) return;

    doctorTbody.innerHTML = '';

    if (list.length === 0) {
        tableWrapper.hidden = true;
        emptyState.hidden = false;
        return;
    }

    tableWrapper.hidden = false;
    emptyState.hidden = true;

    list.forEach((doctor, index) => {
        const tr = document.createElement('tr');

        // 1. #
        const indexTd = document.createElement('td');
        indexTd.textContent = index + 1;

        // 2. Name
        const nameTd = document.createElement('td');
        nameTd.className = 'patient-name-cell';
        nameTd.textContent = doctor.name;

        // 3. Specialization
        const specTd = document.createElement('td');
        const specBadge = document.createElement('span');
        specBadge.className = 'spec-badge';
        specBadge.textContent = doctor.specialization;
        specTd.appendChild(specBadge);

        // 4. Experience
        const expTd = document.createElement('td');
        expTd.textContent = `${doctor.experience} Years`;

        // 5. Qualification
        const qualTd = document.createElement('td');
        qualTd.textContent = doctor.qualification;

        // 6. Contact
        const contactTd = document.createElement('td');
        contactTd.textContent = doctor.contact;

        // 7. Email
        const emailTd = document.createElement('td');
        emailTd.textContent = doctor.email;

        // 8. Availability
        const availTd = document.createElement('td');
        const statusBadge = document.createElement('span');
        statusBadge.className = 'status-badge';
        if (doctor.available) {
            statusBadge.textContent = 'Available';
            statusBadge.classList.add('status-active');
        } else {
            statusBadge.textContent = 'Unavailable';
            statusBadge.classList.add('status-inactive');
        }
        availTd.appendChild(statusBadge);

        // 9. Actions (View button)
        const actionsTd = document.createElement('td');
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'table-actions';

        const viewBtn = document.createElement('button');
        viewBtn.type = 'button';
        viewBtn.className = 'btn-sm btn-view';
        viewBtn.textContent = 'View';
        viewBtn.dataset.id = doctor.id;

        actionsDiv.appendChild(viewBtn);
        actionsTd.appendChild(actionsDiv);

        tr.append(indexTd, nameTd, specTd, expTd, qualTd, contactTd, emailTd, availTd, actionsTd);
        doctorTbody.appendChild(tr);
    });
}

loadDoctors();
