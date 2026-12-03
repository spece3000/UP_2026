const body_services = document.querySelector(".cart_services--sec");

async function loadServices() {
    const token = localStorage.getItem("token");
    let bookedIds = [];

    if (token) {
        try {
            const res = await fetch('/services/bookings', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                const bookings = await res.json();
                bookedIds = bookings.map(b => Number(b.ServiceId));
            }
        } catch (err) {
            console.error(err);
        }
    }

    try {
        const response = await fetch('/service');
        if (!response.ok) throw new Error("Услуги не найдены");

        const services = await response.json();

        body_services.innerHTML = "";

        services.forEach(s => {
            const isBooked = bookedIds.includes(Number(s.ServiceId));

            body_services.innerHTML += `
                <div class="cart_services" data-service-id="${s.ServiceId}">
                    <img
                        src="${s.ServiceImage}"
                        alt="${s.ServiceName}"
                        class="cart_services--img"
                    />

                    <div class="cart_services--description">
                        <h3 class="cart_services--title">${s.ServiceName}</h3>
                        <p class="cart_services--text">${s.ServiceDescription}</p>

                        <div class="cart_services--UI">
                            <button
                                class="cart_services--button ${isBooked ? 'active' : ''}"
                                onclick="toggleServiceBooking(${s.ServiceId}, this)"
                            >
                                ${isBooked ? "вы записаны (отписаться)" : "участвовать"}
                            </button>

                            <p class="cart_services--price">${s.ServicePrice}р.</p>
                            <p class="cart_services--data">
                                с ${s.ServiceDateStart} по ${s.ServiceDateEnd}
                            </p>
                        </div>
                    </div>
                </div>
            `;
        });
    } catch (err) {
        console.error("Ошибка загрузки сервисов:", err);
    }
}

window.toggleServiceBooking = async function(serviceId, button) {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Чтобы записаться, нужно войти в аккаунт.");
        return;
    }

    button.disabled = true;

    try {
        const res = await fetch('/services/book', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ serviceId: Number(serviceId) })
        });

        const data = await res.json();
        if (!res.ok) return;

        if (data.status === 'added') {
            button.textContent = "вы записаны (отписаться)";
            button.classList.add('active');
        } else {
            button.textContent = "участвовать";
            button.classList.remove('active');
        }
    } catch (err) {
        console.error(err);
        alert("Ошибка сети");
    } finally {
        button.disabled = false;
    }
};

loadServices();