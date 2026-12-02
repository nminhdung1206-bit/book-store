import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

const db = mysql.createPool({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: process.env.DB_PASSWORD,
    database: 'bookstore_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    ssl: undefined,
    enableKeepAlive: true
})

export default db