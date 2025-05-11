document.addEventListener('DOMContentLoaded', function () {
    
    // Toggle Sidebar
    document.querySelector('.menu-toggle').addEventListener('click', function () {
        const sidebar = document.querySelector('.sidebar');
        sidebar.style.display = sidebar.style.display === 'none' ? 'block' : 'none';
    });

    // Highlight current page in sidebar
    const currentPage = window.location.pathname.split('/').pop();
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        const link = item.querySelector('a');
        const href = link.getAttribute('href');
        item.classList.remove('active');

        if (currentPage === '' || currentPage === 'index.html' || currentPage === '/') {
            if (href === 'index.html') item.classList.add('active');
        } else if (href === currentPage) {
            item.classList.add('active');
        }
    });
    
    // Time formatter function
    function timeAgo(dateStr) {
        const now = new Date();
        const [year, month, day] = dateStr.split('-').map(Number);
        const visitorDate = new Date(year, month - 1, day);
    
        const todayStr = now.toDateString();
        const visitorStr = visitorDate.toDateString();
    
        if (visitorStr === todayStr) return 'Today';
        
        const diffTime = now - visitorDate;
        const seconds = Math.floor(diffTime / 1000);
        const days = Math.floor(seconds / (60 * 60 * 24));
    
        if (days === 1) return 'Yesterday';
        if (days < 7) return `${days} days ago`;
    
        return visitorDate.toLocaleDateString();
    }
    
    
    
    // Fetch and display visitor stats
    fetch('http://localhost:8080/visitor/manage-visitors')
        .then(response => response.json())
        .then(data => {
            const today = new Date();
            const visitorsToday = data.filter(visitor => new Date(visitor.date).toDateString() === today.toDateString());
            
            const yesterday = new Date();
            yesterday.setDate(today.getDate() - 1);
            const visitorsYesterday = data.filter(visitor => new Date(visitor.date).toDateString() === yesterday.toDateString());

            const weekAgo = new Date();
            weekAgo.setDate(today.getDate() - 6); // include today
            const visitorsLast7Days = data.filter(visitor => {
                const visitDate = new Date(visitor.date);
                return visitDate >= weekAgo && visitDate <= today;
            });

            const html = `
                <div class="stat-card">
                    <div>
                        <div class="stat-title">TODAY</div>
                        <div class="stat-value">${visitorsToday.length}</div>
                    </div>
                    <div class="stat-icon" style="color: #e83e8c;">👤</div>
                </div>
                <div class="stat-card">
                    <div>
                        <div class="stat-title">YESTERDAY</div>
                        <div class="stat-value">${visitorsYesterday.length}</div>
                    </div>
                    <div class="stat-icon" style="color: #17a2b8;">📅</div>
                </div>
                <div class="stat-card">
                    <div>
                        <div class="stat-title">LAST 7 DAYS</div>
                        <div class="stat-value">${visitorsLast7Days.length}</div>
                    </div>
                    <div class="stat-icon" style="color: #28a745;">📊</div>
                </div>
                <div class="stat-card">
                    <div>
                        <div class="stat-title">TOTAL VISITOR</div>
                        <div class="stat-value">${data.length}</div>
                    </div>
                    <div class="stat-icon" style="color: #ffc107;">👁️</div>
                </div>`;

            document.querySelector('.stats-container').innerHTML = html;

            // Show all visitors based on most recent first
            let recentHtml = '';
            data.slice().reverse().forEach(visitor => {
                const timeText = timeAgo(visitor.date);

                recentHtml += `
                    <div class="recent-inner-container">
                        <div class="image">
                            <img src="user.png" style="width: 50px; object-fit: cover;">
                        </div>
                        <div class="desc">
                            <div class="about">
                                <p class="name">${visitor.name}</p>
                                <p class="email">${visitor.email}</p>
                            </div>
                            <div class="time">
                                <p class="time-now">${timeText}</p>
                            </div>
                        </div>
                    </div>`;
            });

            document.querySelector('.recent-table').innerHTML = recentHtml;
        })
        .catch(error => {
            console.error('Error fetching visitor data:', error);
        });

});
