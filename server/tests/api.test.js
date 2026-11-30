const { after, before, describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');

const XAMPP_MYSQLD = 'C:\\xampp\\mysql\\bin\\mysqld.exe';
const XAMPP_BASEDIR = 'C:\\xampp\\mysql';

let mysqldProc = null;
let tempDataDir = null;
let httpServer = null;
let baseUrl = '';
let getPoolRef = null;
let closePoolRef = null;

function waitForPort(host, port, timeoutMs = 15000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const socket = net.createConnection({ host, port });
      socket.once('connect', () => {
        socket.end();
        resolve();
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - started > timeoutMs) {
          reject(new Error(`Timed out waiting for ${host}:${port}`));
        } else {
          setTimeout(attempt, 250);
        }
      });
    };
    attempt();
  });
}

async function api(method, urlPath, { token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-json response (e.g. HTML or CSV)
  }
  return { status: res.status, text, json };
}

describe('Financial Manager API Integration Suite', () => {
  let tokenA = '';
  let userAId = 0;
  let tokenB = '';
  let salaryCategoryId = 0;
  let groceriesCategoryId = 0;
  let goalAId = 0;

  before(async () => {
    if (!process.env.DB_PORT && fs.existsSync(XAMPP_MYSQLD)) {
      tempDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fm_test_db_'));
      mysqldProc = spawn(
        XAMPP_MYSQLD,
        [
          '--no-defaults',
          `--basedir=${XAMPP_BASEDIR}`,
          `--datadir=${tempDataDir}`,
          '--port=3308',
          '--bind-address=127.0.0.1',
          '--skip-grant-tables',
          '--console',
        ],
        { stdio: 'ignore', windowsHide: true }
      );
      await waitForPort('127.0.0.1', 3308);
      process.env.DB_HOST = '127.0.0.1';
      process.env.DB_PORT = '3308';
      process.env.DB_USER = 'root';
      process.env.DB_PASSWORD = '';
    }

    process.env.NODE_ENV = 'test';
    process.env.DB_NAME = process.env.DB_NAME || 'financial_manager_unit_test';
    process.env.JWT_SECRET =
      process.env.JWT_SECRET || 'unit_test_jwt_secret_at_least_32_chars_long';

    const { runMigrations } = require('../src/db/migrate');
    await runMigrations();

    const { createApp } = require('../src/app');
    const { getPool, closePool } = require('../src/config/db');
    getPoolRef = getPool;
    closePoolRef = closePool;

    const app = createApp();
    httpServer = http.createServer(app);
    await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
    const { port } = httpServer.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
    if (closePoolRef) {
      await closePoolRef();
    }
    if (mysqldProc && !mysqldProc.killed) {
      mysqldProc.kill('SIGKILL');
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
    if (tempDataDir && fs.existsSync(tempDataDir)) {
      fs.rmSync(tempDataDir, { recursive: true, force: true });
    }
  });

  test('health check & OpenAPI docs', async () => {
    const ping = await api('GET', '/api/ping-db');
    assert.equal(ping.status, 200);
    assert.deepEqual(ping.json, { ok: true, status: 'connected' });

    const docs = await api('GET', '/api/docs/');
    assert.equal(docs.status, 200);
    assert.ok(docs.text.includes('Swagger UI'));
  });

  test('rejects unauthenticated requests on protected routes with 401', async () => {
    const protectedEndpoints = [
      ['GET', '/api/transactions'],
      ['GET', '/api/goals'],
      ['GET', '/api/budgets'],
      ['GET', '/api/recurring'],
      ['GET', '/api/analytics/monthly'],
      ['GET', '/api/users/me'],
      ['POST', '/api/categories', { name: 'Test', type: 'expense' }],
    ];

    for (const [method, endpoint, body] of protectedEndpoints) {
      const res = await api(method, endpoint, { body });
      assert.equal(res.status, 401, `Expected 401 for ${method} ${endpoint}`);
    }
  });

  test('auth register (bcrypt $2b$12$), duplicate email 409, and login', async () => {
    const reg = await api('POST', '/api/auth/register', {
      body: { name: 'Alice', email: 'alice@example.com', password: 'Password123!' },
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.json.token);
    tokenA = reg.json.token;
    userAId = reg.json.user.id;

    const [rows] = await getPoolRef().query('SELECT password_hash FROM users WHERE id = ?', [userAId]);
    assert.ok(rows[0].password_hash.startsWith('$2b$12$'));

    const dup = await api('POST', '/api/auth/register', {
      body: { name: 'Alice2', email: 'alice@example.com', password: 'Password123!' },
    });
    assert.equal(dup.status, 409);

    const badLogin = await api('POST', '/api/auth/login', {
      body: { email: 'alice@example.com', password: 'WrongPassword' },
    });
    assert.equal(badLogin.status, 401);

    const okLogin = await api('POST', '/api/auth/login', {
      body: { email: 'alice@example.com', password: 'Password123!' },
    });
    assert.equal(okLogin.status, 200);
    assert.ok(okLogin.json.token);

    const regB = await api('POST', '/api/auth/register', {
      body: { name: 'Bob', email: 'bob@example.com', password: 'Password123!' },
    });
    assert.equal(regB.status, 201);
    tokenB = regB.json.token;
  });

  test('first transaction as expense sets negative balance & CRUD reconciles atomically', async () => {
    const cats = await api('GET', '/api/categories', { token: tokenA });
    assert.equal(cats.status, 200);
    salaryCategoryId = cats.json.items.find((c) => c.name === 'Salary').id;
    groceriesCategoryId = cats.json.items.find((c) => c.name === 'Groceries').id;

    await getPoolRef().query('DELETE FROM balances WHERE user_id = ?', [userAId]);

    const today = new Date().toISOString().slice(0, 10);
    const tx1 = await api('POST', '/api/transactions', {
      token: tokenA,
      body: { categoryId: groceriesCategoryId, amount: 45.5, description: '=SUM(A1)', date: today },
    });
    assert.equal(tx1.status, 201);
    assert.equal(tx1.json.balance, -45.5);

    const txId = tx1.json.transaction.id;
    const txPut = await api('PUT', `/api/transactions/${txId}`, {
      token: tokenA,
      body: { categoryId: salaryCategoryId, amount: 1000, description: 'Salary' },
    });
    assert.equal(txPut.status, 200);
    assert.equal(txPut.json.balance, 1000);

    const list = await api('GET', '/api/transactions?page=1&pageSize=5&type=income&search=Salary', {
      token: tokenA,
    });
    assert.equal(list.status, 200);
    assert.equal(list.json.items.length, 1);

    const [explainRows] = await getPoolRef().query(
      'EXPLAIN SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC, created_at DESC LIMIT 20',
      [userAId]
    );
    assert.ok(String(explainRows[0]?.key || '').includes('idx_transactions_user_date'));

    // Cross-user IDOR check
    const idor = await api('PUT', `/api/transactions/${txId}`, {
      token: tokenB,
      body: { amount: 1 },
    });
    assert.equal(idor.status, 404);
  });

  test('goals CRUD, atomic contribution, and cross-user isolation', async () => {
    const created = await api('POST', '/api/goals', {
      token: tokenA,
      body: { name: 'Emergency Fund', targetAmount: 1000, currentAmount: 100 },
    });
    assert.equal(created.status, 201);
    goalAId = created.json.goal.id;

    const contrib = await api('POST', `/api/goals/${goalAId}/contribute`, {
      token: tokenA,
      body: { amount: 250 },
    });
    assert.equal(contrib.status, 200);
    assert.equal(contrib.json.goal.currentAmount, 350);
    assert.equal(contrib.json.balance, 750);

    const idorGoal = await api('DELETE', `/api/goals/${goalAId}`, { token: tokenB });
    assert.equal(idorGoal.status, 404);
  });

  test('budgets status transitions & monthly analytics', async () => {
    const month = new Date().toISOString().slice(0, 7);
    const today = new Date().toISOString().slice(0, 10);

    const bPut = await api('PUT', '/api/budgets', {
      token: tokenA,
      body: { categoryId: groceriesCategoryId, monthlyLimit: 100, monthYear: month },
    });
    assert.equal(bPut.status, 200);
    assert.equal(bPut.json.budget.status, 'On Track');

    await api('POST', '/api/transactions', {
      token: tokenA,
      body: { categoryId: groceriesCategoryId, amount: 85, description: '=SUM(A1)', date: today },
    });
    let bGet = await api('GET', `/api/budgets?month=${month}`, { token: tokenA });
    assert.equal(bGet.json.items[0].status, '80% Warning');

    await api('POST', '/api/transactions', {
      token: tokenA,
      body: { categoryId: groceriesCategoryId, amount: 20, description: 'Extra', date: today },
    });
    bGet = await api('GET', `/api/budgets?month=${month}`, { token: tokenA });
    assert.equal(bGet.json.items[0].status, 'Over Budget');

    const analytics = await api('GET', '/api/analytics/monthly?months=6', { token: tokenA });
    assert.equal(analytics.status, 200);
    assert.equal(analytics.json.months.length, 6);
    assert.equal(analytics.json.summary.totalIncome, 1000);
  });

  test('recurring transactions auto-materialize & CSV export/import', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const rec = await api('POST', '/api/recurring', {
      token: tokenA,
      body: {
        categoryId: groceriesCategoryId,
        amount: 15,
        description: 'Weekly Coffee',
        frequency: 'weekly',
        nextRunDate: today,
      },
    });
    assert.equal(rec.status, 201);
    assert.ok(rec.json.item.nextRunDate > today);

    const csv = await api('GET', '/api/transactions/export?format=csv', { token: tokenA });
    assert.equal(csv.status, 200);
    assert.ok(csv.text.includes("'=SUM(A1)"));

    const impDry = await api('POST', '/api/transactions/import', {
      token: tokenA,
      body: { csvText: `date,category,amount,description\n${today},Groceries,10.00,CSV`, dryRun: true },
    });
    assert.equal(impDry.status, 200);
    assert.equal(impDry.json.validCount, 1);

    const impLive = await api('POST', '/api/transactions/import', {
      token: tokenA,
      body: { csvText: `date,category,amount,description\n${today},Groceries,10.00,CSV`, dryRun: false },
    });
    assert.equal(impLive.status, 201);
    assert.equal(impLive.json.importedCount, 1);
  });

  test('custom categories, user profile, change-password, and password reset', async () => {
    const globalForbid = await api('PUT', `/api/categories/${groceriesCategoryId}`, {
      token: tokenA,
      body: { name: 'Modified' },
    });
    assert.equal(globalForbid.status, 403);

    const customCat = await api('POST', '/api/categories', {
      token: tokenA,
      body: { name: 'Freelance Bonus', type: 'income' },
    });
    assert.equal(customCat.status, 201);
    const catId = customCat.json.category.id;

    const catDel = await api('DELETE', `/api/categories/${catId}`, { token: tokenA });
    assert.equal(catDel.status, 200);

    const mePatch = await api('PATCH', '/api/users/me', {
      token: tokenA,
      body: { currency: 'EUR', name: 'Alice Updated' },
    });
    assert.equal(mePatch.status, 200);
    assert.equal(mePatch.json.user.currency, 'EUR');

    const chg = await api('POST', '/api/auth/change-password', {
      token: tokenA,
      body: { currentPassword: 'Password123!', newPassword: 'NewPassword456!' },
    });
    assert.equal(chg.status, 200);

    const forgot = await api('POST', '/api/auth/forgot-password', {
      body: { email: 'alice@example.com' },
    });
    assert.equal(forgot.status, 200);
    assert.ok(forgot.json.devResetToken);

    const reset = await api('POST', '/api/auth/reset-password', {
      body: { token: forgot.json.devResetToken, newPassword: 'ResetPassword789!' },
    });
    assert.equal(reset.status, 200);

    const loginNew = await api('POST', '/api/auth/login', {
      body: { email: 'alice@example.com', password: 'ResetPassword789!' },
    });
    assert.equal(loginNew.status, 200);
  });
});
