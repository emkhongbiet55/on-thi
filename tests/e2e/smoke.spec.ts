import { test, expect, type Page } from '@playwright/test';

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

test('trang chủ hiện đếm ngược và 4 kỳ thi', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await expect(page.getByText('ngày', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /ĐGNL V-ACT/ })).toBeVisible();
  await page.screenshot({ path: `test-results/shots/home-${test.info().project.name}.png`, fullPage: true });
  expect(errors).toEqual([]);
});

test('kho đề lọc được và mở đề vẽ được trang PDF', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/de-thi/');
  await expect(page.getByText(/^\d+ đề$/)).toBeVisible();
  await page.getByPlaceholder(/Tìm đề/).fill('minh hoa chinh thuc 2026');
  await expect(page.getByText('1 đề')).toBeVisible();
  await page.screenshot({ path: `test-results/shots/kho-de-${test.info().project.name}.png`, fullPage: true });
  await page.getByRole('link', { name: /Đề minh họa chính thức 2026/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Đề minh họa chính thức 2026/);
  await expect(page.getByText(/Trang 1\/\d+/)).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('main canvas').first()).toHaveClass(/opacity-100/, { timeout: 30_000 });
  await page.screenshot({ path: `test-results/shots/xem-de-${test.info().project.name}.png` });
  expect(errors).toEqual([]);
});

test('bấm giờ hiện đồng hồ nổi và còn sau khi tải lại', async ({ page }) => {
  await page.goto('/de-thi/vact/2026-minh-hoa-dhqg/');
  await page.getByRole('button', { name: /Bấm giờ 150 phút/ }).click();
  const island = page.getByRole('button', { name: /Đồng hồ .*còn \d+:\d\d/ });
  await expect(island).toBeVisible();
  await expect(page.getByText('Đang bấm giờ đề này')).toBeVisible();
  await page.reload();
  await expect(island).toBeVisible();
  await island.click();
  await expect(page.getByRole('button', { name: 'Tạm dừng' })).toBeVisible();
  await page.screenshot({ path: `test-results/shots/island-${test.info().project.name}.png` });
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await expect(page.getByText('Đang tạm dừng').first()).toBeVisible();
});

test('trang bấm giờ: chọn 50 phút rồi dừng', async ({ page }) => {
  await page.goto('/bam-gio/');
  await page.getByRole('button', { name: /^50/ }).click();
  await expect(page.getByRole('timer')).toHaveText(/^(50:00|49:5\d)$/);
  await page.screenshot({ path: `test-results/shots/bam-gio-${test.info().project.name}.png` });
  await page.getByRole('button', { name: 'Dừng', exact: true }).click();
  await page.getByRole('button', { name: 'Dừng', exact: true }).click();
  await expect(page.getByRole('timer')).toHaveText('0:00');
});

test('mẹo Toán có công thức KaTeX', async ({ page }) => {
  await page.goto('/meo/toan/tich-phan-tung-phan/');
  await expect(page.locator('.katex').first()).toBeVisible();
  await page.screenshot({ path: `test-results/shots/meo-${test.info().project.name}.png`, fullPage: true });
});

test('giao diện sáng', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Chuyển sang giao diện sáng' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.screenshot({ path: `test-results/shots/sang-${test.info().project.name}.png`, fullPage: true });
});

test('PDF dài: trang đã cuộn qua được giải phóng bộ nhớ', async ({ page }) => {
  await page.goto('/de-thi/vact/2026-chinh-thuc-dot-2/');
  const first = page.locator('main canvas').first();
  await expect(first).toHaveClass(/opacity-100/, { timeout: 30_000 });
  expect(await first.evaluate((c: HTMLCanvasElement) => c.width)).toBeGreaterThan(0);
  for (let i = 0; i < 12; i++) {
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(150);
  }
  await expect.poll(() => first.evaluate((c: HTMLCanvasElement) => c.width), { timeout: 10_000 }).toBe(0);
});

test('nút tắt hiệu ứng: tắt được và nhớ sau khi tải lại', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  // máy tắt hoạt ảnh nhưng web vẫn bật hiệu ứng theo lựa chọn mặc định
  await expect(page.locator('html')).not.toHaveClass(/motion-off/);
  await page.getByRole('button', { name: 'Tắt hiệu ứng chuyển động' }).click();
  await expect(page.locator('html')).toHaveClass(/motion-off/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/motion-off/);
  await expect(page.getByRole('button', { name: 'Bật hiệu ứng chuyển động' })).toBeVisible();
});

test('mục Công thức: mở bảng công thức Vật lý và xem được PDF', async ({ page }) => {
  await page.goto('/cong-thuc/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Công thức/);
  await page.getByRole('link', { name: /Công thức Vật lý 12/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Công thức Vật lý 12/);
  await expect(page.getByText(/Trang 1\/5/)).toBeVisible({ timeout: 30_000 });
});
