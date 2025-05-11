document.addEventListener('DOMContentLoaded', function () {
    const API_BASE_URL = 'http://localhost:8080';
    let currentHost = '';
    let allVisitors = [];
    let currentViewMode = 'all'; // 'all', 'waiting', 'myVisitors'

    // DOM Elements
    const loadingIndicator = document.getElementById('loadingIndicator');
    const visitorTableBody = document.getElementById('visitorTableBody');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    const modal = document.getElementById('visitorDetailModal');
    const visitorInfo = document.getElementById('visitorInfo');
    const modalActionButtons = document.getElementById('modalActionButtons');
    const debugInfo = document.getElementById('debugInfo');

    // Filter buttons
    const filterAll = document.getElementById('filterAll');
    const filterWaiting = document.getElementById('filterWaiting');

    // Setup sidebar toggle
    document.querySelector('.menu-toggle').addEventListener('click', function () {
        const sidebar = document.querySelector('.sidebar');
        sidebar.classList.toggle('active');
    });

    // Highlight current page in sidebar
    const currentPage = window.location.pathname.split('/').pop();
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        const link = item.querySelector('a');
        const href = link.getAttribute('href');
        item.classList.remove('active');
        if (currentPage === '' || currentPage === 'host-dashboard.html' || currentPage === '/') {
            if (href === 'host-dashboard.html') item.classList.add('active');
        } else if (href === currentPage) {
            item.classList.add('active');
        }
    });

    // Modal close
    document.querySelector('.close-modal').addEventListener('click', closeModal);
    window.addEventListener('click', function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    // Filter buttons
    filterAll.addEventListener('click', function () {
        setActiveFilter('all');
    });
    filterWaiting.addEventListener('click', function () {
        setActiveFilter('waiting');
    });



    // Load current host
    getCurrentHost();

    function getCurrentHost() {
        const hostName = localStorage.getItem('hostName') || sessionStorage.getItem('hostName');
        if (hostName) {
            currentHost = hostName;
            loadAllVisitors();
        } else {
            currentHost = 'PRINCIPAL'; // default
            loadAllVisitors();
        }
    }

    function loadAllVisitors() {
        showLoading(true);
        fetch(`${API_BASE_URL}/visitor/manage-visitors`)
            .then(response => {
                if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
                return response.json();
            })
            .then(data => {
                allVisitors = data;
                filterAndRenderVisitors();
                showLoading(false);
            })
            .catch(error => {
                console.error('Error loading visitors:', error);
                showError(`Failed to load visitors: ${error.message}`);
                loadVisitorsForCurrentHost();
            });
    }

    function loadVisitorsForCurrentHost() {
        showLoading(true);
        fetch(`${API_BASE_URL}/visitor/by-host/${currentHost}`)
            .then(response => {
                if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
                return response.json();
            })
            .then(data => {
                allVisitors = data;
                filterAndRenderVisitors();
                showLoading(false);
            })
            .catch(error => {
                console.error('Error loading visitors for host:', error);
                showError(`Failed to load visitors: ${error.message}`);
                showLoading(false);
            });
    }

    function setActiveFilter(mode) {
        currentViewMode = mode;
        filterAll.classList.toggle('active', mode === 'all');
        filterWaiting.classList.toggle('active', mode === 'waiting');
        filterAndRenderVisitors();
    }

    function filterAndRenderVisitors() {
        let filteredVisitors = [...allVisitors];
        if (currentViewMode === 'waiting') {
            filteredVisitors = allVisitors.filter(v => v.status === 'WAITING');
        } else if (currentViewMode === 'myVisitors') {
            filteredVisitors = allVisitors.filter(v => v.meetingPerson === currentHost);
        }
        renderVisitorsTable(filteredVisitors);
    }

    function renderVisitorsTable(visitors) {
        visitorTableBody.innerHTML = '';
        if (visitors.length === 0) {
            visitorTableBody.innerHTML = `
                <tr><td colspan="9" class="no-data">No visitors found</td></tr>
            `;
            return;
        }

        visitors.forEach(visitor => {
            const row = document.createElement('tr');
            row.className = `status-${visitor.status.toLowerCase()} clickable-row`;
            const visitDate = new Date(visitor.date).toLocaleDateString();

            row.innerHTML = `
                <td>${visitor.id}</td>
                <td>${visitor.name}</td>
                <td>${visitor.email}</td>
                <td>${visitor.phone}</td>
                <td>${visitDate}</td>
                <td>${visitor.role}</td>
                <td><span class="status-badge ${visitor.status.toLowerCase()}">${visitor.status}</span></td>
                <td>${visitor.meetingPerson || 'N/A'}</td>
                <td>
                    <button class="btn btn-view" data-id="${visitor.id}">View</button>
                    ${visitor.status === 'WAITING' ? `
                        <button class="btn btn-approve" data-id="${visitor.id}">Approve</button>
                        <button class="btn btn-reject" data-id="${visitor.id}">Reject</button>
                    ` : ''}
                </td>
            `;
            visitorTableBody.appendChild(row);

            row.addEventListener('click', function (e) {
                if (!e.target.classList.contains('btn')) {
                    showVisitorDetails(visitor.id);
                }
            });
        });

        document.querySelectorAll('.btn-view').forEach(button => {
            button.addEventListener('click', function () {
                const visitorId = this.getAttribute('data-id');
                showVisitorDetails(visitorId);
            });
        });

        document.querySelectorAll('.btn-approve').forEach(button => {
            button.addEventListener('click', function () {
                const visitorId = this.getAttribute('data-id');
                updateVisitorStatus(visitorId, 'VISITED');
            });
        });

        document.querySelectorAll('.btn-reject').forEach(button => {
            button.addEventListener('click', function () {
                const visitorId = this.getAttribute('data-id');
                updateVisitorStatus(visitorId, 'REJECTED');
            });
        });
    }

    function updateVisitorStatus(visitorId, newStatus) {
        showLoading(true);
        fetch(`${API_BASE_URL}/visitor/${visitorId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        })
            .then(response => {
                if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
                return response.json();
            })
            .then(updatedVisitor => {
                showSuccess(`Visitor status updated to ${newStatus}`);
                const index = allVisitors.findIndex(v => v.id == visitorId);
                if (index !== -1) allVisitors[index] = updatedVisitor;
                filterAndRenderVisitors();
                closeModal();
                showLoading(false);
            })
            .catch(error => {
                console.error('Error updating visitor status:', error);
                showError(`Failed to update status: ${error.message}`);
                showLoading(false);
            });
    }

    function showVisitorDetails(visitorId) {
        const visitor = allVisitors.find(v => v.id == visitorId);
        if (!visitor) return showError('Visitor not found');

        const visitDate = new Date(visitor.date).toLocaleDateString();
        visitorInfo.innerHTML = `
            <div class="detail-row"><strong>ID:</strong> <span>${visitor.id}</span></div>
            <div class="detail-row"><strong>Name:</strong> <span>${visitor.name}</span></div>
            <div class="detail-row"><strong>Email:</strong> <span>${visitor.email}</span></div>
            <div class="detail-row"><strong>Phone:</strong> <span>${visitor.phone}</span></div>
            <div class="detail-row"><strong>Address:</strong> <span>${visitor.address || 'N/A'}</span></div>
            <div class="detail-row"><strong>Meeting With:</strong> <span>${visitor.meetingPerson || 'N/A'}</span></div>
            <div class="detail-row"><strong>Visit Date:</strong> <span>${visitDate}</span></div>
            <div class="detail-row"><strong>Role:</strong> <span>${visitor.role}</span></div>
            <div class="detail-row"><strong>Status:</strong> <span class="status-badge ${visitor.status.toLowerCase()}">${visitor.status}</span></div>
        `;

        modalActionButtons.innerHTML = '';
        if (visitor.status === 'WAITING') {
            modalActionButtons.innerHTML = `
                <button class="btn btn-approve" data-id="${visitor.id}">Mark as Visited</button>
                <button class="btn btn-reject" data-id="${visitor.id}">Reject</button>
            `;
            modalActionButtons.querySelector('.btn-approve').addEventListener('click', function () {
                updateVisitorStatus(visitor.id, 'VISITED');
            });
            modalActionButtons.querySelector('.btn-reject').addEventListener('click', function () {
                updateVisitorStatus(visitor.id, 'REJECTED');
            });
        }

        openModal();
    }

    function openModal() {
        modal.style.display = 'block';
    }

    function closeModal() {
        modal.style.display = 'none';
    }

    function showLoading(show) {
        loadingIndicator.style.display = show ? 'flex' : 'none';
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        setTimeout(() => errorMessage.style.display = 'none', 5000);
    }

    function showSuccess(message) {
        successMessage.textContent = message;
        successMessage.style.display = 'block';
        setTimeout(() => successMessage.style.display = 'none', 3000);
    }

    function debug(message) {
        if (debugInfo) {
            debugInfo.innerHTML += `<p>${message}</p>`;
        }
        console.log(message);
    }
});
