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

async function loadCart() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch('/cart', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!res.ok) return;
        
        const items = await res.json();
        const basketDiv = document.querySelector('.basket');
        const priceText = document.querySelector('.price_basket');
        
        basketDiv.innerHTML = '';
        let total = 0;

        if (items.length === 0) {
            basketDiv.innerHTML = '<p style="text-align:center; width:100%; grid-column: 1/-1; font-family: Oswald; font-size: 30px">Корзина пуста</p>';
        } else {
            items.forEach(item => {
                total += item.UnitPriceCart * item.QuantityCart;

                basketDiv.innerHTML += `
                    <div class="basket_item">
                        <img src="${item.ProductImage}" alt="${item.ProductName}" class="basket_img">
                        <p class="basket_price">
                            ${item.UnitPriceCart}руб. 
                            ${item.QuantityCart > 1 ? `<span class="basket_qty">x${item.QuantityCart}</span>` : ''}
                        </p>
                        <button class="basket_remove" onclick="removeFromCart(${item.CartId})" title="Удалить">×</button>
                    </div>
                `;
            });
        }

        priceText.textContent = `${total}руб.`;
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
            headers: { 'Authorization': `Bearer ${token}` }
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
            headers: { 'Authorization': `Bearer ${token}` }
        });
        loadCart();
    } catch (err) {
        console.error(err);
    }
});

document.querySelector('.exit_user--button')?.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
});

loadProfile();
loadCart();