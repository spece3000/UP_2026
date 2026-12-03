const modal_r = document.getElementById("modal_register");
const modal_v = document.getElementById("modal_vhod");
const openBtn = document.getElementById("prof");
const butt_vhod = document.getElementById("perekl_vhod");
const butt_register = document.getElementById("perekl_register");
const closeBtns = document.querySelectorAll(".modal__close");

const regForm = modal_r?.querySelector(".modal_form");
const logForm = modal_v?.querySelector(".modal_form");
const regError = modal_r?.querySelector(".modal_error");
const logError = modal_v?.querySelector(".modal_error");

function setError(el, text) {
    if (!el) return;
    el.textContent = text;
    el.style.display = "block";
}
function clearError(el) {
    if (!el) return;
    el.textContent = "";
    el.style.display = "none";
}

function getToken() {
    return localStorage.getItem("token");
}
function setToken(token) {
    localStorage.setItem("token", token);
}
function clearToken() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
}
function getUser() {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
}
async function fetchAuth(url, opts = {}) {
    const token = getToken();
    const headers = {
        "Content-Type": "application/json",
        ...(opts.headers || {}),
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url, { ...opts, headers });
    if (res.status === 401) {
        clearToken();
    }
    return res;
}

function closeAllModals() {
    modal_r?.classList.remove("is-open");
    modal_v?.classList.remove("is-open");
    clearError(regError);
    clearError(logError);
}

openBtn?.addEventListener("click", (e) => {
    if (getToken()) {
        return;
    }
    e.preventDefault();
    modal_r.classList.add("is-open");
});

closeBtns.forEach((btn) => btn.addEventListener("click", closeAllModals));

butt_vhod?.addEventListener("click", (e) => {
    e.preventDefault();
    clearError(regError);
    modal_r.classList.remove("is-open");
    modal_v.classList.add("is-open");
});

butt_register?.addEventListener("click", (e) => {
    e.preventDefault();
    clearError(logError);
    modal_v.classList.remove("is-open");
    modal_r.classList.add("is-open");
});

modal_r?.addEventListener("click", (e) => {
    if (e.target === modal_r) closeAllModals();
});
modal_v?.addEventListener("click", (e) => {
    if (e.target === modal_v) closeAllModals();
});

regForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError(regError);

    const payload = {
        user_name: regForm.user_name.value.trim(),
        user_email: regForm.user_email.value.trim(),
        user_tel: regForm.user_tel.value.trim(),
        user_password: regForm.user_password.value,
    };

    try {
        const res = await fetch("/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (!res.ok) {
            setError(regError, data.message || "Не удалось зарегистрироваться");
            return;
        }

        setToken(data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        regForm.reset();
        closeAllModals();
        window.location.href = "profile.html";
    } catch (err) {
        console.error(err);
        setError(regError, "Ошибка сети. Попробуйте позже.");
    }
});

logForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError(logError);

    const payload = {
        user_data: logForm.user_data.value.trim(),
        user_password: logForm.user_password.value,
    };

    try {
        const res = await fetch("/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (!res.ok) {
            setError(logError, data.message || "Неверные данные");
            return;
        }

        setToken(data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        logForm.reset();
        closeAllModals();
        window.location.href = "profile.html";
    } catch (err) {
        console.error(err);
        setError(logError, "Ошибка сети. Попробуйте позже.");
    }
});

(async function bootstrap() {
    if (!getToken()) return;
    try {
        const res = await fetchAuth("/me");
        if (res.ok) {
            const u = await res.json();
            localStorage.setItem("user", JSON.stringify({
                id: u.UserId, name: u.UserName, phone: u.UserPhone, email: u.UserEmail
            }));
        }
    } catch {}
})();

async function addToCart(productId) {
    const token = getToken();
    if (!token) {
        if (confirm("Для добавления в корзину нужно войти. Войти сейчас?")) {
            const profBtn = document.getElementById("prof");
            if (profBtn) profBtn.click();
            else window.location.href = 'index.html';
        }
        return;
    }

    try {
        const res = await fetch('/cart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ productId })
        });
        
        if (res.ok) {
            alert("Товар добавлен в корзину!");
        } else if (res.status === 401) {
            clearToken();
            alert("Сессия истекла, войдите заново.");
        } else {
            const data = await res.json();
            alert(data.message || "Ошибка добавления");
        }
    } catch (err) {
        console.error(err);
        alert("Ошибка сети. Попробуйте позже.");
    }
}