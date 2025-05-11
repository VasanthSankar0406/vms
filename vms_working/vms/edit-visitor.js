document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const visitorId = urlParams.get('id');

    if (!visitorId) {
        alert('Visitor ID is missing in the URL!');
        window.location.href = 'manage-visitor.html';
        return;
    }

    fetch(`http://localhost:8080/visitor/${visitorId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Visitor not found");
            }
            return response.json();
        })
        .then(visitor => {
            document.getElementById('visitor-id').value = visitor.id;
            document.getElementById('name').value = visitor.name;
            document.getElementById('email').value = visitor.email;
            document.getElementById('phone').value = visitor.phone;
        })
        .catch(error => {
            console.error('Error fetching visitor data:', error);
            alert('Failed to load visitor data.');
            window.location.href = 'manage-visitor.html';
        });

    document.getElementById('edit-visitor-form').addEventListener('submit', function(e) {
        e.preventDefault();

        const visitorData = {
            id: document.getElementById('visitor-id').value,
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value
        };

        fetch(`http://localhost:8080/visitor/${visitorData.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(visitorData)
        })
            .then(response => {
                if (response.ok) {
                    alert('Visitor details updated successfully!');
                    window.location.href = 'manage-visitor.html';
                } else {
                    throw new Error('Failed to update');
                }
            })
            .catch(error => {
                console.error('Error updating visitor data:', error);
                alert('Error updating visitor details.');
            });
    });
});