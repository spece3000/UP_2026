import express from "express";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import bcrypt from 'bcrypt';

const app = express();
app.use(express.json());
app.use(express.static("public", {
    maxAge: "1h",
    etag: true,
    lastModified: true,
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
                    ('шоколад не белый от блалаал', 1900, '1', 'img/products/main_image_1.png', 'блалабалбаабалбалаблаблаблаблаблабалбалаблаба')
            `);
        }
    console.log("База данных SQLite готова!");
}
initDB();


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

app.listen(3000, () => {
    console.log('Сервер запущен на http://localhost:3000');
});