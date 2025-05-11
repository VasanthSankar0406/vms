document.querySelector('.menu-toggle').addEventListener('click', function() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.style.display = sidebar.style.display === 'none' ? 'block' : 'none';
});

// Form submission
document.getElementById('add-visitor-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const formData = new FormData();
    formData.append('name', document.getElementById('fullname').value);
    formData.append('email', document.getElementById('email').value);
    formData.append('phone', document.getElementById('phone').value);
    formData.append('address', document.getElementById('address').value);
    formData.append('meetingPerson', document.getElementById('meeting-with').value);
    formData.append('role', document.getElementById('role').value);

    // Attach today's date in yyyy-MM-dd format
    const today = new Date().toISOString().split('T')[0];
    formData.append('date', today);

    fetch('http://localhost:8080/visitor/add-visitors', {
        method: 'POST',
        body: formData
    })
    .then(response => {
        if (response.ok) {
            document.getElementById('add-visitor-form').reset();
            document.querySelector('.submitted').textContent = 'Visitor added successfully!';
        } else {
            alert('Failed to add visitor.');
        }
        setTimeout(() => {
            document.querySelector('.submitted').textContent = '';
        }, 3000);
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Error adding visitor.');
    });
});