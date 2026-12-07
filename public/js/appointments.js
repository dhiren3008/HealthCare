// API endpoints in db.json
const isStaticPreview =
    window.location.protocol === 'file:' ||
    ['5500', '5501', '5502', '8080', '5173', '8000'].includes(window.location.port);
const API_BASE = isStaticPreview ? 'http://localhost:3000' : '';
const PATIENTS_URL = `${API_BASE}/patients`;
const DOCTORS_URL = `${API_BASE}/doctors`;
const APPOINTMENTS_URL = `${API_BASE}/appointments`;

// Modal & form controls
const openBookingBtn = document.getElementById('open-booking-btn');
const bookingModal = document.getElementById('booking-modal');
const closeBookingModalBtn = document.getElementById('close-booking-modal-btn');
const bookingModalTitle = document.getElementById('booking-modal-title');
const bookingForm = document.getElementById('booking-form');
const clearBookingBtn = document.getElementById('clear-booking-btn');
const submitBookingBtn = document.getElementById('submit-booking-btn');

// Cancel confirmation modal controls
const cancelModal = document.getElementById('cancel-modal');
const cancelModalMessage = document.getElementById('cancel-modal-message');
const closeCancelModalBtn = document.getElementById('close-cancel-modal-btn');
const keepAppointmentBtn = document.getElementById('keep-appointment-btn');
const confirmCancelBtn = document.getElementById('confirm-cancel-btn');

// Status banners
const formStatus = document.getElementById('booking-form-status');
const listStatus = document.getElementById('appointment-list-status');

// Table & empty state elements
const appointmentsTbody = document.getElementById('appointments-tbody');
const tableWrapper = document.getElementById('appointments-table-wrapper');
const emptyState = document.getElementById('appointments-empty-state');

// Pagination bar control elements
const paginationBar = document.getElementById('pagination-bar');
const prevPageBtn = document.getElementById('prev-page-btn');
const pageInfo = document.getElementById('page-info');
const nextPageBtn = document.getElementById('next-page-btn');
const recordPerPage = document.getElementById('records-per-page');

// Today's statistics badge elements
const todayTotalCount = document.getElementById('today-total-count');
const todayScheduledCount = document.getElementById('today-scheduled-count');
const todayCompletedCount = document.getElementById('today-completed-count');
const todayCancelledCount = document.getElementById('today-cancelled-count');

// Form inputs
const patientSelect = document.getElementById('patient-select');
const doctorSelect = document.getElementById('doctor-select');
const dateInput = document.getElementById('appointment-date');
const timeInput = document.getElementById('appointment-time');
const typeSelect = document.getElementById('appointment-type');
const reasonInput = document.getElementById('appointment-reason');

// Error message elements
const ePatient = document.getElementById('error-patient');
const eDoctor = document.getElementById('error-doctor');
const eDate = document.getElementById('error-date');
const eTime = document.getElementById('error-time');
const eType = document.getElementById('error-type');
const eReason = document.getElementById('error-reason');

// Loaded data lists, pagination, and edit/cancel state
let patients = [];
let doctors = [];
let appointments = [];
let currentPage = 1;
let pageSize = 10;
let editingId = null;
let pendingCancelId = null;

// Displays or clears a success/error banner message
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

// Sets a validation error message under a field
function setError(errorEl, message) {
    if (!errorEl) return;
    errorEl.textContent = message;
}

// Clears all field errors and the form status banner
function clearAllErrors() {
    const errorElements = [ePatient, eDoctor, eDate, eTime, eType, eReason];
    errorElements.forEach((errorEl) => setError(errorEl, ''));
    showStatus(formStatus, '');
}

// Sets the date picker minimum to today's local date so past dates cannot be selected
function setMinBookingDate() {
    if (dateInput) {
        dateInput.min = getLocalTodayDate();
    }
}

// Resets the modal back to fresh booking mode
function resetBookingForm() {
    editingId = null;
    bookingForm.reset();
    clearAllErrors();
    setMinBookingDate();
    if (bookingModalTitle) bookingModalTitle.textContent = 'Book Appointment';
    if (submitBookingBtn) submitBookingBtn.textContent = 'Book Appointment';
}

