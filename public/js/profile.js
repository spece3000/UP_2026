let currentUser = null;
let cartTotal = 0;
let allFavorites = [];
let favoritesPage = 0;

async function loadProfile() {
    const token = localStorage.getItem('token');

    if (!token) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const res = await fetch('/me', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (res.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'index.html';
            return;
        }

        if (!res.ok) throw new Error('Ошибка загрузки профиля');

        currentUser = await res.json();

        document.querySelector('.user_title').textContent = currentUser.UserName;
        document.querySelector('.user_info.tel').textContent = `телефон: ${currentUser.UserPhone}`;
        document.querySelector('.user_info.mail').textContent = `почта: ${currentUser.UserEmail}`;
    } catch (err) {
        console.error('Ошибка профиля:', err);
    }
}

async function loadCart() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch('/cart', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) return;

        const items = await res.json();
        const basketDiv = document.querySelector('.basket');
        const priceText = document.querySelector('.price_basket');

        basketDiv.innerHTML = '';
        cartTotal = 0;

        if (items.length === 0) {
            basketDiv.innerHTML = `
                <p style="text-align:center; width:100%; grid-column: 1/-1; font-family: Oswald; font-size: 30px">
                    Корзина пуста
                </p>
            `;
        } else {
            items.forEach(item => {
                cartTotal += item.UnitPriceCart * item.QuantityCart;

                basketDiv.innerHTML += `
                    <div class="basket_item">
                        <img
                            src="${item.ProductImage}"
                            alt="${item.ProductName}"
                            class="basket_img"
                        />

                        <p class="basket_price">
                            ${item.UnitPriceCart}руб.
                            ${item.QuantityCart > 1
                                ? `<span class="basket_qty">x${item.QuantityCart}</span>`
                                : ''}
                        </p>

                        <button
                            class="basket_remove"
                            onclick="removeFromCart(${item.CartId})"
                            title="Удалить"
                        >
                            ×
                        </button>
                    </div>
                `;
            });
        }

        priceText.textContent = `${cartTotal}руб.`;
    } catch (err) {
        console.error('Ошибка загрузки корзины:', err);
    }
}

