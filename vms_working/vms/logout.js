function logout() {
    sessionStorage.removeItem('user');
    window.location.href = 'register.html';
}