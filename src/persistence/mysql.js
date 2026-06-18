const waitPort = require('wait-port');
const fs = require('fs');
const mysql = require('mysql2');

const {
    DB_HOST: DB_HOST,
    DB_HOST_FILE: DB_HOST_FILE,
    DB_PORT: DB_PORT,
    DB_PORT_FILE: DB_PORT_FILE,
    DB_NAME: DB_NAME,
    DB_NAME_FILE: DB_NAME_FILE,
    DB_USER: DB_USER,
    DB_USER_FILE: DB_USER_FILE,
    DB_PASSWORD: DB_PASSWORD,
    DB_PASSWORD_FILE: DB_PASSWORD_FILE,
    DATABASE_URL,
    MYSQL_HOST: MYSQL_HOST,
    MYSQL_HOST_FILE: MYSQL_HOST_FILE,
    MYSQL_USER: MYSQL_USER,
    MYSQL_USER_FILE: MYSQL_USER_FILE,
    MYSQL_PASSWORD: MYSQL_PASSWORD,
    MYSQL_PASSWORD_FILE: MYSQL_PASSWORD_FILE,
    MYSQL_DB: MYSQL_DB,
    MYSQL_DB_FILE: MYSQL_DB_FILE,
} = process.env;

let pool;

function readFileEntry(path) {
    return path ? fs.readFileSync(path, 'utf8').trim() : undefined;
}

function readSetting(value, filePath) {
    if (filePath) return readFileEntry(filePath);
    return value;
}

function parseDatabaseUrl(urlString) {
    if (!urlString) return {};

    try {
        const url = new URL(urlString);
        const [user, password] = url.username || url.password ? [url.username, url.password] : [undefined, undefined];
        return {
            host: url.hostname,
            port: url.port || undefined,
            user,
            password,
            database: url.pathname ? url.pathname.replace(/^\//, '') : undefined,
        };
    } catch {
        return {};
    }
}

async function init() {
    const databaseUrl = parseDatabaseUrl(DATABASE_URL);
    const host = readSetting(DB_HOST, DB_HOST_FILE) || readSetting(MYSQL_HOST, MYSQL_HOST_FILE) || databaseUrl.host;
    const user = readSetting(DB_USER, DB_USER_FILE) || readSetting(MYSQL_USER, MYSQL_USER_FILE) || databaseUrl.user;
    const password = readSetting(DB_PASSWORD, DB_PASSWORD_FILE) || readSetting(MYSQL_PASSWORD, MYSQL_PASSWORD_FILE) || databaseUrl.password;
    const database = readSetting(DB_NAME, DB_NAME_FILE) || readSetting(MYSQL_DB, MYSQL_DB_FILE) || databaseUrl.database;
    const portValue = readSetting(DB_PORT, DB_PORT_FILE) || databaseUrl.port || '3306';
    const port = Number(portValue);

    if (!host || !user || !database) {
        throw new Error('MySQL configuration is incomplete. Set DB_HOST/DB_USER/DB_NAME and optionally DB_PASSWORD or use DATABASE_URL.');
    }

    await waitPort({
        host,
        port,
        timeout: 10000,
        waitForDns: true,
    });

    pool = mysql.createPool({
        connectionLimit: 5,
        host,
        user,
        password,
        database,
        port,
        charset: 'utf8mb4',
    });

    return new Promise((acc, rej) => {
        pool.query(
            'CREATE TABLE IF NOT EXISTS todo_items (id varchar(36), name varchar(255), completed boolean) DEFAULT CHARSET utf8mb4',
            err => {
                if (err) return rej(err);

                console.log(`Connected to mysql db at host ${host}:${port}`);
                acc();
            },
        );
    });
}

async function teardown() {
    return new Promise((acc, rej) => {
        pool.end(err => {
            if (err) rej(err);
            else acc();
        });
    });
}

async function getItems() {
    return new Promise((acc, rej) => {
        pool.query('SELECT * FROM todo_items', (err, rows) => {
            if (err) return rej(err);
            acc(
                rows.map(item =>
                    Object.assign({}, item, {
                        completed: item.completed === 1,
                    }),
                ),
            );
        });
    });
}

async function getItem(id) {
    return new Promise((acc, rej) => {
        pool.query('SELECT * FROM todo_items WHERE id=?', [id], (err, rows) => {
            if (err) return rej(err);
            acc(
                rows.map(item =>
                    Object.assign({}, item, {
                        completed: item.completed === 1,
                    }),
                )[0],
            );
        });
    });
}

async function storeItem(item) {
    return new Promise((acc, rej) => {
        pool.query(
            'INSERT INTO todo_items (id, name, completed) VALUES (?, ?, ?)',
            [item.id, item.name, item.completed ? 1 : 0],
            err => {
                if (err) return rej(err);
                acc();
            },
        );
    });
}

async function updateItem(id, item) {
    return new Promise((acc, rej) => {
        pool.query(
            'UPDATE todo_items SET name=?, completed=? WHERE id=?',
            [item.name, item.completed ? 1 : 0, id],
            err => {
                if (err) return rej(err);
                acc();
            },
        );
    });
}

async function removeItem(id) {
    return new Promise((acc, rej) => {
        pool.query('DELETE FROM todo_items WHERE id = ?', [id], err => {
            if (err) return rej(err);
            acc();
        });
    });
}

module.exports = {
    init,
    teardown,
    getItems,
    getItem,
    storeItem,
    updateItem,
    removeItem,
};
