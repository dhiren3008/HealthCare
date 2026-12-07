// API endpoint for doctors records in db.json
const isStaticPreview =
    window.location.protocol === 'file:' ||
    ['5500', '5501', '5502', '8080', '5173', '8000'].includes(window.location.port);
const API_BASE = isStaticPreview ? 'http://localhost:3000' : '';
const DOCTORS_URL = `${API_BASE}/doctors`;

// Status banner element for server/load feedback
const doctorListStatus = document.getElementById('doctor-list-status');

// Table & empty state elements
const doctorTbody = document.getElementById('doctors-tbody');
const tableWrapper = document.getElementById('doctors-table-wrapper');
const emptyState = document.getElementById('doctors-empty-state');

// Total & specialization count badge elements
const doctorTotalCount = document.getElementById('doctor-total-count');
const cardiologyCount = document.getElementById('cardiology-count');
const dermatologyCount = document.getElementById('dermatology-count');
const neurologyCount = document.getElementById('neurology-count');
const orthopedicsCount = document.getElementById('orthopedics-count');
const pediatricsCount = document.getElementById('pediatrics-count');

// Search, filter, sort, and reset control elements
const searchInput = document.getElementById('doctor-search-input');
const specializationFilter = document.getElementById('specialization-filter');
const experienceFilter = document.getElementById('experience-filter');
const availabilityFilter = document.getElementById('availability-filter');
const sortSelect = document.getElementById('doctor-sort-select');
const resetFiltersBtn = document.getElementById('reset-doctor-filters-btn');

// Pagination bar control elements
const paginationBar = document.getElementById('pagination-bar');
const prevPageBtn = document.getElementById('prev-page-btn');
const pageInfo = document.getElementById('page-info');
const nextPageBtn = document.getElementById('next-page-btn');
const recordPerPage = document.getElementById('records-per-page');

//View details modal

//opne/close
const detailModal = document.getElementById('doctor-detail-modal');
const closeModalBtn = document.getElementById('close-doctor-modal-btn');
const closeModalFooterBtn = document.getElementById('close-doctor-modal-footer-btn');

//details
const detailName = document.getElementById('detail-name')
const detailSpecialization = document.getElementById('detail-specialization')
const detailExperience = document.getElementById('detail-experience')
const detailAvailable = document.getElementById('detail-availability')
const detailQualification = document.getElementById('detail-qualification')
const detailContact = document.getElementById('detail-contact')
const detailemail = document.getElementById('detail-email')

// Master doctors list (kept untouched) and pagination state
let doctors = [];
let currentPage = 1;
let pageSize = 10;

// Displays or clears a success/error banner message in the given status element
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

// Fetches all doctor records from json-server once on load and triggers the display pipeline
async function loadDoctors() {
    try {
        const response = await fetch(DOCTORS_URL);

        if (!response.ok) {
            throw new Error('Failed to load doctors');
        }

        doctors = await response.json();

        if (doctorTbody) {
            applyFilter();
        }
    } catch (error) {
        console.error(error);
        if (tableWrapper) tableWrapper.hidden = true;
        if (paginationBar) paginationBar.hidden = true;
        showStatus(doctorListStatus, 'Could not load doctors. Make sure json-server is running (restart it if you just updated db.json).', 'error');
    }
}

// Renders the current page of doctor rows into the table, or shows empty state when no matches exist
function renderDoctors(list, startIndex = 0) {
    if (!doctorTbody) return;

    doctorTbody.innerHTML = '';

    if (list.length === 0) {
        tableWrapper.hidden = true;
        if (paginationBar) paginationBar.hidden = true;
        emptyState.hidden = false;
        return;
    }

    tableWrapper.hidden = false;
    if (paginationBar) paginationBar.hidden = false;
    emptyState.hidden = true;

    list.forEach((doctor, index) => {
        const tr = document.createElement('tr');

        // 1. #
        const indexTd = document.createElement('td');
        indexTd.textContent = startIndex + index + 1;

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

// Calculates total and specialization-wise doctor counts using reduce() and updates header badges
function updateStats(list) {
    const counts = list.reduce(
        (acc, doctor) => {
            if (doctor.specialization === 'Cardiology') {
                acc.cardiology++;
            } else if (doctor.specialization === 'Dermatology') {
                acc.dermatology++;
            } else if (doctor.specialization === 'Neurology') {
                acc.neurology++;
            } else if (doctor.specialization === 'Orthopedics') {
                acc.orthopedics++;
            } else if (doctor.specialization === 'Pediatrics') {
                acc.pediatrics++;
            }
            return acc;
        },
        { cardiology: 0, dermatology: 0, neurology: 0, orthopedics: 0, pediatrics: 0 }
    );

    if (doctorTotalCount) {
        doctorTotalCount.textContent = `${list.length} ${list.length === 1 ? 'Doctor' : 'Doctors'}`;
    }
    if (cardiologyCount) cardiologyCount.textContent = `Cardiology: ${counts.cardiology}`;
    if (dermatologyCount) dermatologyCount.textContent = `Dermatology: ${counts.dermatology}`;
    if (neurologyCount) neurologyCount.textContent = `Neurology: ${counts.neurology}`;
    if (orthopedicsCount) orthopedicsCount.textContent = `Orthopedics: ${counts.orthopedics}`;
    if (pediatricsCount) pediatricsCount.textContent = `Pediatrics: ${counts.pediatrics}`;
}

// Feature: Live search by doctor name (resets to page 1 so results start from top)
if (searchInput) {
    searchInput.addEventListener('input', () => {
        currentPage = 1;
        applyFilter();
    });
}

// Feature: Filter by specialization dropdown
if (specializationFilter) {
    specializationFilter.addEventListener('change', () => {
        currentPage = 1;
        applyFilter();
    });
}

// Feature: Filter by experience range dropdown
if (experienceFilter) {
    experienceFilter.addEventListener('change', () => {
        currentPage = 1;
        applyFilter();
    });
}

// Feature: Filter by availability status dropdown
if (availabilityFilter) {
    availabilityFilter.addEventListener('change', () => {
        currentPage = 1;
        applyFilter();
    });
}

// Feature: Sort doctors by years of experience
if (sortSelect) {
    sortSelect.addEventListener('change', () => {
        currentPage = 1;
        applyFilter();
    });
}

// Feature: Reset all search, filter, and sort controls back to default
if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        if (specializationFilter) specializationFilter.value = '';
        if (experienceFilter) experienceFilter.value = '';
        if (availabilityFilter) availabilityFilter.value = '';
        if (sortSelect) sortSelect.value = '';
        currentPage = 1;
        applyFilter();
    });
}

