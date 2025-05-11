document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const content = document.querySelector('.content');

    // Function to toggle sidebar
    menuToggle.addEventListener('click', function() {
        sidebar.classList.toggle('open'); // Toggle the sidebar visibility
        content.classList.toggle('expanded'); // Adjust content margin
    });

    // Function to handle window resize
    function handleResize() {
        if (window.innerWidth > 768) {
            menuToggle.style.display = 'none'; // Hide hamburger button on larger screens
            sidebar.classList.remove('open'); // Ensure sidebar is closed
            content.classList.remove('expanded'); // Reset content margin
        } else {
            menuToggle.style.display = 'flex'; // Show hamburger button on smaller screens
        }
    }

    // Initial check on page load
    handleResize();

    // Add event listener for window resize
    window.addEventListener('resize', handleResize);
});