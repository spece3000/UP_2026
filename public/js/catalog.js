const sort = document.querySelector('.select--catalog');
const shop_div = document.querySelector('.catalog');
const filterForm = document.querySelector('.filtr_catalog--sec');
const pagination = document.querySelectorAll('.pug_button');

const options = { sort: "normal", pag: 1, filter: [] };

let userFavorites = [];

const savedFilter = localStorage.getItem('selectedFilter');

if (savedFilter !== null) {
    options.filter = [savedFilter];

    const checkbox = filterForm.querySelector(`.inp_catalog[name="${savedFilter}"]`);
    if (checkbox) {
        checkbox.checked = true;
    }

    localStorage.removeItem('selectedFilter');
}

sort.addEventListener("change", () => {
    options.sort = sort.value;
    options.pag = 1;
    menu_change();
});

filterForm.addEventListener('change', () => {
    const selectedCategories = Array.from(
        filterForm.querySelectorAll('.inp_catalog:checked')
    ).map(input => input.name);

    options.filter = selectedCategories;
    options.pag = 1;
    menu_change();
});

pagination.forEach((btn, i) => {
    btn.addEventListener('click', () => {
        options.pag = i + 1;
        menu_change();
    });
});

async function menu_change() {
    updatePaginationUI();

    try {
        const response = await fetch('/menu', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json;charset=utf-8'
            },
            body: JSON.stringify(options)
        });

        if (!response.ok) throw new Error('Ошибка сервера');

        const result = await response.json();

        shop_div.innerHTML = '';

        if (result.length === 0) {
            shop_div.innerHTML = '<p style="color: black; font-size: 24px;">Товаров не найдено</p>';
            return;
        }

        result.forEach(p => sort_new(p));
    } catch (err) {
        console.error("Ошибка при загрузке меню:", err);
        shop_div.innerHTML = '<p style="color: red; font-size: 24px;">Ошибка загрузки данных</p>';
    }
}

function sort_new(p) {
    shop_div.innerHTML += `
        <div class="product_cart" onclick="openProduct(${p.ProductId})">
            <img
                src="${p.ProductImage}"
                alt="${p.ProductName}"
                class="img_product--catalog"
            />

            <h4 class="product_title--catalog">${p.ProductName}</h4>
            <p class="product_price--catalog">${p.ProductPrice}р.</p>

            <div class="buttons_product--catalog">
                <button
                    class="button--catalog"
                    onclick="event.stopPropagation(); addToCart(${p.ProductId})"
                >
                    <img
                        class="img_cart--catalog"
                        src="img/icons/cart.svg"
                        alt=""
                    />
                </button>

                <button
                    class="button--catalog"
                    data-favorite-id="${p.ProductId}"
                    onclick="event.stopPropagation(); addToFavorites(${p.ProductId})"
                >
                    <img
                        class="img_favorit--catalog"
                        src="img/icons/${userFavorites.includes(Number(p.ProductId)) ? 'favourite_true' : 'favourite_false'}.svg"
                        alt=""
                    />
                </button>
            </div>
        </div>
    `;
}

function openProduct(id) {
    window.location.href = `product.html?id=${id}`;
}

function updatePaginationUI() {
    pagination.forEach((btn, i) => {
        btn.classList.toggle('active', i + 1 === options.pag);
    });
}

async function loadUserFavorites() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch('/favorites', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) return;

        const favs = await res.json();
        userFavorites = favs.map(f => Number(f.ProductId));
    } catch (err) {
        console.error(err);
    }
}

function updateFavoriteIcons(productId) {
    document.querySelectorAll(`[data-favorite-id="${productId}"] img`).forEach(img => {
        img.src = userFavorites.includes(Number(productId))
            ? 'img/icons/favourite_true.svg'
            : 'img/icons/favourite_false.svg';
    });
}

window.addToFavorites = async function(productId) {
    const token = localStorage.getItem('token');

    if (!token) {
        alert("Войдите, чтобы добавить в избранное");
        return;
    }

    productId = Number(productId);

    try {
        const res = await fetch('/favorites', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ productId })
        });

        const data = await res.json();
        if (!res.ok) return;

        if (data.status === 'added') {
            if (!userFavorites.includes(productId)) {
                userFavorites.push(productId);
            }
        } else {
            userFavorites = userFavorites.filter(id => id !== productId);
        }

        updateFavoriteIcons(productId);
    } catch (err) {
        console.error(err);
    }
};

loadUserFavorites().then(function () {
    menu_change();
});