// Open modal
if (openBookingBtn) {
    openBookingBtn.addEventListener('click', () => {
        resetBookingForm();
        bookingModal.hidden = false;
    });
}

// Close modal with X button
if (closeBookingModalBtn) {
    closeBookingModalBtn.addEventListener('click', () => {
        bookingModal.hidden = true;
        resetBookingForm();
    });
}

// Close modal on backdrop click
if (bookingModal) {
    bookingModal.addEventListener('click', (e) => {
        if (e.target === bookingModal) {
            bookingModal.hidden = true;
            resetBookingForm();
        }
    });
}

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bookingModal && !bookingModal.hidden) {
        bookingModal.hidden = true;
        resetBookingForm();
    }
});

// Clear button resets inputs and error messages
if (clearBookingBtn) {
    clearBookingBtn.addEventListener('click', () => {
        bookingForm.reset();
        clearAllErrors();
    });
}

// Live-clear each field's error once the user selects or types a value
const liveClearFields = [
    [patientSelect, ePatient, 'change'],
    [doctorSelect, eDoctor, 'change'],
    [dateInput, eDate, 'change'],
    [timeInput, eTime, 'change'],
    [typeSelect, eType, 'change'],
    [reasonInput, eReason, 'input'],
];

liveClearFields.forEach(([inputEl, errorEl, eventName]) => {
    if (!inputEl) return;

    inputEl.addEventListener(eventName, () => {
        if (inputEl.value.trim() !== '') {
            setError(errorEl, '');
        }
    });
});

// Checks if the selected doctor already has an active appointment at the same date and time
function hasSlotConflict(doctorId, date, time) {
    return appointments.some((apt) => {
        // Ignore cancelled appointments (that slot is free again)
        if (apt.status === 'Cancelled') {
            return false;
        }

        // Ignore the appointment currently being edited/rescheduled
        if (String(apt.id) === String(editingId)) {
            return false;
        }

        // Conflict happens only when doctor, date, and time all match
        return (
            String(apt.doctorId) === String(doctorId) &&
            apt.date === date &&
            apt.time === time
        );
    });
}

// Validates required fields and checks duplicate slot conflicts on submit
if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        showStatus(formStatus, '');

        let isValid = true;

        const patientId = patientSelect.value.trim();
        const doctorId = doctorSelect.value.trim();
        const date = dateInput.value.trim();
        const time = timeInput.value.trim();
        const type = typeSelect.value.trim();
        const reason = reasonInput.value.trim();

        if (!patientId) {
            setError(ePatient, 'Please select a patient.');
            isValid = false;
        } else {
            setError(ePatient, '');
        }

        if (!doctorId) {
            setError(eDoctor, 'Please select a doctor.');
            isValid = false;
        } else {
            setError(eDoctor, '');
        }

        const today = getLocalTodayDate();
        if (!date) {
            setError(eDate, 'Please select a date.');
            isValid = false;
        } else if (date < today) {
            setError(eDate, 'Please select today or a future date.');
            isValid = false;
        } else {
            setError(eDate, '');
        }

        if (!time) {
            setError(eTime, 'Please select a time slot.');
            isValid = false;
        } else {
            setError(eTime, '');
        }

        if (!type) {
            setError(eType, 'Please select an appointment type.');
            isValid = false;
        } else {
            setError(eType, '');
        }

        if (!reason) {
            setError(eReason, 'Please enter a reason for the appointment.');
            isValid = false;
        } else {
            setError(eReason, '');
        }

        if (doctorId && date && date >= today && time && hasSlotConflict(doctorId, date, time)) {
            setError(eTime, 'This slot is already booked for the selected doctor.');
            showStatus(formStatus, 'Slot conflict: Please choose another doctor, date, or time.', 'error');
            isValid = false;
        }

        if (isValid) {
            const isEditing = editingId !== null;
            const existingAppointment = isEditing
                ? appointments.find((a) => String(a.id) === String(editingId))
                : null;

            const appointmentData = {
                patientId,
                doctorId,
                date,
                time,
                type,
                reason,
                status: existingAppointment && existingAppointment.status ? existingAppointment.status : 'Scheduled',
            };

            const url = isEditing ? `${APPOINTMENTS_URL}/${editingId}` : APPOINTMENTS_URL;
            const method = isEditing ? 'PUT' : 'POST';

            try {
                const response = await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(appointmentData),
                });

                if (!response.ok) {
                    throw new Error('Failed to save appointment');
                }

                await response.json();
                await loadAppointments();

                bookingModal.hidden = true;
                resetBookingForm();
                showStatus(
                    listStatus,
                    isEditing ? 'Appointment updated successfully.' : 'Appointment booked successfully.',
                    'success'
                );
            } catch (error) {
                console.error(error);
                showStatus(formStatus, 'Could not save appointment. Make sure json-server is running.', 'error');
            }
        }
    });
}

