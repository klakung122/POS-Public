const mysql = require('mysql2/promise');

const waitForMySQL = async () => {
    const config = {
        host: process.env.DB_HOST || 'mysql',
        user: process.env.DB_USER || 'user',
        password: process.env.DB_PASSWORD || 'userpass',
        database: process.env.DB_NAME || 'mydb',
    };

    const maxRetries = 20;
    let attempt = 0;

    while (attempt < maxRetries) {
        try {
            const conn = await mysql.createConnection(config);
            await conn.end();
            console.log('✅ MySQL is ready!');
            process.exit(0);
        } catch (err) {
            console.log(`⏳ Waiting for MySQL... attempt ${attempt + 1}`);
            await new Promise((res) => setTimeout(res, 2000));
            attempt++;
        }
    }

    console.error('❌ MySQL not ready in time');
    process.exit(1);
};

waitForMySQL();