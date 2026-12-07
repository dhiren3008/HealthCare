
const isStaticPreview =
    window.location.protocol === 'file:' ||
    ['5500', '5501', '5502', '8080', '5173', '8000'].includes(window.location.port);
const API_BASE = isStaticPreview ? 'http://localhost:3000' : '';
const DATA_URL = `${API_BASE}/patients`;


const openBtn = document.getElementById('regs-form-btn');
const modal = document.getElementById('regs-modal');
const closeBtn = document.getElementById('close-modal-btn');
const clearBtn = document.getElementById('reset-btn');
const submitBtn = document.getElementById('submit-btn')
const regsForm = document.getElementById('regs-form')

//error msg
const eFullName = document.getElementById('error-full-name');
const eAge = document.getElementById('error-age');
const eGender = document.getElementById('error-gender');
const eMobile = document.getElementById('error-mobile');
const eEmail = document.getElementById('error-email');
const eBlood = document.getElementById('error-blood-group');
const eAddress = document.getElementById('error-address');
const eStatus = document.getElementById('error-status');

//input
const fullNameInput = document.getElementById('full-name');
const ageInput = document.getElementById('age');
const genderInput = document.getElementById('gender');
const mobileInput = document.getElementById('mobile');
const emailInput = document.getElementById('email');
const addressInput = document.getElementById('address');
const bloodInput = document.getElementById('blood-group');
const statusInput = document.getElementById('status');


const formStatus = document.getElementById('form-status');
const listStatus = document.getElementById('list-status');

//table
const patientTbody = document.getElementById('patients-tbody');
const patientCount = document.getElementById('patient-count');

//count per gender
const malePatientCount = document.getElementById('male-patient-count');
const femalePatientCount = document.getElementById('female-patient-count');
const otherPatientCount = document.getElementById('other-patient-count');


const tableWrapper = document.getElementById('table-wrapper');
const emptyState = document.getElementById('empty-state');
const emptyStateTitle = document.getElementById('empty-state-title');
const emptyStateText = document.getElementById('empty-state-text');

//pagination
const paginationBar = document.getElementById('pagination-bar');
const prevPageBtn = document.getElementById('prev-page-btn');
const pageInfo = document.getElementById('page-info');
const nextPageBtn = document.getElementById('next-page-btn');

const modalTitle = document.getElementById('modal-title');

//delete warning modal
const deleteModal = document.getElementById('delete-modal');
const deleteModalMessage = document.getElementById('delete-modal-message');
const closeDeleteModalBtn = document.getElementById('close-delete-modal-btn');
const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
const confirmDeleteBtn = document.getElementById('confirm-delete-btn');

const searchInput =  document.getElementById('search-input');
const genderFilter =  document.getElementById('gender-filter');
const bloodFilter =  document.getElementById('blood-filter');
const statusFilter =  document.getElementById('status-filter');
const sortSelect = document.getElementById('sort-select');
const resetFiltersBtn = document.getElementById('reset-filters-btn');

//record per page
const recordPerPage = document.getElementById('records-per-page');

let patients = [];
let editingId = null;
let pendingDeleteId = null;
let currentPage = 1;
let pageSize = 10;

function resetModalMode() {
    editingId = null;
    regsForm.reset();
    clearAllErrors();
    if (modalTitle) modalTitle.textContent = 'Patient Registration';
    submitBtn.textContent = 'Register Patient';
}

// Open modal in Add mode
openBtn.addEventListener('click', () => {
    resetModalMode();
    modal.hidden = false;
});

// Close modal
closeBtn.addEventListener('click', () => {
    modal.hidden = true;
    resetModalMode();
});

// esc key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) {
        modal.hidden = true;
        resetModalMode();
    }
});

// Clear button: resets the inner <form> AND clears error messages
clearBtn.addEventListener('click', () => {
  const form = modal.tagName === 'FORM' ? modal : modal.querySelector('form');
  if (form) form.reset();
  clearAllErrors();
});



function setError(errorEl, message) {
    if (!errorEl) return;
    errorEl.textContent = message;
}

function clearAllErrors() {
  const errorElements = [
    eFullName,
    eAge,
    eGender,
    eMobile,
    eEmail,
    eBlood,
    eAddress,
    eStatus
  ];

  errorElements.forEach((errorEl) => setError(errorEl, ''));
  showStatus(formStatus, '');
}

mobileInput.addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10);
});

ageInput.addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 3);
});

