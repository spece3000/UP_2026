const sort = document.querySelector('.select--catalog');
const shop_div = document.querySelector('.catalog');
const filterForm = document.querySelector('.filtr_catalog--sec');
const pagination = document.querySelectorAll('.pug_button');

const options = { sort: "normal", pag: 1, filter: [] };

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
    btn.addEventListener('click', (e) => {
        options.pag = i + 1;
        menu_change();
    });
});

async function menu_change() {
    updatePaginationUI()
    try {
        let response = await fetch(`/menu`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json;charset=utf-8' },
            body: JSON.stringify(options)
        });
        if (!response.ok) throw new Error('Ошибка сервера');
        let result = await response.json();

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
    shop_div.innerHTML += `<div class="product_cart" price="${p.ProductPrice}" onclick="openProduct(${p.ProductId})">
                                <img
                                src="${p.ProductImage}"
                                alt="${p.ProductName}"
                                class="img_product--catalog"
                                />
                                <h4 class="product_title--catalog">${p.ProductName}</h4>
                                <p class="product_price--catalog">${p.ProductPrice}р.</p>
                                <div class="buttons_product--catalog">
                                <button class="button--catalog" onclick="event.stopPropagation(); addToCart(${p.ProductId})">
                                    <img
                                    class="img_cart--catalog"
                                    src="img/icons/cart.svg"
                                    alt=""
                                    />
                                </button>
                                <button class="button--catalog" onclick="event.stopPropagation(); addToFavorites(${p.ProductId})">
                                    <img
                                    class="img_favorit--catalog"
                                    src="img/icons/favourite_false.svg"
                                    alt=""
                                    />
                                </button>
                                </div>
                            </div>`;
}

function openProduct(id) {
    window.location.href = `product.html?id=${id}`;
}

function updatePaginationUI() {
    pagination.forEach((btn, i) => {
        btn.classList.toggle('active', i + 1 === options.pag);
    });
}

menu_change();