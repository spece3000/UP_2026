const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

let userFavorites = [];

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

function updateFavoriteButton(id) {
    const img = document.querySelector(".button_favourites--product img");
    if (!img) return;

    img.src = userFavorites.includes(Number(id))
        ? "img/icons/favourite_true.svg"
        : "img/icons/favourite_false.svg";
}

async function loadProduct() {
    if (!productId) {
        console.warn("Не передан id товара в URL");
        return;
    }

    try {
        const response = await fetch(`/product/${productId}`);
        if (!response.ok) throw new Error("Товар не найден");

        const p = await response.json();

        document.querySelector(".title_product").textContent = p.ProductName;
        document.querySelector(".product_price").textContent = `${p.ProductPrice}руб.`;
        document.querySelector(".product_text").textContent = p.ProductDescription;

        const imagePath = p.ProductImage;

        document.querySelector(".main_image--product").src = imagePath;
        document.querySelector(".main_image--product").alt = p.ProductName;

        document.querySelectorAll(".secondary_image--product").forEach((el) => {
            el.src = imagePath;
            el.alt = p.ProductName;
        });

        document.querySelector(".button_buy--product")
            .addEventListener("click", () => addToCart(p.ProductId));

        document.querySelector(".button_favourites--product")
            .addEventListener("click", () => addToFavorites(p.ProductId));

        updateFavoriteButton(p.ProductId);
    } catch (err) {
        console.error("Ошибка загрузки товара:", err);
    }
}

window.addToFavorites = async function(id) {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Войдите, чтобы добавить в избранное");
        return;
    }

    id = Number(id);

    try {
        const res = await fetch("/favorites", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ productId: id })
        });

        const data = await res.json();
        if (!res.ok) return;

        if (data.status === "added") {
            if (!userFavorites.includes(id)) {
                userFavorites.push(id);
            }
        } else {
            userFavorites = userFavorites.filter(favId => favId !== id);
        }

        updateFavoriteButton(id);
    } catch (err) {
        console.error(err);
    }
};

loadUserFavorites().then(function () {
    loadProduct();
});