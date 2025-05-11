document.addEventListener('DOMContentLoaded', function () {
    let user = [];
    const alertBox = document.querySelector('.alert');
    const btnYes = document.querySelector('.btn-yes');
    const btnNo = document.querySelector('.btn-no');
    let selectedVisitorId = null;
    let selectedRow = null;

    // Set today's date as default "to date" and yesterday as default "from date"
    function setDefaultDates() {
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(today.getDate() - 7); // Default to one week

        const toDateInput = document.getElementById('to-date');
        const fromDateInput = document.getElementById('from-date');

        // Format dates as YYYY-MM-DD for input[type="date"]
        toDateInput.value = formatDateForInput(today);
        fromDateInput.value = formatDateForInput(yesterday);
    }

    // Format date for input fields
    function formatDateForInput(date) {
        return date.toISOString().split('T')[0];
    }

    // Format date for server requests
    function formatDateForServer(dateString) {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // Fetch and render visitors
    function fetchVisitors() {
        // Show loading indicator
        const tbody = document.querySelector('table tbody');
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Loading...</td></tr>';

        fetch("http://localhost:8080/visitor/manage-visitors")
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Server returned ${response.status}: ${response.statusText}`);
                }
                return response.json();
            })
            .then(data => {
                user = data;
                console.log("All visitors:", user);
                renderTable(user);
            })
            .catch(error => {
                console.error('Error fetching visitors:', error);
                const tbody = document.querySelector('table tbody');
                tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Error loading visitors. Please try again.</td></tr>';
            });
    }

    // Function to render table with data
    function renderTable(data) {
        const tbody = document.querySelector('table tbody');
        tbody.innerHTML = ''; // Clear current table data

        if (!data || data.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="4" style="text-align: center;">No visitors found.</td>';
            tbody.appendChild(row);
            return;
        }

        data.forEach(visitor => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${visitor.name || 'N/A'}</td>
                <td>${visitor.email || 'N/A'}</td>
                <td>${visitor.phone || 'N/A'}</td>
                <td>
                    <a href="edit-visitor.html?id=${visitor.id}" class="action-btn">✏️</a>
                    <a href="#" class="action-btn delete" data-id="${visitor.id}">🗑️</a>
                </td>
            `;
            tbody.appendChild(row);

            // Custom delete alert trigger
            row.querySelector('.delete').addEventListener('click', function (e) {
                e.preventDefault();
                selectedVisitorId = this.getAttribute('data-id');
                selectedRow = row;
                alertBox.classList.add('active');
            });
        });
    }

    // Setup page on load
    setDefaultDates();
    fetchVisitors();

    // YES button - delete
    btnYes.addEventListener('click', function () {
        if (!selectedVisitorId) return;
        fetch(`http://localhost:8080/visitor/${selectedVisitorId}`, {
            method: 'DELETE'
        })
            .then(response => {
                if (response.ok) {
                    selectedRow.remove();
                    alert('Visitor deleted successfully.');
                } else {
                    alert('Failed to delete visitor.');
                }
                alertBox.classList.remove('active');
                selectedVisitorId = null;
                selectedRow = null;
            })
            .catch(error => {
                console.error('Error deleting visitor:', error);
                alert('Error deleting visitor.');
                alertBox.classList.remove('active');
                selectedVisitorId = null;
                selectedRow = null;
            });
    });

    // NO button - cancel
    btnNo.addEventListener('click', function () {
        alertBox.classList.remove('active');
        selectedVisitorId = null;
        selectedRow = null;
    });

    // Sidebar toggle
    document.querySelector('.menu-toggle').addEventListener('click', function () {
        const sidebar = document.querySelector('.sidebar');
        sidebar.style.display = sidebar.style.display === 'none' ? 'block' : 'none';
    });

    // Active nav highlight
    const currentPage = window.location.pathname.split('/').pop();
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        const link = item.querySelector('a');
        const href = link.getAttribute('href');
        item.classList.remove('active');
        if (currentPage === 'manage-visitor.html') {
            if (href === 'manage-visitor.html') {
                item.classList.add('active');
            }
        } else if (href === currentPage) {
            item.classList.add('active');
        }
    });

    // Filter form submission
    document.getElementById('filter-form').addEventListener('submit', function (e) {
        e.preventDefault();

        const fromDateInput = document.getElementById('from-date').value;
        const toDateInput = document.getElementById('to-date').value;

        if (!fromDateInput || !toDateInput) {
            alert('Please select both from and to dates.');
            return;
        }

        const from = formatDateForServer(fromDateInput);
        const to = formatDateForServer(toDateInput);

        console.log(`Filtering visitors from ${from} to ${to}`);

        // Show loading indicator
        const tbody = document.querySelector('table tbody');
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Loading...</td></tr>';

        // First try server-side filtering
        fetch(`http://localhost:8080/visitor/filter?fromDate=${from}&toDate=${to}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Server returned ${response.status}: ${response.statusText}`);
                }
                return response.json();
            })
            .then(data => {
                console.log('Filtered data received from server:', data);
                
                if (Array.isArray(data)) {
                    if (data.length === 0) {
                        console.log("No visitors found in the date range");
                    }
                    renderTable(data);
                } else {
                    throw new Error('Invalid data format from server');
                }
            })
            .catch(error => {
                console.error('Server filter failed:', error);
                console.log('Falling back to client-side filtering');
                
                // Client-side filtering as fallback
                if (user && user.length > 0) {
                    // Parse the from and to dates once
                    const fromDate = new Date(from);
                    fromDate.setHours(0, 0, 0, 0);
                    
                    const toDate = new Date(to);
                    toDate.setHours(23, 59, 59, 999);
                    
                    // Filter visitors based on date
                    const filteredVisitors = user.filter(visitor => {
                        if (!visitor.date) return false;
                        
                        const visitorDate = new Date(visitor.date);
                        visitorDate.setHours(12, 0, 0, 0); // Set to noon to avoid timezone issues
                        
                        const isInRange = visitorDate >= fromDate && visitorDate <= toDate;
                        console.log(`Visitor: ${visitor.name}, Date: ${visitor.date}, In range: ${isInRange}`);
                        return isInRange;
                    });
                    
                    console.log(`Found ${filteredVisitors.length} visitors in client-side filter`);
                    renderTable(filteredVisitors);
                } else {
                    tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Error filtering visitors. Please try again.</td></tr>';
                }
            });
    });

    // Reset button functionality
    const resetButton = document.getElementById('reset-filter');
    if (resetButton) {
        resetButton.addEventListener('click', function() {
            setDefaultDates();
            fetchVisitors(); // Reset to show all visitors
        });
    }
});