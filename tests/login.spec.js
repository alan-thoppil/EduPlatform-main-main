import { test, expect } from '@playwright/test';

test('Test the Login Flow', async ({ page }) => {
  // 1. Tell the ghost user to go to your local testing site
  await page.goto('http://localhost:5173/login');

  // 2. Tell the robot to find the Email and Password boxes and "type" into them
  await page.fill('input[type="email"]', 'adwaithsanooj923@gmail.com'); // Replace this with your actual test email
  await page.fill('input[type="password"]', '12345678'); // Replace this with your actual password

  // 3. Tell the robot to click the Login button
  await page.click('button[type="submit"]');

  // 4. Wait for the URL to change
  await page.waitForURL('http://localhost:5173/home');

  // 5. Assert: Verify mathematically that the login was successful
  await expect(page).toHaveURL('http://localhost:5173/home');
});
