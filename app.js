
const tg = window.Telegram?.WebApp;

if (tg) {
    tg.ready();
    tg.expand();
}

const ADMIN_PIN = "2580";

let products = JSON.parse(localStorage.getItem("primer_products")) || [
    { id: 1, name: "Premium Access", price: 299, image: "" },
    { id: 2, name: "Digital Pack", price: 199, image: "" },
    { id: 3, name: "Game Bundle", price: 499, image: "" },
    { id: 4, name: "Special Pack", price: 349, image: "" }
];

let cart = JSON.parse(localStorage.getItem("primer_cart")) || [];
let isAdmin = false;

let aboutData = JSON.parse(localStorage.getItem("primer_about")) || {
    title: "О НАС",
    description: "Добро пожаловать в PRIMER_SHOP! Здесь ты найдёшь цифровые товары по доступным ценам. Мы стремимся сделать покупки простыми, удобными и быстрыми."
};

function saveData() {
    localStorage.setItem("primer_products", JSON.stringify(products));
    localStorage.setItem("primer_cart", JSON.stringify(cart));
}

function saveAboutData() {
    localStorage.setItem("primer_about", JSON.stringify(aboutData));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Оформление блока «О нас»
function addAboutStyles() {
    if (document.getElementById("about-custom-styles")) return;

    const style = document.createElement("style");
    style.id = "about-custom-styles";

    style.textContent = `
        .about-section {
            margin: 25px 0;
            padding: 25px;
            background: #111;
            border: 1px solid #333;
            border-radius: 18px;
        }

        .about-section h2 {
            color: #fff;
            font-size: 23px;
            margin: 0 0 15px;
            letter-spacing: 2px;
        }

        .about-section p {
            color: #bbb;
            font-size: 14px;
            line-height: 1.7;
            white-space: pre-wrap;
            margin: 0;
        }

        .about-editor {
            margin: 20px 0;
            padding: 20px;
            background: #111;
            border: 1px solid #444;
            border-radius: 15px;
        }

        .about-editor input,
        .about-editor textarea {
            width: 100%;
            box-sizing: border-box;
            padding: 13px;
            margin: 10px 0;
            color: white;
            background: #080808;
            border: 1px solid #444;
            border-radius: 9px;
            font: inherit;
        }

        .about-editor textarea {
            min-height: 120px;
            resize: vertical;
        }

        .about-editor button {
            width: 100%;
            padding: 14px;
            background: white;
            color: black;
            border: none;
            border-radius: 9px;
            font-weight: bold;
            cursor: pointer;
        }
    `;

    document.head.appendChild(style);
}

// Создание раздела «О нас» на главной
function createAboutSection() {
    const homePage = document.getElementById("home-page");
    if (!homePage) return;

    if (!document.getElementById("about-section")) {
        const section = document.createElement("section");
        section.id = "about-section";
        section.className = "about-section";

        homePage.appendChild(section);
    }

    addAboutStyles();
    renderAbout();
}

function renderAbout() {
    const section = document.getElementById("about-section");
    if (!section) return;

    section.innerHTML = `
        <h2>${escapeHTML(aboutData.title)}</h2>
        <p>${escapeHTML(aboutData.description)}</p>
    `;
}

// Сохранение изменений «О нас»
function saveAbout() {
    if (!isAdmin) {
        alert("Нет доступа!");
        return;
    }

    const title = document.getElementById("about-title").value.trim();
    const description = document.getElementById("about-description").value.trim();

    if (!title || !description) {
        alert("Заполни заголовок и описание.");
        return;
    }

    aboutData = { title, description };
    saveAboutData();
    renderAbout();
    renderAdmin();

    alert("Раздел «О нас» успешно обновлён!");
}

function navigate(page) {
    document.querySelectorAll(".page").forEach(element => {
        element.classList.remove("active");
    });

    document.getElementById(page + "-page").classList.add("active");

    document.querySelectorAll(".nav-button").forEach(button => {
        button.classList.remove("active");
    });

    document.getElementById("nav-" + page).classList.add("active");

    if (page === "cart") renderCart();
    if (page === "catalog") renderProducts();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderProducts() {
    const container = document.getElementById("products");
    const empty = document.getElementById("empty-catalog");

    empty.style.display = products.length ? "none" : "block";

    container.innerHTML = products.map(p => `
        <div class="product">
            <div class="product-image">
                ${p.image
                    ? `<img src="${p.image}" alt="${escapeHTML(p.name)}">`
                    : `<div class="no-image">НЕТ ФОТО</div>`
                }
            </div>

            <h3>${escapeHTML(p.name)}</h3>
            <div class="product-price">${p.price} ₽</div>

            <button onclick="addToCart(${p.id})">
                ДОБАВИТЬ В КОРЗИНУ
            </button>
        </div>
    `).join("");
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveData();
    renderCart();

    if (tg) tg.HapticFeedback.impactOccurred("light");

    alert("Товар добавлен в корзину!");
}

function renderCart() {
    const container = document.getElementById("cart-items");

    const count = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    document.getElementById("cart-count").textContent = count;
    document.getElementById("nav-cart-count").textContent =
        count > 99 ? "99+" : count;

    document.getElementById("nav-cart-count").style.display =
        count ? "grid" : "none";

    if (!cart.length) {
        container.innerHTML = `
            <div class="empty-state" style="display:block">
                Твоя корзина пока пуста.<br><br>
                Перейди в каталог и добавь товары.
            </div>
        `;
    } else {
        container.innerHTML = cart.map(item => `
            <div class="cart-item">
                ${item.image
                    ? `<img class="cart-item-image" src="${item.image}" alt="">`
                    : `<div class="cart-item-image"></div>`
                }

                <div class="cart-item-info">
                    <h3>${escapeHTML(item.name)}</h3>
                    <p>${item.price} ₽ за штуку</p>

                    <div class="quantity-controls">
                        <button onclick="changeQuantity(${item.id}, -1)">−</button>
                        <span>${item.quantity}</span>
                        <button onclick="changeQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>

                <button class="remove-button"
                    onclick="removeFromCart(${item.id})">✕</button>
            </div>
        `).join("");
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    document.getElementById("cart-total").textContent = total + " ₽";
}

function changeQuantity(id, amount) {
    const item = cart.find(p => p.id === id);
    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(p => p.id !== id);
    }

    saveData();
    renderCart();
}

function removeFromCart(id) {
    cart = cart.filter(p => p.id !== id);
    saveData();
    renderCart();
}

function checkout() {
    if (!cart.length) {
        alert("Корзина пустая!");
        return;
    }

    alert("Корзина подготовлена. Подключение оформления заказов сделаем следующим этапом.");
}

function showCatalog() {
    navigate("catalog");
}

function showHome() {
    navigate("home");
}

function showCart() {
    navigate("cart");
}

function showProfile() {
    navigate("profile");

    const user = tg?.initDataUnsafe?.user;

    document.getElementById("profile-name").textContent =
        user ? "Пользователь: " + (user.first_name || "Telegram") : "Покупатель";
}

function adminLogin() {
    if (isAdmin) {
        renderAdmin();
        return;
    }

    const pin = prompt("Введите PIN администратора:");

    if (pin === null) return;

    if (pin === ADMIN_PIN) {
        isAdmin = true;
        renderAdmin();
        alert("Добро пожаловать!");
    } else {
        alert("Неверный PIN!");
    }
}

function renderAdmin() {
    if (!isAdmin) return;

    document.getElementById("admin-panel").innerHTML = `
        <div class="admin-form">
            <h3>ДОБАВИТЬ ТОВАР</h3>

            <input id="new-name" placeholder="Название товара">
            <input id="new-price" type="number" placeholder="Цена в рублях">

            <label style="display:block;margin-top:15px;color:#aaa">
                Фотография товара
            </label>

            <input id="new-image" type="file" accept="image/*">

            <button class="main-button full-button" onclick="addProduct()">
                ДОБАВИТЬ ТОВАР
            </button>
        </div>

        <h3 style="margin-top:25px">УПРАВЛЕНИЕ ТОВАРАМИ</h3>

        <div id="admin-products"></div>

        <div class="about-editor">
            <h3>РЕДАКТИРОВАНИЕ «О НАС»</h3>

            <input
                id="about-title"
                maxlength="60"
                value="${escapeHTML(aboutData.title)}"
                placeholder="Заголовок"
            >

            <textarea
                id="about-description"
                maxlength="2000"
                placeholder="Описание магазина"
            >${escapeHTML(aboutData.description)}</textarea>

            <button onclick="saveAbout()">
                СОХРАНИТЬ ИЗМЕНЕНИЯ
            </button>
        </div>

        <button class="admin-entry" onclick="adminLogout()">
            ВЫЙТИ ИЗ АДМИН-ПАНЕЛИ
        </button>
    `;

    renderAdminProducts();
}

function readImage(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith("image/")) {
            reject(new Error("Выбери фотографию."));
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            reject(new Error("Размер фотографии не должен превышать 2 МБ."));
            return;
        }

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Ошибка чтения фотографии."));

        reader.readAsDataURL(file);
    });
}