const liveClearFields = [
  [fullNameInput, eFullName, 'input'],
  [ageInput, eAge, 'input'],
  [genderInput, eGender, 'change'],
  [mobileInput, eMobile, 'input'],
  [emailInput, eEmail, 'input'],
  [bloodInput, eBlood, 'change'],
  [addressInput, eAddress, 'input'],
  [statusInput, eStatus, 'change'],
];

liveClearFields.forEach(([inputEl, errorEl, eventName]) => {
  if (!inputEl) return;

  inputEl.addEventListener(eventName, () => {
    if (inputEl.value.trim() !== '') {
      setError(errorEl, '');
    }
  });
});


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

submitBtn.addEventListener('click', async (e) =>{
    
    e.preventDefault();

    showStatus(formStatus, '')
    
    let isValid = true;
    
    // 1. Full Name (fixed .length spelling and logic)
    if (fullNameInput.value.trim().length < 2) {
        setError(eFullName, 'Please enter a valid full name.');
        isValid = false;
    } else {
        setError(eFullName, '');
    }

    //age
    const age = Number(ageInput.value)
    if (!ageInput.value || isNaN(age) || age < 1 || age > 120) {
        setError(eAge, 'Please Enter a valid age');
        isValid = false;
    }else {
        setError(eAge, '');
    }

    // 3. Gender
    if (!genderInput.value.trim()) {
        setError(eGender, 'Please select a gender.');
        isValid = false;
    } else {
        setError(eGender, '');
    }

    // 4. Mobile (10-digit Indian number + duplicate check)
    const mobileValue = mobileInput.value.trim();
    const mobileRegex = /^[6-9]\d{9}$/;
    const isDuplicateMobile = patients.some(
        (p) => p.mobile === mobileValue && String(p.id) !== String(editingId)
    );

    if (!mobileRegex.test(mobileValue)) {
        setError(eMobile, 'Please enter a valid 10-digit mobile number.');
        isValid = false;
    } else if (isDuplicateMobile) {
        setError(eMobile, 'This mobile number is already registered.');
        isValid = false;
    } else {
        setError(eMobile, '');
    }

    // 5. Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value.trim())) {
        setError(eEmail, 'Please enter a valid email address.');
        isValid = false;
    } else {
        setError(eEmail, '');
    }

    // 6. Blood Group
    if (!bloodInput.value.trim()) {
        setError(eBlood, 'Please select a blood group.');
        isValid = false;
    } else {
        setError(eBlood, '');
    }
    
    // 7. Address
    if (addressInput.value.trim().length < 5) {
        setError(eAddress, 'Please enter a complete address.');
        isValid = false;
    } else {
        setError(eAddress, '');
    }

    //8. Status 
    if (statusInput) {
        if (!statusInput.value.trim()) {
            setError(eStatus, 'Please select the status')
            isValid  = false;
        } else {
            setError(eStatus, '');
        }
    }

    if (isValid) {
        const isEditing = editingId !== null;
        const today = new Date().toISOString().split('T')[0];
        const existingPatient = isEditing
            ? patients.find((p) => String(p.id) === String(editingId))
            : null;

        const patientData = {
            fullName: fullNameInput.value.trim(),
            age: ageInput.value.trim(),
            gender: genderInput.value.trim(),
            mobile: mobileInput.value.trim(),
            email: emailInput.value.trim(),
            blood: bloodInput.value.trim(),
            address: addressInput.value.trim(),
            status: statusInput ? statusInput.value.trim() : 'Active',
            registeredAt: existingPatient && existingPatient.registeredAt ? existingPatient.registeredAt : today
        };

        const url = isEditing ? `${DATA_URL}/${editingId}` : DATA_URL;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(patientData),
            });

            if (!response.ok) {
                throw new Error('Failed to save patient');
            }

            await response.json();

            await loadPatient();

            if (isEditing) {
                modal.hidden = true;
                resetModalMode();
                showStatus(listStatus, 'Patient updated successfully.', 'success');
            } else {
                regsForm.reset();
                showStatus(formStatus, 'Patient registered successfully.', 'success');
            }
        } catch (error) {
            console.error(error);
            showStatus(formStatus, 'Could not save patient. Make sure the server is running.', 'error');
        }
    }    
})

//table
async function loadPatient(){
    try {
        const response = await fetch(DATA_URL);

        if (!response.ok) {
            throw new Error('Failed to load patient');
        } 

        patients = await response.json();

        if (patientTbody) {
            applyFilter();
        }
    } catch (error) {
        console.error(error);
        showStatus(listStatus, 'Could not load patient. Make sure the server is runing.', 'error');
    }
}

