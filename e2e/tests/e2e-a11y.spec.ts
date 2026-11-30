import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function assertNoCriticalA11yViolations(page: Page, contextLabel: string) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();

  const seriousOrCritical = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious'
  );
  expect(
    seriousOrCritical,
    `WCAG 2.1 AA violations on ${contextLabel}: ${JSON.stringify(seriousOrCritical, null, 2)}`
  ).toEqual([]);
}

test.describe('Financial Manager E2E & WCAG 2.1 AA Walkthrough', () => {
  test('public routes have landmarks, skip link, and zero critical/serious WCAG AA violations', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const publicRoutes = [
      '/',
      '/register',
      '/forget',
      '/reset-password',
      '/terms',
      '/privacy',
      '/docs',
      '/support',
      '/nonexistent-404',
    ];

    for (const route of publicRoutes) {
      await page.goto(route);
      await expect(page.locator('a.skip-link')).toBeAttached();
      await expect(page.locator('header')).toBeVisible();
      await expect(page.locator('main#main-content')).toBeVisible();
      await expect(page.locator('footer')).toBeVisible();
      await assertNoCriticalA11yViolations(page, route);
    }

    expect(errors).toEqual([]);
  });

  test('full authenticated user journey: auth, transactions, budgets, recurring, goals, categories, CSV, settings, theme/i18n, and password reset', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const uniqueEmail = `e2e_${Date.now()}_${Math.random().toString(36).slice(2, 7)}@example.com`;
    const initialPassword = 'Password123!';
    const changedPassword = 'ChangedPass456!';
    const resetPassword = 'ResetPass789!';

    // 1. Register -> lands on /dashboard
    await page.goto('/register');
    await page.getByLabel(/Name/i).fill('E2E Tester');
    await page.getByLabel(/Email/i).fill(uniqueEmail);
    await page.getByLabel(/^Password/i).fill(initialPassword);
    await page.getByLabel(/Confirm Password/i).fill(initialPassword);
    await page.getByRole('button', { name: /Sign up/i }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole('heading', { level: 1, name: /Welcome, E2E Tester/i })).toBeVisible();
    await assertNoCriticalA11yViolations(page, '/dashboard (initial)');

    // 2. Toggle theme & language (EN -> ES -> EN)
    const themeBtn = page.getByRole('button', { name: /Toggle color theme/i });
    const initialTheme = (await page.locator('html').getAttribute('data-theme')) || 'dark';
    const toggledTheme = initialTheme === 'dark' ? 'light' : 'dark';
    await themeBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', toggledTheme);
    await themeBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', initialTheme);

    await page.getByRole('button', { name: /Language: EN/i }).click();
    await page.getByRole('button', { name: 'ES', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByRole('heading', { level: 1, name: /Bienvenido/i })).toBeVisible();

    await page.getByRole('button', { name: /Language: ES/i }).click();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    // 3. Add Income (1500) and Expense (120.50) -> balance $1,379.50
    const addTxSection = page.locator('section', { hasText: 'Add New Transaction' });
    await addTxSection.getByRole('button', { name: 'Show Form' }).click();

    await addTxSection.getByLabel('Income').check();
    await addTxSection.getByLabel(/Amount/i).fill('1500');
    await addTxSection.getByLabel(/Description/i).fill('Monthly Salary');
    await addTxSection.getByRole('button', { name: 'Add Transaction' }).click();
    await expect(page.getByText('$1,500.00').first()).toBeVisible();

    await addTxSection.getByLabel('Expense').check();
    await addTxSection.getByLabel(/Amount/i).fill('120.50');
    await addTxSection.getByLabel(/Description/i).fill('Supermarket');
    await addTxSection.getByRole('button', { name: 'Add Transaction' }).click();
    await expect(page.getByText('$1,379.50').first()).toBeVisible();

    // 4. Create Monthly Budget
    const budgetSection = page.locator('section', { hasText: 'Monthly Budgets' });
    await budgetSection.getByLabel(/Monthly Limit/i).fill('400');
    await budgetSection.getByRole('button', { name: 'Set Budget' }).click();
    await expect(budgetSection.getByRole('progressbar')).toBeVisible();

    // 5. Create Recurring Rule
    const recurringSection = page.locator('section', { hasText: 'Upcoming Bills & Income' });
    await recurringSection.getByLabel(/Amount/i).fill('25');
    await recurringSection.getByLabel(/Description/i).fill('Streaming');
    await recurringSection.getByRole('button', { name: 'Add Rule' }).click();
    await expect(recurringSection.getByText('Streaming')).toBeVisible();

    // 6. Create Goal & Contribute 250 -> 25%, balance $1,154.50 (after +25.00 due recurring income)
    const goalsSection = page.locator('section', { hasText: 'Your Financial Goals' });
    await goalsSection.getByRole('button', { name: 'Show Form' }).click();
    await goalsSection.getByLabel(/Goal Name/i).fill('Emergency Fund');
    await goalsSection.getByLabel(/Target Amount/i).fill('1000');
    await goalsSection.getByRole('button', { name: 'Add Goal' }).click();
    await expect(goalsSection.getByText('Emergency Fund')).toBeVisible();

    await goalsSection.getByRole('button', { name: /Add funds to Emergency Fund/i }).click();
    await goalsSection.getByLabel(/Contribution amount for Emergency Fund/i).fill('250');
    await goalsSection.getByRole('button', { name: 'Confirm' }).click();
    await expect(goalsSection.getByText(/25%/)).toBeVisible();
    await expect(page.getByText('$1,154.50').first()).toBeVisible();

    // 7. Manage Categories native <dialog> + Escape dismiss
    await addTxSection.getByRole('button', { name: 'Manage Categories' }).click();
    const catDialog = page.locator('dialog[open]');
    await expect(catDialog).toBeVisible();
    await catDialog.getByLabel('Category name').fill('Side Project');
    await catDialog.getByRole('button', { name: 'Add Category' }).click();
    await expect(catDialog.getByText(/Side Project/)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(catDialog).toBeHidden();

    // 8. Import CSV native <dialog>
    const txSection = page.locator('section', { hasText: 'Recent Transactions' });
    await txSection.getByRole('button', { name: 'Import CSV' }).click();
    const csvDialog = page.locator('dialog[open]');
    await expect(csvDialog).toBeVisible();
    const today = new Date().toISOString().slice(0, 10);
    await csvDialog
      .getByLabel(/Or paste CSV content/i)
      .fill(`date,category,amount,description\n${today},Groceries,10.00,Imported Milk`);
    await csvDialog.getByRole('button', { name: 'Preview Validation' }).click();
    await expect(csvDialog.getByText(/Valid rows: 1 \/ 1/)).toBeVisible();
    await csvDialog.getByRole('button', { name: 'Import Transactions' }).click();
    await expect(csvDialog).toBeHidden();
    await expect(txSection.getByText('Imported Milk')).toBeVisible();

    // 9. Navigate to /settings -> WCAG check -> update currency EUR & change password
    await page.getByRole('link', { name: 'Settings' }).click();
    await expect(page).toHaveURL(/\/settings/);
    await assertNoCriticalA11yViolations(page, '/settings');

    await page.getByLabel('Preferred Currency').selectOption('EUR');
    await page.getByRole('button', { name: 'Save Profile' }).click();
    await expect(page.getByText('Profile updated successfully.')).toBeVisible();

    await page.getByLabel('Current Password').fill(initialPassword);
    await page.getByLabel(/New Password/i).fill(changedPassword);
    await page.getByRole('button', { name: 'Change Password' }).click();
    await expect(page.getByText('Password changed successfully.')).toBeVisible();

    // 10. Logout -> Forgot Password -> Reset Password -> Sign in with new password
    await page.getByRole('button', { name: 'Logout' }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.getByRole('link', { name: /Forgot password/i }).click();
    await expect(page).toHaveURL(/\/forget/);
    await page.getByLabel(/Email/i).fill(uniqueEmail);
    await page.getByRole('button', { name: 'Send reset link' }).click();

    await page.getByRole('link', { name: 'Proceed to Reset Password' }).click();
    await expect(page).toHaveURL(/\/reset-password/);
    await page.getByLabel(/^New Password/i).fill(resetPassword);
    await page.getByLabel(/Confirm New Password/i).fill(resetPassword);
    await page.getByRole('button', { name: 'Reset Password' }).click();
    await expect(page.getByText(/Password reset successful/i)).toBeVisible();

    await page.locator('main').getByRole('link', { name: 'Sign in' }).click();
    await page.getByLabel(/Email/i).fill(uniqueEmail);
    await page.getByLabel(/^Password/i).fill(resetPassword);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    expect(errors).toEqual([]);
  });
});