async function addProduct() {
    const name = document.getElementById("new-name").value.trim();
    const price = Number(document.getElementById("new-price").value);
    const file = document.getElementById("new-image").files[0];

    if (!name || !Number.isSafeInteger(price) || price <= 0) {
        alert("Проверь название и цену.");
        return;
    }

    if (!file) {
        alert("Добавь фотографию товара.");
        return;
    }

    try {
        const image = await readImage(file);

        products.push({
            id: Date.now(),
            name,
            price,
            image
        });

        saveData();
        renderProducts();
        renderAdmin();

        alert("Товар добавлен в каталог!");
    } catch (error) {
        alert(error.message);
    }
}

function renderAdminProducts() {
    document.getElementById("admin-products").innerHTML =
        products.map(p => `
            <div class="admin-product">
                ${p.image
                    ? `<img class="admin-preview" src="${p.image}" alt="">`
                    : `<p>Нет фотографии</p>`
                }

                <strong>${escapeHTML(p.name)}</strong>
                <p>${p.price} ₽</p>

                <div class="admin-actions">
                    <button onclick="editProduct(${p.id})">ИЗМЕНИТЬ</button>
                    <button onclick="deleteProduct(${p.id})">УДАЛИТЬ</button>
                </div>
            </div>
        `).join("");
}