async function removeFromCart(cartId) {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        await fetch(`/cart/${cartId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        loadCart();
    } catch (err) {
        console.error(err);
    }
}

document.querySelector('.clear_basket')?.addEventListener('click', async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    if (!confirm("Очистить корзину?")) return;

    try {
        await fetch('/cart/clear', {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        loadCart();
    } catch (err) {
        console.error(err);
    }
});

document.querySelector('.buy_basket')?.addEventListener('click', () => {
    if (cartTotal === 0) {
        alert("Корзина пуста, нечего покупать!");
        return;
    }

    document.getElementById('modal_checkout').classList.add('is-open');
});

document.getElementById('checkout_form')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');
    if (!token) return;

    const btn = e.target.querySelector('button[type="submit"]');
    btn.textContent = "Оформление...";
    btn.disabled = true;

    try {
        await fetch('/cart/clear', {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        document.getElementById('modal_checkout').classList.remove('is-open');
        e.target.reset();
        alert("Успешная покупка! Ваш заказ передан в доставку.");
        loadCart();
    } catch (err) {
        console.error(err);
        alert("Ошибка оформления заказа");
    } finally {
        btn.textContent = "доставить";
        btn.disabled = false;
    }
});

document.querySelector('.change_user--button')?.addEventListener('click', () => {
    if (!currentUser) return;

    document.getElementById('edit-name').value = currentUser.UserName;
    document.getElementById('edit-email').value = currentUser.UserEmail;
    document.getElementById('edit-tel').value = currentUser.UserPhone;
    document.getElementById('modal_edit').classList.add('is-open');
});

document.getElementById('edit_form')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');
    const errEl = document.getElementById('edit_error');
    errEl.style.display = 'none';

    const payload = {
        user_name: document.getElementById('edit-name').value.trim(),
        user_email: document.getElementById('edit-email').value.trim(),
        user_tel: document.getElementById('edit-tel').value.trim()
    };

    try {
        const res = await fetch('/me', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok) {
            errEl.textContent = data.message || "Ошибка сохранения";
            errEl.style.display = 'block';
            return;
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        document.getElementById('modal_edit').classList.remove('is-open');
        loadProfile();
    } catch (err) {
        console.error(err);
        errEl.textContent = "Ошибка сети";
        errEl.style.display = 'block';
    }
});

document.querySelector('.delete_user--button')?.addEventListener('click', async () => {
    if (!confirm("Вы уверены, что хотите удалить аккаунт? Это действие необратимо.")) {
        return;
    }

    const token = localStorage.getItem('token');

    try {
        const res = await fetch('/me', {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (res.ok) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            alert("Аккаунт удален.");
            window.location.href = 'index.html';
        } else {
            alert("Не удалось удалить аккаунт.");
        }
    } catch (err) {
        console.error(err);
        alert("Ошибка сети.");
    }
});

document.querySelector('.exit_user--button')?.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
});

function getFavoritesPerPage() {
    return 3;
}

function createFavoriteCard(product) {
    return `
        <div class="product_cart">
            <img
                src="${product.ProductImage}"
                alt="${product.ProductName}"
                class="img_product--catalog"
            />

            <h4 class="product_title--catalog">${product.ProductName}</h4>
            <p class="product_price--catalog">${product.ProductPrice}р.</p>

            <div class="buttons_product--catalog">
                <button
                    class="button--catalog"
                    onclick="addToCart(${product.ProductId})"
                >
                    <img
                        class="img_cart--catalog"
                        src="img/icons/cart.svg"
                        alt=""
                    />
                </button>

                <button
                    class="button--catalog"
                    onclick="toggleFavoriteProfile(${product.ProductId})"
                >
                    <img
                        class="img_favorit--catalog"
                        src="img/icons/favourite_true.svg"
                        alt=""
                    />
                </button>
            </div>
        </div>
    `;
}

function updateFavoriteArrows(maxPage) {
    const prevButtons = [
        document.querySelector('.favorites--button:not(.reverse)'),
        document.querySelector('.button--catalog_tel:not(.reverse)')
    ].filter(Boolean);

    const nextButtons = [
        document.querySelector('.favorites--button.reverse'),
        document.querySelector('.button--catalog_tel.reverse')
    ].filter(Boolean);

    prevButtons.forEach(button => {
        button.disabled = favoritesPage === 0;
    });

    nextButtons.forEach(button => {
        button.disabled = favoritesPage >= maxPage;
    });
}

function renderFavoritesPage() {
    const favoritesDiv = document.querySelector('.favorites-div--main');
    if (!favoritesDiv) return;

    const perPage = getFavoritesPerPage();
    const maxPage = Math.max(0, Math.ceil(allFavorites.length / perPage) - 1);

    if (favoritesPage > maxPage) favoritesPage = maxPage;
    if (favoritesPage < 0) favoritesPage = 0;

    if (allFavorites.length === 0) {
        favoritesDiv.innerHTML = `
            <p style="text-align:center; font-family: Oswald; font-size: 20px; grid-column: 1/-1;">
                Нет избранных товаров
            </p>
        `;

        updateFavoriteArrows(0);
        return;
    }

    const start = favoritesPage * perPage;
    const visibleFavorites = allFavorites.slice(start, start + perPage);

    favoritesDiv.innerHTML = visibleFavorites
        .map(product => createFavoriteCard(product))
        .join('');

    updateFavoriteArrows(maxPage);
}

async function loadFavoritesInProfile() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch('/favorites', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) return;

        const items = await res.json();
        allFavorites = Array.isArray(items) ? items : [];

        renderFavoritesPage();
    } catch (err) {
        console.error(err);
    }
}

window.toggleFavoriteProfile = async function(productId) {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch('/favorites', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                productId: Number(productId)
            })
        });

        if (!res.ok) return;

        await loadFavoritesInProfile();
    } catch (err) {
        console.error(err);
    }
};

async function loadBookings() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch('/services/bookings', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) return;

        const items = await res.json();
        const list = document.getElementById('orders_list');
        list.innerHTML = '';

        if (items.length === 0) {
            list.innerHTML = `
                <p style="text-align:center; font-family: Oswald; font-size: 20px;">
                    Вы пока никуда не записались
                </p>
            `;
            return;
        }

        items.forEach(service => {
            list.innerHTML += `
                <div style="
                    display:flex;
                    justify-content:space-between;
                    align-items:center;
                    gap:10px;
                    background:#ffe2bd;
                    padding:10px 15px;
                    border-radius:10px;
                ">
                    <span style="
                        font-family:'Oswald', sans-serif;
                        font-size:20px;
                        font-weight:bold;
                    ">
                        ${service.ServiceName}
                    </span>

                    <button
                        onclick="cancelBooking(${service.ServiceId})"
                        style="
                            background-color:#a55b5b;
                            color:white;
                            border:none;
                            border-radius:5px;
                            padding:5px 10px;
                            cursor:pointer;
                            font-size:16px;
                            font-family:'Oswald', sans-serif;
                            flex-shrink:0;
                        "
                    >
                        отписаться
                    </button>
                </div>
            `;
        });
    } catch (err) {
        console.error(err);
    }
}

window.cancelBooking = async function(serviceId) {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch('/services/book', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                serviceId: Number(serviceId)
            })
        });

        if (!res.ok) return;

        await loadBookings();
    } catch (err) {
        console.error(err);
    }
};

function setupFavoriteArrows() {
    const prevButtons = [
        document.querySelector('.favorites--button:not(.reverse)'),
        document.querySelector('.button--catalog_tel:not(.reverse)')
    ].filter(Boolean);

    const nextButtons = [
        document.querySelector('.favorites--button.reverse'),
        document.querySelector('.button--catalog_tel.reverse')
    ].filter(Boolean);

    prevButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (favoritesPage > 0) {
                favoritesPage--;
                renderFavoritesPage();
            }
        });
    });

    nextButtons.forEach(button => {
        button.addEventListener('click', function() {
            favoritesPage++;
            renderFavoritesPage();
        });
    });
}

document.querySelector('.view_orders--button')?.addEventListener('click', () => {
    document.getElementById('modal_orders').classList.add('is-open');
    loadBookings();
});

setupFavoriteArrows();
updateFavoriteArrows(0);

loadProfile();
loadCart();
loadFavoritesInProfile();

window.addEventListener('resize', function() {
    renderFavoritesPage();
});