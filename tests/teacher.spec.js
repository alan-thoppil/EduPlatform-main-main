import { test, expect } from '@playwright/test';

// ⚠️ PUT YOUR REAL TEACHER CREDENTIALS HERE
const T_EMAIL = 'adwaithMS515@gmail.com';
const T_PASS = '12345678';

async function loginAsTeacher(page) {
  await page.goto('http://localhost:5173/login');
  await page.waitForSelector('input[type="email"]', { timeout: 10000 });
  await page.fill('input[type="email"]', T_EMAIL);
  await page.fill('input[type="password"]', T_PASS);
  await page.click('button[type="submit"]');
  // Works even if teacher lands on /home or /dashboard
  await page.waitForURL(/\/(home|dashboard|my-courses)/, { timeout: 12000 });
  await page.waitForTimeout(1500);
}

// ─────────────────────────────────────────────────────────

test('TC-T01: Teacher Login Works', async ({ page }) => {
  await loginAsTeacher(page);
  expect(page.url()).not.toContain('/login');
});

test('TC-T02: My Courses Page Loads', async ({ page }) => {
  await loginAsTeacher(page);
  await page.goto('http://localhost:5173/my-courses');
  await page.waitForTimeout(3000);
  // Page should have loaded some content
  const body = await page.locator('body').innerText();
  expect(body.length).toBeGreaterThan(50);
});

test('TC-T03: My Courses Shows At Least One Course Card', async ({ page }) => {
  await loginAsTeacher(page);
  await page.goto('http://localhost:5173/my-courses');
  await page.waitForTimeout(3000);

  const editLinks = page.locator('a[href^="/edit-course/"]');
  const count = await editLinks.count();
  expect(count).toBeGreaterThan(0);
});

test('TC-T04: Edit Course Page Opens Successfully', async ({ page }) => {
  await loginAsTeacher(page);
  await page.goto('http://localhost:5173/my-courses');
  await page.waitForTimeout(3000);

  await page.locator('a[href^="/edit-course/"]').first().click();
  await page.waitForTimeout(3000);

  // Edit course URL should contain edit-course
  expect(page.url()).toContain('edit-course');
});

test('TC-T05: Save Changes Button Is Visible In Edit Page', async ({ page }) => {
  await loginAsTeacher(page);
  await page.goto('http://localhost:5173/my-courses');
  await page.waitForTimeout(3000);
  await page.locator('a[href^="/edit-course/"]').first().click();
  await page.waitForTimeout(3000);

  const saveBtn = page.locator('button').filter({ hasText: /save/i }).first();
  await expect(saveBtn).toBeVisible({ timeout: 5000 });
});

test('TC-T06: AI Quiz Button Visible For Videos', async ({ page }) => {
  await loginAsTeacher(page);
  await page.goto('http://localhost:5173/my-courses');
  await page.waitForTimeout(3000);
  await page.locator('a[href^="/edit-course/"]').first().click();
  await page.waitForTimeout(3000);

  const quizBtn = page.locator('button').filter({ hasText: /quiz|regenerate/i }).first();
  const isVisible = await quizBtn.isVisible().catch(() => false);
  // If no video added to the course yet, this would not be visible
  expect(isVisible).toBe(true);
});

test('TC-T07: Question Count Dropdown Is Visible And Changeable', async ({ page }) => {
  await loginAsTeacher(page);
  await page.goto('http://localhost:5173/my-courses');
  await page.waitForTimeout(3000);
  await page.locator('a[href^="/edit-course/"]').first().click();
  await page.waitForTimeout(3000);

  const dropdown = page.locator('select[id^="quiz-count-"]').first();
  const exists = await dropdown.isVisible().catch(() => false);
  if (!exists) {
    test.skip(); // Skip if course has no videos with the quiz dropdown
    return;
  }
  await dropdown.selectOption('5');
  await expect(dropdown).toHaveValue('5');
});

test('TC-T08: Create Course Page Loads', async ({ page }) => {
  await loginAsTeacher(page);
  await page.goto('http://localhost:5173/create-course');
  await page.waitForTimeout(2000);
  expect(page.url()).toContain('create-course');
  const body = await page.locator('body').innerText();
  expect(body.length).toBeGreaterThan(50);
});

test('TC-T09: Publish Button Validation Blocks Empty Course', async ({ page }) => {
  await loginAsTeacher(page);
  await page.goto('http://localhost:5173/create-course');
  await page.waitForTimeout(2000);

  // Intercept the browser alert dialog
  let alertMessage = '';
  page.once('dialog', async (dialog) => {
    alertMessage = dialog.message();
    await dialog.dismiss();
  });

  // Click publish/save without filling anything
  const saveBtn = page.locator('button').filter({ hasText: /publish|save|submit/i }).first();
  await saveBtn.click({ timeout: 5000 }).catch(() => { });
  await page.waitForTimeout(1000);

  // We should NOT have navigated away from create-course
  expect(page.url()).toContain('create-course');
});
