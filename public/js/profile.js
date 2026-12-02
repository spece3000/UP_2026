async function loadProfile() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const res = await fetch('/me', {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'index.html';
            return;
        }
        if (!res.ok) throw new Error('Ошибка загрузки профиля');

        const u = await res.json();

        document.querySelector('.user_title').textContent = u.UserName;
        document.querySelector('.user_info.tel').textContent = `телефон: ${u.UserPhone}`;
        document.querySelector('.user_info.mail').textContent = `почта: ${u.UserEmail}`;

    } catch (err) {
        console.error('Ошибка профиля:', err);
    }
}

document.querySelector('.exit_user--button')?.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
});

loadProfile();