// Populates the patient dropdown from the loaded patients array
function populatePatientDropdown() {
    if (!patientSelect) return;

    patientSelect.innerHTML = '<option value="">Select Patient</option>';

    patients.forEach((patient) => {
        const option = document.createElement('option');
        option.value = patient.id;
        option.textContent = patient.fullName;
        patientSelect.appendChild(option);
    });
}

// Populates the doctor dropdown from the loaded doctors array
function populateDoctorDropdown() {
    if (!doctorSelect) return;

    doctorSelect.innerHTML = '<option value="">Select Doctor</option>';

    doctors.forEach((doctor) => {
        const option = document.createElement('option');
        option.value = doctor.id;

        if (doctor.available) {
            option.textContent = `${doctor.name} (${doctor.specialization})`;
        } else {
            option.textContent = `${doctor.name} (${doctor.specialization}) - Unavailable`;
            option.disabled = true;
        }

        doctorSelect.appendChild(option);
    });
}

// Formats 24-hour time like "14:30" into "02:30 PM"
function formatTime(time) {
    if (!time) return '';
    const [hourStr, minute] = time.split(':');
    const hour = Number(hourStr);
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${String(hour12).padStart(2, '0')}:${minute} ${period}`;
}

// Returns today's date as YYYY-MM-DD in local time (avoids UTC day shift from toISOString)
function getLocalTodayDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Calculates and updates today's appointment counts using local calendar date
function updateTodayStats(list) {
    const today = getLocalTodayDate();
    const todayAppointments = list.filter((apt) => apt.date === today);

    const counts = todayAppointments.reduce(
        (acc, apt) => {
            if (apt.status === 'Scheduled') {
                acc.scheduled++;
            } else if (apt.status === 'Completed') {
                acc.completed++;
            } else if (apt.status === 'Cancelled') {
                acc.cancelled++;
            }
            return acc;
        },
        { scheduled: 0, completed: 0, cancelled: 0 }
    );

    if (todayTotalCount) {
        todayTotalCount.textContent = `Today: ${todayAppointments.length}`;
    }
    if (todayScheduledCount) {
        todayScheduledCount.textContent = `Today Scheduled: ${counts.scheduled}`;
    }
    if (todayCompletedCount) {
        todayCompletedCount.textContent = `Today Completed: ${counts.completed}`;
    }
    if (todayCancelledCount) {
        todayCancelledCount.textContent = `Today Cancelled: ${counts.cancelled}`;
    }
}

// Updates stats, slices appointments for the current page, and renders the table
function displayAppointments() {
    updateTodayStats(appointments);

    const totalPages = Math.max(1, Math.ceil(appointments.length / pageSize));
    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedList = appointments.slice(startIndex, endIndex);

    if (pageInfo) pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    if (prevPageBtn) prevPageBtn.disabled = currentPage === 1;
    if (nextPageBtn) nextPageBtn.disabled = currentPage >= totalPages;

    renderAppointments(paginatedList, startIndex);
}

// Pagination controls to step backward and forward across pages
if (prevPageBtn) {
    prevPageBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            displayAppointments();
        }
    });
}

if (nextPageBtn) {
    nextPageBtn.addEventListener('click', () => {
        currentPage++;
        displayAppointments();
    });
}

if (recordPerPage) {
    recordPerPage.addEventListener('change', (e) => {
        const selectedNum = Number(e.target.value);
        if (selectedNum > 0) {
            pageSize = selectedNum;
            currentPage = 1;
            displayAppointments();
        }
    });
}

// Renders the current page of appointments into the table, or shows the empty state
function renderAppointments(list, startIndex = 0) {
    if (!appointmentsTbody) return;

    appointmentsTbody.innerHTML = '';

    if (list.length === 0) {
        if (tableWrapper) tableWrapper.hidden = true;
        if (paginationBar) paginationBar.hidden = true;
        if (emptyState) emptyState.hidden = false;
        return;
    }

    if (tableWrapper) tableWrapper.hidden = false;
    if (paginationBar) paginationBar.hidden = false;
    if (emptyState) emptyState.hidden = true;

    list.forEach((apt, index) => {
        const tr = document.createElement('tr');

        // Look up patient and doctor names by their saved IDs
        const patient = patients.find((p) => String(p.id) === String(apt.patientId));
        const doctor = doctors.find((d) => String(d.id) === String(apt.doctorId));

        // 1. #
        const indexTd = document.createElement('td');
        indexTd.textContent = startIndex + index + 1;

        // 2. Patient
        const patientTd = document.createElement('td');
        patientTd.className = 'patient-name-cell';
        patientTd.textContent = patient ? patient.fullName : 'Unknown Patient';

        // 3. Doctor
        const doctorTd = document.createElement('td');
        doctorTd.textContent = doctor ? doctor.name : 'Unknown Doctor';

        // 4. Date
        const dateTd = document.createElement('td');
        dateTd.textContent = apt.date;

        // 5. Time
        const timeTd = document.createElement('td');
        timeTd.textContent = formatTime(apt.time);

        // 6. Type
        const typeTd = document.createElement('td');
        const typeBadge = document.createElement('span');
        typeBadge.className = 'spec-badge';
        typeBadge.textContent = apt.type;
        typeTd.appendChild(typeBadge);

        // 7. Reason
        const reasonTd = document.createElement('td');
        reasonTd.textContent = apt.reason;

        // 8. Status
        const statusTd = document.createElement('td');
        const statusBadge = document.createElement('span');
        statusBadge.className = 'status-badge';
        statusBadge.textContent = apt.status;

        if (apt.status === 'Completed') {
            statusBadge.classList.add('status-active');
        } else if (apt.status === 'Cancelled') {
            statusBadge.classList.add('status-inactive');
        } else {
            statusBadge.classList.add('status-scheduled');
        }
        statusTd.appendChild(statusBadge);

        // 9. Actions (Reschedule, Complete, and Cancel buttons for Scheduled appointments)
        const actionsTd = document.createElement('td');
        if (apt.status === 'Scheduled') {
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'table-actions';

            const rescheduleBtn = document.createElement('button');
            rescheduleBtn.type = 'button';
            rescheduleBtn.className = 'btn-sm btn-edit btn-reschedule';
            rescheduleBtn.textContent = 'Reschedule';
            rescheduleBtn.dataset.id = apt.id;

            const completeBtn = document.createElement('button');
            completeBtn.type = 'button';
            completeBtn.className = 'btn-sm btn-view btn-complete';
            completeBtn.textContent = 'Complete';
            completeBtn.dataset.id = apt.id;

            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'btn-sm btn-delete btn-cancel';
            cancelBtn.textContent = 'Cancel';
            cancelBtn.dataset.id = apt.id;

            actionsDiv.append(rescheduleBtn, completeBtn, cancelBtn);
            actionsTd.appendChild(actionsDiv);
        } else {
            actionsTd.textContent = '-';
        }

        tr.append(indexTd, patientTd, doctorTd, dateTd, timeTd, typeTd, reasonTd, statusTd, actionsTd);
        appointmentsTbody.appendChild(tr);
    });
}

// Fetches only appointments and re-renders the table
async function loadAppointments() {
    try {
        const response = await fetch(APPOINTMENTS_URL);

        if (!response.ok) {
            throw new Error('Failed to load appointments');
        }

        appointments = await response.json();
        displayAppointments();
    } catch (error) {
        console.error(error);
        showStatus(listStatus, 'Could not load appointments. Make sure json-server is running.', 'error');
    }
}

// Updates an appointment's status (Completed or Cancelled) using PATCH
async function updateAppointmentStatus(id, newStatus) {
    showStatus(listStatus, '');

    try {
        const response = await fetch(`${APPOINTMENTS_URL}/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus }),
        });

        if (!response.ok) {
            throw new Error('Failed to update appointment status');
        }

        await response.json();
        await loadAppointments();
        showStatus(listStatus, `Appointment marked as ${newStatus}.`, 'success');
    } catch (error) {
        console.error(error);
        showStatus(listStatus, 'Could not update status. Make sure json-server is running.', 'error');
    }
}