// Feature: Pagination controls to step backward and forward across pages
if (prevPageBtn) {
    prevPageBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            applyFilter();
        }
    });
}

if (nextPageBtn) {
    nextPageBtn.addEventListener('click', () => {
        currentPage++;
        applyFilter();
    });
}

if (recordPerPage) {
    recordPerPage.addEventListener('change', (e) => {
        const selectedNum = Number(e.target.value);
        if (selectedNum > 0) {
            pageSize = selectedNum;
            currentPage = 1;
            applyFilter();
        }
    });
}

// Runs the full search -> filter -> sort -> stats -> paginate -> render pipeline without modifying original data
function applyFilter() {
    let filtered = [...doctors];

    const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const specTerm = specializationFilter ? specializationFilter.value : '';
    const expTerm = experienceFilter ? experienceFilter.value : '';
    const availTerm = availabilityFilter ? availabilityFilter.value : '';
    const sortTerm = sortSelect ? sortSelect.value : '';

    // 1. Search by doctor name
    if (searchTerm !== '') {
        filtered = filtered.filter((doctor) => {
            return doctor.name.toLowerCase().includes(searchTerm);
        });
    }

    // 2. Filter by specialization
    if (specTerm !== '') {
        filtered = filtered.filter((doctor) => {
            return doctor.specialization === specTerm;
        });
    }

    // 3. Filter by experience range
    if (expTerm === '0-5') {
        filtered = filtered.filter((doctor) => {
            return doctor.experience >= 0 && doctor.experience <= 5;
        });
    } else if (expTerm === '6-10') {
        filtered = filtered.filter((doctor) => {
            return doctor.experience >= 6 && doctor.experience <= 10;
        });
    } else if (expTerm === '10+') {
        filtered = filtered.filter((doctor) => {
            return doctor.experience > 10;
        });
    }

    // 4. Filter by availability status
    if (availTerm === 'available') {
        filtered = filtered.filter((doctor) => {
            return doctor.available === true;
        });
    } else if (availTerm === 'unavailable') {
        filtered = filtered.filter((doctor) => {
            return doctor.available === false;
        });
    }

    // 5. Sort by years of experience
    if (sortTerm === 'exp-asc') {
        filtered = filtered.sort((a, b) => a.experience - b.experience);
    } else if (sortTerm === 'exp-desc') {
        filtered = filtered.sort((a, b) => b.experience - a.experience);
    }

    // 6. Update total and specialization-wise counts for the filtered list
    updateStats(filtered);

    // 7. Slice the filtered list for the current page and render the table
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedList = filtered.slice(startIndex, endIndex);

    if (pageInfo) pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    if (prevPageBtn) prevPageBtn.disabled = currentPage === 1;
    if (nextPageBtn) nextPageBtn.disabled = currentPage >= totalPages;

    renderDoctors(paginatedList, startIndex);
}

// Hides the doctor detail modal
function closeDetailModal() {
    if (detailModal) {
        detailModal.hidden = true;
    }
}

// Feature: Close doctor detail modal via X button, footer Close button, backdrop click, or Escape key
if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeDetailModal);
}

if (closeModalFooterBtn) {
    closeModalFooterBtn.addEventListener('click', closeDetailModal);
}

if (detailModal) {
    detailModal.addEventListener('click', (e) => {
        if (e.target === detailModal) {
            closeDetailModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !detailModal.hidden) {
            closeDetailModal();
        }
    });
}

// Feature: Open doctor detail modal using event delegation on View buttons inside the table body
if (doctorTbody) {
    doctorTbody.addEventListener('click', (e) => {
        const viewBtn = e.target.closest('.btn-view');
        if (!viewBtn) return;

        const id = viewBtn.dataset.id;
        const doctor = doctors.find((d) => String(d.id) === String(id));
        if (!doctor) return;

        if (detailName) detailName.textContent = doctor.name;
        if (detailSpecialization) detailSpecialization.textContent = doctor.specialization;
        if (detailExperience) detailExperience.textContent = `${doctor.experience} Years`;
        if (detailAvailable) detailAvailable.textContent = doctor.available ? 'Available' : 'Unavailable';
        if (detailQualification) detailQualification.textContent = doctor.qualification;
        if (detailContact) detailContact.textContent = doctor.contact;
        if (detailemail) detailemail.textContent = doctor.email;

        if (detailModal) {
            detailModal.hidden = false;
        }
    });
}

// Initial fetch when the page loads
loadDoctors();