async function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const name = prompt("Новое название:", product.name);
    if (name === null) return;

    const price = prompt("Новая цена:", product.price);
    if (price === null) return;

    const newPrice = Number(price);

    if (!name.trim() || !Number.isSafeInteger(newPrice) || newPrice <= 0) {
        alert("Некорректные данные.");
        return;
    }

    const changePhoto = confirm("Изменить фотографию товара?");

    let image = product.image;

    if (changePhoto) {
        const picker = document.createElement("input");
        picker.type = "file";
        picker.accept = "image/*";

        picker.onchange = async () => {
            if (!picker.files[0]) return;

            try {
                image = await readImage(picker.files[0]);
                updateProduct(product, name, newPrice, image);
            } catch (error) {
                alert(error.message);
            }
        };

        picker.click();
        return;
    }

    updateProduct(product, name, newPrice, image);
}

function updateProduct(product, name, price, image) {
    Object.assign(product, {
        name: name.trim(),
        price,
        image
    });

    saveData();
    renderProducts();
    renderCart();
    renderAdmin();

    alert("Товар изменён!");
}

function deleteProduct(id) {
    if (!confirm("Удалить товар?")) return;

    products = products.filter(p => p.id !== id);
    cart = cart.filter(p => p.id !== id);

    saveData();
    renderProducts();
    renderCart();
    renderAdmin();
}

function adminLogout() {
    isAdmin = false;
    document.getElementById("admin-panel").innerHTML = "";
    alert("Вы вышли из админ-панели.");
}

// Запуск магазина
createAboutSection();
renderProducts();
renderCart();