function renderTable(list, startIndex = 0) {
    if (!patientTbody) return;

    patientTbody.innerHTML = '';

    if (list.length === 0) {
        tableWrapper.hidden = true;
        if (paginationBar) paginationBar.hidden = true;
        emptyState.hidden = false;

        if (patients.length === 0) {
            if (emptyStateTitle) emptyStateTitle.textContent = 'No Data Found!';
            if (emptyStateText) emptyStateText.textContent = 'No matching patients found. Try clearing your filters.';
        }
        return;
    }

    tableWrapper.hidden = false;
    if (paginationBar) paginationBar.hidden = false;
    emptyState.hidden = true;

    list.forEach((patient, index) => {
        const tr = document.createElement('tr');

        //1. #
        const indexTd = document.createElement('td');
        indexTd.textContent = startIndex + index + 1;

        // 2. Full Name
        const nameTd = document.createElement('td');
        nameTd.className = 'patient-name-cell';
        nameTd.textContent = patient.fullName;

        // 3. Age
        const ageTd = document.createElement('td');
        ageTd.textContent = patient.age;

        // 4. Gender
        const genderTd = document.createElement('td');
        genderTd.textContent = patient.gender;

        // 5. Mobile
        const mobileTd = document.createElement('td');
        mobileTd.textContent = patient.mobile;

        // 6. Email
        const emailTd = document.createElement('td');
        emailTd.textContent = patient.email;

        // 7. Blood Group
        const bloodTd = document.createElement('td');
        const bloodBadge = document.createElement('span');
        bloodBadge.className = 'blood-badge';
        bloodBadge.textContent = patient.blood;
        bloodTd.appendChild(bloodBadge);

        //8. Status
        const statusTd = document.createElement('td');
        const statusBadge = document.createElement('span');
        statusBadge.className = 'status-badge';
        statusBadge.textContent = patient.status;
        statusTd.appendChild(statusBadge);
        if (patient.status === 'Active') {
            statusBadge.classList.add('status-active');
        } else {
            statusBadge.classList.add('status-inactive');
        }

        //9. Date
        const dateTd = document.createElement('td');
        dateTd.textContent = patient.registeredAt;

        // 10. Actions (Edit & Delete buttons ready for steps 3 & 4)
        const actionsTd = document.createElement('td');
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'table-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn-sm btn-edit';
        editBtn.textContent = 'Edit';
        editBtn.dataset.id = patient.id;

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-sm btn-delete';
        deleteBtn.textContent = 'Delete';
        deleteBtn.dataset.id = patient.id;

        actionsDiv.append(editBtn, deleteBtn);
        actionsTd.appendChild(actionsDiv);

        tr.append(indexTd, nameTd, ageTd, genderTd, mobileTd, emailTd, bloodTd, statusTd, dateTd, actionsTd);
        patientTbody.appendChild(tr);
    });
}

loadPatient();


