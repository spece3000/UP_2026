import express from "express";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import bcrypt from 'bcrypt';
import jwt from "jsonwebtoken";

const JWT_SECRET = "change-me-to-a-long-random-string";
const JWT_EXPIRES = "1d";

const app = express();
app.use(express.json());
app.use(express.static("public", {
    etag: false,
    lastModified: false,
    setHeaders: (res) => {
        res.setHeader("Cache-Control", "no-store");
    },
}));

let db;

async function initDB() {
    db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    await db.run("PRAGMA foreign_keys = ON;");

    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            UserId INTEGER PRIMARY KEY AUTOINCREMENT,
            UserName TEXT NOT NULL UNIQUE,
            UserPhone TEXT NOT NULL,
            UserEmail TEXT NOT NULL UNIQUE,
            PasswordHash TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS products (
            ProductId INTEGER PRIMARY KEY AUTOINCREMENT,
            ProductName TEXT NOT NULL,
            ProductPrice REAL NOT NULL,
            ProductFilt TEXT NOT NULL,
            ProductImage TEXT NOT NULL,
            ProductDescription TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS services (
            ServiceId INTEGER PRIMARY KEY AUTOINCREMENT,
            ServiceName TEXT NOT NULL,
            ServiceDescription TEXT NOT NULL,
            ServiceImage TEXT NOT NULL,
            ServicePrice REAL NOT NULL,
            ServiceDateStart TEXT NOT NULL,
            ServiceDateEnd TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS CartItems (
            CartId INTEGER PRIMARY KEY AUTOINCREMENT,
            UserId INTEGER NOT NULL,
            ProductId INTEGER NOT NULL,
            QuantityCart INTEGER NOT NULL,
            UnitPriceCart REAL NOT NULL,
            UNIQUE(UserId, ProductId),
            FOREIGN KEY(UserId) REFERENCES users(UserId) ON DELETE CASCADE,
            FOREIGN KEY(ProductId) REFERENCES products(ProductId) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS ServiceItems (
            ServiceItemId INTEGER PRIMARY KEY AUTOINCREMENT,
            UserId INTEGER NOT NULL,
            ServiceId INTEGER NOT NULL,
            UNIQUE(UserId, ServiceId),
            FOREIGN KEY(UserId) REFERENCES users(UserId) ON DELETE CASCADE,
            FOREIGN KEY(ServiceId) REFERENCES services(ServiceId) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS FavoritesItems (
            FavoriteId INTEGER PRIMARY KEY AUTOINCREMENT,
            UserId INTEGER NOT NULL,
            ProductId INTEGER NOT NULL,
            UNIQUE(UserId, ProductId),
            FOREIGN KEY(UserId) REFERENCES users(UserId) ON DELETE CASCADE,
            FOREIGN KEY(ProductId) REFERENCES products(ProductId) ON DELETE CASCADE
        );`);
        const productsCount = await db.get("SELECT COUNT(*) as count FROM products");
        if (productsCount.count === 0) {
            await db.run(`
                INSERT INTO products (ProductName, ProductPrice, ProductFilt, ProductImage, ProductDescription) 
                VALUES 
                    ('шоколад не белый от блалаал', 1800, '0', 'img/products/main_image_1.png', 'блалабалбаабалбалаблаблаблаблаблабалбалаблаба'),
                    ('шоколад не белый от блалаал', 1700, '0', 'img/products/main_image_1.png', 'блалабалбаабалбалаблаблаблаблаблабалбалаблаба'),
                    ('шоколад не белый от блалаал', 1900, '1', 'img/products/main_image_1.png', 'блалабалбаабалбалаблаблаблаблаблабалбалаблаба'),
                    ('шоколад не белый от блалаал', 1700, '2', 'img/products/main_image_1.png', 'блалабалбаабалбалаблаблаблаблаблабалбалаблаба'),
                    ('торт шоколадный', 2700, '4', 'img/products/tort.png', 'блалабалбаабалбалаблаблаблаблаблабалбалаблабаблабалаааллалалалаблаалааааблаблааблабалабалаалалаблб')
            `);
        }
        const ServiceCount = await db.get("SELECT COUNT(*) as count FROM services");
        if (ServiceCount.count === 0) {
            await db.run(`
                INSERT INTO services (ServiceName, ServiceDescription, ServiceImage, ServicePrice, ServiceDateStart, ServiceDateEnd) 
                VALUES 
                    ('ЗОЛОТЫЕ БИЛЕТЫ', "В рамках промо-кампании MILKFACTORY выпустила ограниченную серию
                    плиток, в пять обёрток которых вложены золотые билеты. Обладатели
                    билетов получают приглашение на закрытую экскурсию по фабрике с
                    осмотром производственных линий и дегустацией", 'img/services/service1.png', 0, '18.11.26 12:00', '25.12.26 20:00'),
                    ('ЗОЛОТЫЕ БИЛЕТЫ', "В рамках промо-кампании MILKFACTORY выпустила ограниченную серию
                    плиток, в пять обёрток которых вложены золотые билеты. Обладатели
                    билетов получают приглашение на закрытую экскурсию по фабрике с
                    осмотром производственных линий и дегустацией", 'img/services/service1.png', 1, '18.11.26 12:00', '25.12.26 20:00')
            `);
        }
    console.log("База данных SQLite готова!");
}
initDB();

function auth(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Нет токена" });
    }
    const token = header.slice(7);
    try {
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch {
        res.status(401).json({ message: "Токен недействителен" });
    }
}

app.post("/menu", async function(req, res) {
    const { sort, pag, filter } = req.body;
    const page = parseInt(pag) || 1;
    const offset = (page - 1) * 10;
    let orderBy = 'ProductId ASC';
    if (sort === 'up_price') orderBy = 'ProductPrice ASC';
    else if (sort === 'down_price') orderBy = 'ProductPrice DESC';
    const filt = filter || [];

    let whereClause = '';
    let params = [];

    if (filt.length > 0) {
        const placeholders = filt.map(() => '?').join(', ');
        whereClause = `WHERE ProductFilt IN (${placeholders})`;
        params.push(...filt);
    }

    params.push(offset);

    try {
        const result = await db.all(
            `SELECT ProductId, ProductName, ProductPrice, ProductFilt, ProductImage, ProductDescription
             FROM products ${whereClause} ORDER BY ${orderBy} LIMIT 10 OFFSET ?`,
            params
        );
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка базы данных" });
    }
});

app.get("/product/:id", async function (req, res) {
    try {
        const product = await db.get(
            `SELECT ProductId, ProductName, ProductPrice, ProductFilt, ProductImage, ProductDescription
             FROM products WHERE ProductId = ?`,
            [req.params.id]
        );
        if (!product) return res.status(404).json({ message: "Товар не найден" });
        res.json(product);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка базы данных" });
    }
});

app.post("/register", async (req, res) => {
    const { user_name, user_email, user_tel, user_password } = req.body;

    if (!user_name || !user_email || !user_tel || !user_password) {
        return res.status(400).json({ message: "Заполните все поля" });
    }
    if (user_password.length < 6) {
        return res.status(400).json({ message: "Пароль слишком короткий (мин. 6)" });
    }

    try {
        const hash = await bcrypt.hash(user_password, 10);
        const result = await db.run(
            `INSERT INTO users (UserName, UserPhone, UserEmail, PasswordHash)
             VALUES (?, ?, ?, ?)`,
            [user_name, user_tel, user_email, hash]
        );

        const token = jwt.sign(
            { id: result.lastID, name: user_name },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES }
        );

        res.status(201).json({
            token,
            user: { id: result.lastID, name: user_name, email: user_email }
        });
    } catch (err) {
        if (String(err.message).includes("UNIQUE")) {
            return res.status(409).json({ message: "Логин или почта уже заняты" });
        }
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.post("/login", async (req, res) => {
    const { user_data, user_password } = req.body;

    if (!user_data || !user_password) {
        return res.status(400).json({ message: "Заполните все поля" });
    }

    try {
        const user = await db.get(
            `SELECT * FROM users WHERE UserEmail = ? OR UserPhone = ?`,
            [user_data, user_data]
        );
        if (!user) return res.status(401).json({ message: "Неверные данные" });

        const ok = await bcrypt.compare(user_password, user.PasswordHash);
        if (!ok) return res.status(401).json({ message: "Неверные данные" });

        const token = jwt.sign(
            { id: user.UserId, name: user.UserName },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES }
        );

        res.json({
            token,
            user: {
                id: user.UserId,
                name: user.UserName,
                phone: user.UserPhone,
                email: user.UserEmail
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.get("/me", auth, async (req, res) => {
    try {
        const user = await db.get(
            `SELECT UserId, UserName, UserPhone, UserEmail FROM users WHERE UserId = ?`,
            [req.user.id]
        );
        if (!user) return res.status(404).json({ message: "Пользователь не найден" });
        res.json(user);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.put("/me", auth, async (req, res) => {
    const { user_name, user_email, user_tel } = req.body;
    if (!user_name || !user_email || !user_tel) {
        return res.status(400).json({ message: "Заполните все поля" });
    }

    try {
        await db.run(
            `UPDATE users SET UserName = ?, UserEmail = ?, UserPhone = ? WHERE UserId = ?`,
            [user_name, user_email, user_tel, req.user.id]
        );

        const token = jwt.sign(
            { id: req.user.id, name: user_name },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES }
        );

        res.json({ 
            message: "Профиль обновлен", 
            token, 
            user: { id: req.user.id, name: user_name, email: user_email, phone: user_tel } 
        });
    } catch (err) {
        if (String(err.message).includes("UNIQUE")) {
            return res.status(409).json({ message: "Логин или почта уже заняты" });
        }
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.delete("/me", auth, async (req, res) => {
    try {
        await db.run(`DELETE FROM users WHERE UserId = ?`, [req.user.id]);
        res.json({ message: "Профиль удален" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.get("/service", async function (req, res) {
    try {
        const service = await db.all(
            `SELECT ServiceId, ServiceName, ServicePrice, ServiceDateStart, ServiceDateEnd, ServiceImage, ServiceDescription
             FROM services`,
        );
        if (service.length === 0) {
            return res.status(404).json({ message: "сервисы не найдены" });
        }
        res.json(service);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка базы данных" });
    }
});

app.post("/cart", auth, async (req, res) => {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: "Нет ID товара" });

    try {
        const product = await db.get("SELECT ProductPrice FROM products WHERE ProductId = ?", [productId]);
        if (!product) return res.status(404).json({ message: "Товар не найден" });

        await db.run(`
            INSERT INTO CartItems (UserId, ProductId, QuantityCart, UnitPriceCart)
            VALUES (?, ?, 1, ?)
            ON CONFLICT(UserId, ProductId) DO UPDATE SET QuantityCart = QuantityCart + 1
        `, [req.user.id, productId, product.ProductPrice]);

        res.json({ message: "Добавлено в корзину" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.get("/cart", auth, async (req, res) => {
    try {
        const items = await db.all(`
            SELECT c.CartId, c.ProductId, c.QuantityCart, c.UnitPriceCart, p.ProductName, p.ProductImage
            FROM CartItems c
            JOIN products p ON c.ProductId = p.ProductId
            WHERE c.UserId = ?
        `, [req.user.id]);
        res.json(items);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.delete("/cart/clear", auth, async (req, res) => {
    try {
        await db.run("DELETE FROM CartItems WHERE UserId = ?", [req.user.id]);
        res.json({ message: "Корзина очищена" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.delete("/cart/:id", auth, async (req, res) => {
    try {
        await db.run("DELETE FROM CartItems WHERE CartId = ? AND UserId = ?", [req.params.id, req.user.id]);
        res.json({ message: "Удалено" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.get("/favorites", auth, async (req, res) => {
    try {
        const items = await db.all(`
            SELECT p.ProductId, p.ProductName, p.ProductPrice, p.ProductImage
            FROM FavoritesItems f
            JOIN products p ON f.ProductId = p.ProductId
            WHERE f.UserId = ?
        `, [req.user.id]);
        res.json(items);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.post("/favorites", auth, async (req, res) => {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: "Нет ID" });

    try {
        const existing = await db.get("SELECT * FROM FavoritesItems WHERE UserId = ? AND ProductId = ?", [req.user.id, productId]);
        
        if (existing) {
            await db.run("DELETE FROM FavoritesItems WHERE UserId = ? AND ProductId = ?", [req.user.id, productId]);
            res.json({ status: "removed" });
        } else {
            await db.run("INSERT INTO FavoritesItems (UserId, ProductId) VALUES (?, ?)", [req.user.id, productId]);
            res.json({ status: "added" });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.get("/services/bookings", auth, async (req, res) => {
    try {
        const items = await db.all(`
            SELECT s.ServiceId, s.ServiceName, s.ServiceDateStart, s.ServiceDateEnd, s.ServiceImage
            FROM ServiceItems si
            JOIN services s ON si.ServiceId = s.ServiceId
            WHERE si.UserId = ?
        `, [req.user.id]);
        res.json(items);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.post("/services/book", auth, async (req, res) => {
    const { serviceId } = req.body;
    if (!serviceId) return res.status(400).json({ message: "Нет ID" });

    try {
        const existing = await db.get("SELECT * FROM ServiceItems WHERE UserId = ? AND ServiceId = ?", [req.user.id, serviceId]);
        
        if (existing) {
            await db.run("DELETE FROM ServiceItems WHERE UserId = ? AND ServiceId = ?", [req.user.id, serviceId]);
            res.json({ status: "removed" });
        } else {
            await db.run("INSERT INTO ServiceItems (UserId, ServiceId) VALUES (?, ?)", [req.user.id, serviceId]);
            res.json({ status: "added" });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

app.listen(3000, () => {
    console.log('Сервер запущен на http://localhost:3000');
});