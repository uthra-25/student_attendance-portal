import { test, expect } from '@playwright/test';

test.describe('Student Attendance & Leave Request Portal (RBAC E2E Flows)', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to homepage
    await page.goto('/');
  });

  test('1. Student Flow: View metrics, filter semester, and submit Leave/OD request', async ({ page }) => {
    // Verify student persona header
    await expect(page.getByText('Uthra S')).toBeVisible();
    await expect(page.getByText('717822P101')).toBeVisible();

    // Verify subject metrics are displayed
    await expect(page.getByText('CS8601')).toBeVisible();
    await expect(page.getByText('CS8602')).toBeVisible();

    // Test Semester filter switch
    await page.getByRole('button', { name: /Semester 5/i }).click();
    await expect(page.getByText('CS8501')).toBeVisible();

    // Switch back to Semester 6
    await page.getByRole('button', { name: /Semester 6/i }).click();
    await expect(page.getByText('CS8601')).toBeVisible();

    // Open Leave / OD modal
    await page.getByRole('button', { name: /Apply Leave \/ OD/i }).click();
    await expect(page.getByText('Submit Leave / On-Duty (OD) Request')).toBeVisible();

    // Select category and enter reason
    await page.getByRole('button', { name: 'Hackathon / Conference' }).click();
    await page.getByPlaceholder(/Selected as finalist for Shaastra/i).fill('Selected for IEEE National Hackathon finals at Anna University.');

    // Submit leave request
    await page.getByRole('button', { name: /Submit for Advisor Review/i }).click();

    // Expect success toast and submission reflected
    await expect(page.getByText('Request Submitted!')).toBeVisible();
  });

  test('2. Advisor Flow: Review pending leaves, approve OD, and add exemption notes', async ({ page }) => {
    // Switch to Faculty Advisor persona
    await page.getByRole('button', { name: /Advisor/i }).first().click();

    // Verify Faculty Advisor Dashboard
    await expect(page.getByText('Dr. K. Ramanathan')).toBeVisible();
    await expect(page.getByText('Batch Strength')).toBeVisible();
    await expect(page.getByText('<75% Alerts')).toBeVisible();

    // Open Leave Review Queue
    const reviewBtn = page.getByRole('button', { name: /Review & Action/i }).first();
    if (await reviewBtn.isVisible()) {
      await reviewBtn.click();
      await expect(page.getByText(/Faculty Review:/i)).toBeVisible();

      // Approve with remarks
      await page.getByRole('button', { name: /Approve & Credit OD/i }).click();
      await expect(page.getByText(/Request Approved/i)).toBeVisible();
    }

    // Add Exemption Note
    await page.getByRole('button', { name: /Add Exemption Note/i }).click();
    await expect(page.getByText('Add Official Exemption Note')).toBeVisible();
    await page.getByPlaceholder(/Verified Apollo Hospital/i).fill('Granted 2 hours medical exemption for clinic visit.');
    await page.getByRole('button', { name: /Grant Exemption/i }).click();
    await expect(page.getByText('Exemption Granted')).toBeVisible();
  });

  test('3. RBAC Enforcement: Access restriction on unauthorized module attempts', async ({ page }) => {
    // Ensure in Student mode
    await page.getByRole('button', { name: /Student/i }).first().click();

    // Attempt to access advisor route
    await page.goto('/advisor');

    // Expect Access Restricted RBAC guard
    await expect(page.getByText('Access Restricted — RBAC Enforcement')).toBeVisible();
    await expect(page.getByText(/Only verified Faculty Advisor/i)).toBeVisible();
  });
});