// Run only on patient.html (where the table exists)
if (patientTbody) {

    
    function closeDeleteModal() {
        pendingDeleteId = null;
        if (deleteModal) {
            deleteModal.hidden = true;
        }
    }

    if (closeDeleteModalBtn) {
        closeDeleteModalBtn.addEventListener('click', closeDeleteModal);
    }

    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    }

    if (deleteModal) {
        deleteModal.addEventListener('click', (e) => {
            if (e.target === deleteModal) {
                closeDeleteModal();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !deleteModal.hidden) {
                closeDeleteModal();
            }
        });
    }

    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', async () => {
            if (!pendingDeleteId) return;

            const id = pendingDeleteId;
            confirmDeleteBtn.disabled = true;
            showStatus(listStatus, '');

            try {
                const response = await fetch(`${DATA_URL}/${id}`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to delete patient');
                }

                if (String(editingId) === String(id)) {
                    resetModalMode();
                    modal.hidden = true;
                }

                closeDeleteModal();
                await loadPatient();
                showStatus(listStatus, 'Patient deleted successfully.', 'success');
            } catch (error) {
                console.error(error);
                closeDeleteModal();
                showStatus(listStatus, 'Could not delete patient. Make sure the server is running.', 'error');
            } finally {
                confirmDeleteBtn.disabled = false;
            }
        });
    }

    patientTbody.addEventListener('click', (e) => {
        const editBtn = e.target.closest('.btn-edit');
        if (editBtn) {
            const id = editBtn.dataset.id;
            const patient = patients.find((p) => String(p.id) === String(id));
            if (!patient) return;

            editingId = patient.id;
            fullNameInput.value = patient.fullName;
            ageInput.value = patient.age;
            genderInput.value = patient.gender;
            mobileInput.value = patient.mobile;
            emailInput.value = patient.email;
            bloodInput.value = patient.blood;
            addressInput.value = patient.address;
            if (statusInput) {
                statusInput.value = patient.status || 'Active';
            }

            clearAllErrors();
            if (modalTitle) modalTitle.textContent = 'Edit Patient';
            submitBtn.textContent = 'Update Patient';
            modal.hidden = false;
            return;
        }

        const deleteBtn = e.target.closest('.btn-delete');
        if (!deleteBtn) return;

        const id = deleteBtn.dataset.id;
        const patient = patients.find((p) => String(p.id) === String(id));
        const label = patient ? `"${patient.fullName}"` : 'this patient';

        pendingDeleteId = id;
        if (deleteModalMessage) {
            deleteModalMessage.textContent = `Are you sure you want to delete ${label}? This action cannot be undone.`;
        }
        if (deleteModal) {
            deleteModal.hidden = false;
        }
    });

    searchInput.addEventListener('input', () => {
        currentPage = 1;
        applyFilter();
    });
    genderFilter.addEventListener('change', () => {
        currentPage = 1;
        applyFilter();
    });

    bloodFilter.addEventListener('change', () => {
        currentPage = 1;
        applyFilter();
    });

    statusFilter.addEventListener('change', () => {
        currentPage = 1;
        applyFilter();
    });

    sortSelect.addEventListener('change', () => {
        currentPage = 1;
        applyFilter();
    });

    resetFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        genderFilter.value = '';
        bloodFilter.value = '';
        statusFilter.value = '';
        sortSelect.value = '';
        currentPage = 1;
        applyFilter();
    });

    prevPageBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            applyFilter();
        }
    });

    nextPageBtn.addEventListener('click', () => {
        currentPage++;
        applyFilter();
    });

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

    
}

//filter, sort, slice, reduce, DOM rendering
function updateStats(list) {
    const counts = list.reduce(
        (acc, patient) => {
            if (patient.gender === 'Male') {
                acc.male++;
            } else if (patient.gender === 'Female') {
                acc.female++;
            } else {
                acc.other++;
            }
            return acc;
        },
        { male: 0, female: 0, other: 0 }
    );

    if (patientCount) {
        patientCount.textContent = `${list.length} ${list.length === 1 ? 'Patient' : 'Patients'}`;
    }
    if (malePatientCount) malePatientCount.textContent = `${counts.male} Male`;
    if (femalePatientCount) femalePatientCount.textContent = `${counts.female} Female`;
    if (otherPatientCount) otherPatientCount.textContent = `${counts.other} Other`;
}

function applyFilter () {
    let filtered = [...patients];

    const searchTerm = searchInput.value.toLowerCase().trim();
    const genderTerm = genderFilter.value;
    const bloodTerm = bloodFilter.value;
    const statusTerm = statusFilter.value;
    const sortTerm = sortSelect.value;


    if (searchTerm !== '') {
        filtered = filtered.filter(patient => {
            return patient.fullName.toLowerCase().includes(searchTerm) || 
                patient.mobile.includes(searchTerm);
        });
    }

    if (genderTerm !== '') {
        filtered = filtered.filter(patient => {
            return patient.gender === genderTerm;
        });
    }

    if (bloodTerm !== '') {
        filtered = filtered.filter(patient => {
            return patient.blood === bloodTerm;
        });
    }

    if (statusTerm !== '') {
        filtered = filtered.filter(patient => {
            return patient.status === statusTerm;
        });
    }

    if (sortTerm === 'name-asc') {
        filtered = filtered.sort((a,b) => a.fullName.localeCompare(b.fullName));
    } else if (sortTerm === 'name-desc') {
        filtered = filtered.sort((a,b) => b.fullName.localeCompare(a.fullName));
    } else if (sortTerm === 'date-desc') {
        filtered = filtered.sort((a,b) => new Date(b.registeredAt) - new Date(a.registeredAt));
    } else if (sortTerm === 'date-asc') {
        filtered = filtered.sort((a,b) => new Date(a.registeredAt) - new Date(b.registeredAt));
    }


    updateStats(filtered);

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

    //records per page
    

    renderTable(paginatedList, startIndex);
}