// Hides the cancel confirmation modal and clears pending ID
function closeCancelModal() {
    pendingCancelId = null;
    if (cancelModal) {
        cancelModal.hidden = true;
    }
}

if (closeCancelModalBtn) {
    closeCancelModalBtn.addEventListener('click', closeCancelModal);
}

if (keepAppointmentBtn) {
    keepAppointmentBtn.addEventListener('click', closeCancelModal);
}

if (cancelModal) {
    cancelModal.addEventListener('click', (e) => {
        if (e.target === cancelModal) {
            closeCancelModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !cancelModal.hidden) {
            closeCancelModal();
        }
    });
}

if (confirmCancelBtn) {
    confirmCancelBtn.addEventListener('click', async () => {
        if (!pendingCancelId) return;

        const id = pendingCancelId;
        confirmCancelBtn.disabled = true;

        try {
            await updateAppointmentStatus(id, 'Cancelled');

            if (String(editingId) === String(id)) {
                bookingModal.hidden = true;
                resetBookingForm();
            }
        } finally {
            confirmCancelBtn.disabled = false;
            closeCancelModal();
        }
    });
}

// Handles Reschedule, Complete, and Cancel clicks using event delegation on the table body
if (appointmentsTbody) {
    appointmentsTbody.addEventListener('click', (e) => {
        const rescheduleBtn = e.target.closest('.btn-reschedule');
        if (rescheduleBtn) {
            const id = rescheduleBtn.dataset.id;
            const apt = appointments.find((a) => String(a.id) === String(id));
            if (!apt) return;

            editingId = apt.id;
            patientSelect.value = apt.patientId;
            doctorSelect.value = apt.doctorId;
            dateInput.value = apt.date;
            timeInput.value = apt.time;
            typeSelect.value = apt.type;
            reasonInput.value = apt.reason;

            clearAllErrors();
            setMinBookingDate();
            if (bookingModalTitle) bookingModalTitle.textContent = 'Reschedule Appointment';
            if (submitBookingBtn) submitBookingBtn.textContent = 'Update Appointment';
            bookingModal.hidden = false;
            return;
        }

        const completeBtn = e.target.closest('.btn-complete');
        if (completeBtn) {
            updateAppointmentStatus(completeBtn.dataset.id, 'Completed');
            return;
        }

        const cancelBtn = e.target.closest('.btn-cancel');
        if (!cancelBtn) return;

        const id = cancelBtn.dataset.id;
        const apt = appointments.find((a) => String(a.id) === String(id));
        const patient = apt ? patients.find((p) => String(p.id) === String(apt.patientId)) : null;
        const label = patient ? `"${patient.fullName}"` : 'this patient';

        pendingCancelId = id;
        if (cancelModalMessage) {
            cancelModalMessage.textContent = apt
                ? `Are you sure you want to cancel the appointment for ${label} on ${apt.date}?`
                : 'Are you sure you want to cancel this appointment?';
        }
        if (cancelModal) {
            cancelModal.hidden = false;
        }
    });
}

// Fetches patients, doctors, and appointments together when the page loads
async function loadAllData() {
    try {
        const [patientsRes, doctorsRes, appointmentsRes] = await Promise.all([
            fetch(PATIENTS_URL),
            fetch(DOCTORS_URL),
            fetch(APPOINTMENTS_URL),
        ]);

        if (!patientsRes.ok || !doctorsRes.ok || !appointmentsRes.ok) {
            throw new Error('Failed to load data');
        }

        patients = await patientsRes.json();
        doctors = await doctorsRes.json();
        appointments = await appointmentsRes.json();

        populatePatientDropdown();
        populateDoctorDropdown();
        displayAppointments();
    } catch (error) {
        console.error(error);
        if (tableWrapper) tableWrapper.hidden = true;
        if (paginationBar) paginationBar.hidden = true;
        showStatus(listStatus, 'Could not load data. Make sure json-server is running.', 'error');
    }
}

// Initial load when the page opens
setMinBookingDate();
loadAllData();
