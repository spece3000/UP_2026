const body_services = document.querySelector(".cart_services--sec")

async function loadProduct() {
    try {
        const response = await fetch(`/service`);
        if (!response.ok) throw new Error("Товар не найден");
        const services = await response.json();
        
        body_services.innerHTML = ``

        services.forEach((s) =>{
            body_services.innerHTML += `
            <div class="cart_services" data-service-id="${s.ServiceId}">
                <img
                src="${s.ServiceImage}"
                alt="${s.ServiceName}"
                class="cart_services--img"
                />
                <div class="cart_services--description">
                <h3 class="cart_services--title">${s.ServiceName}</h3>
                <p class="cart_services--text">
                    ${s.ServiceDescription}
                </p>
                <div class="cart_services--UI">
                    <button class="cart_services--button">участвовать</button>
                    <p class="cart_services--price">${s.ServicePrice}р.</p>
                    <p class="cart_services--data">
                    с ${s.ServiceDateStart} по ${s.ServiceDateEnd}
                    </p>
                </div>
                </div>
            </div>`
        });

    } catch (err) {
        console.error("Ошибка загрузки сервисов:", err);
    }
}

loadProduct();