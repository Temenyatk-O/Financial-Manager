const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const LOCK_NAME = 'financial_manager_migrations';
const DEFAULT_MIGRATIONS_DIR = path.resolve(__dirname, '../../migrations');

function splitSqlStatements(sql) {
  const statements = [];
  let current = '';
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inBacktick = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false;
        current += ch;
      }
      continue;
    }

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }

    if (!inSingleQuote && !inDoubleQuote && !inBacktick) {
      if (ch === '-' && next === '-') {
        const afterDash = sql[i + 2];
        if (afterDash === undefined || /\s/.test(afterDash)) {
          inLineComment = true;
          i += 1;
          continue;
        }
      }
      if (ch === '#') {
        inLineComment = true;
        continue;
      }
      if (ch === '/' && next === '*') {
        inBlockComment = true;
        i += 1;
        continue;
      }
    }

    if (ch === '\\' && (inSingleQuote || inDoubleQuote)) {
      current += ch;
      if (next !== undefined) {
        current += next;
        i += 1;
      }
      continue;
    }

    if (ch === "'" && !inDoubleQuote && !inBacktick) {
      if (inSingleQuote && next === "'") {
        current += "''";
        i += 1;
        continue;
      }
      inSingleQuote = !inSingleQuote;
      current += ch;
      continue;
    }

    if (ch === '"' && !inSingleQuote && !inBacktick) {
      if (inDoubleQuote && next === '"') {
        current += '""';
        i += 1;
        continue;
      }
      inDoubleQuote = !inDoubleQuote;
      current += ch;
      continue;
    }

    if (ch === '`' && !inSingleQuote && !inDoubleQuote) {
      inBacktick = !inBacktick;
      current += ch;
      continue;
    }

    if (ch === ';' && !inSingleQuote && !inDoubleQuote && !inBacktick) {
      const trimmed = current.trim();
      if (trimmed) {
        statements.push(trimmed);
      }
      current = '';
      continue;
    }

    current += ch;
  }

  const trailing = current.trim();
  if (trailing) {
    statements.push(trailing);
  }

  return statements;
}

function computeChecksum(content) {
  const normalized = content.replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(normalized, 'utf8').digest('hex');
}

async function runMigrations(options = {}) {
  const host = options.host || process.env.DB_HOST || 'localhost';
  const port = Number(options.port || process.env.DB_PORT || 3306);
  const user = options.user || process.env.DB_USER || 'root';
  const password = options.password !== undefined ? options.password : (process.env.DB_PASSWORD || '');
  const database = options.database || process.env.DB_NAME || 'financial_manager';
  const migrationsDir = options.migrationsDir || DEFAULT_MIGRATIONS_DIR;

  if (!/^[a-zA-Z0-9_]+$/.test(database)) {
    throw new Error(`Invalid DB_NAME "${database}". Must match /^[a-zA-Z0-9_]+$/`);
  }

  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: false,
  });

  let lockAcquired = false;
  const applied = [];
  const skipped = [];

  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await conn.query(`USE \`${database}\``);

    const [lockRows] = await conn.query('SELECT GET_LOCK(?, 30) AS acquired', [LOCK_NAME]);
    if (Number(lockRows[0]?.acquired) !== 1) {
      throw new Error('Could not acquire migration advisory lock within 30 seconds');
    }
    lockAcquired = true;

    await conn.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        version VARCHAR(255) NOT NULL,
        checksum CHAR(64) NOT NULL,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_schema_migrations_version (version)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const [existingRows] = await conn.query('SELECT version, checksum FROM schema_migrations');
    const existingMap = new Map(existingRows.map((row) => [row.version, row.checksum]));

    // Normalize legacy db.sql index name on categories if present so 005_user_categories_and_currency.sql succeeds
    const [catTable] = await conn.query("SHOW TABLES LIKE 'categories'");
    if (catTable.length > 0) {
      const [legacyIdx] = await conn.query("SHOW INDEX FROM categories WHERE Key_name = 'name'");
      const [namedIdx] = await conn.query("SHOW INDEX FROM categories WHERE Key_name = 'uq_categories_name_type'");
      if (legacyIdx.length > 0 && namedIdx.length === 0) {
        await conn.query('ALTER TABLE categories DROP INDEX `name`, ADD UNIQUE KEY uq_categories_name_type (name, type)');
      }
    }

    if (!fs.existsSync(migrationsDir)) {
      throw new Error(`Migrations directory not found: ${migrationsDir}`);
    }

    const files = fs
      .readdirSync(migrationsDir)
      .filter((name) => name.endsWith('.sql'))
      .sort((a, b) => a.localeCompare(b));

    for (const file of files) {
      const fullPath = path.join(migrationsDir, file);
      const rawSql = fs.readFileSync(fullPath, 'utf8');
      const checksum = computeChecksum(rawSql);

      if (existingMap.has(file)) {
        const recordedChecksum = existingMap.get(file);
        if (recordedChecksum !== checksum) {
          throw new Error(
            `Checksum mismatch for already-applied migration "${file}": expected ${recordedChecksum}, got ${checksum}`
          );
        }
        skipped.push(file);
        continue;
      }

      const statements = splitSqlStatements(rawSql);
      for (let idx = 0; idx < statements.length; idx += 1) {
        try {
          await conn.query(statements[idx]);
        } catch (err) {
          err.message = `Migration "${file}" failed at statement #${idx + 1}: ${err.message}`;
          throw err;
        }
      }

      await conn.query('INSERT INTO schema_migrations (version, checksum) VALUES (?, ?)', [
        file,
        checksum,
      ]);
      applied.push(file);
    }

    // Hash any legacy plaintext passwords from db.sql with bcrypt cost 12
    const [userRows] = await conn.query('SELECT id, password_hash FROM users');
    for (const userRow of userRows) {
      if (
        typeof userRow.password_hash === 'string' &&
        !userRow.password_hash.startsWith('$2a$') &&
        !userRow.password_hash.startsWith('$2b$') &&
        !userRow.password_hash.startsWith('$2y$')
      ) {
        const hashed = await bcrypt.hash(userRow.password_hash, 12);
        await conn.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashed, userRow.id]);
      }
    }

    return { database, applied, skipped };
  } finally {
    if (lockAcquired) {
      try {
        await conn.query('SELECT RELEASE_LOCK(?)', [LOCK_NAME]);
      } catch {
        // Ignore lock release failure during cleanup
      }
    }
    await conn.end();
  }
}

if (require.main === module) {
  runMigrations()
    .then(({ database, applied, skipped }) => {
      console.log(
        `[migrate] Database "${database}": applied=${applied.length} (${applied.join(', ') || 'none'}), skipped=${skipped.length}`
      );
      process.exit(0);
    })
    .catch((err) => {
      console.error('[migrate] Migration failed:', err.message);
      process.exit(1);
    });
}

module.exports = {
  runMigrations,
  splitSqlStatements,
};
