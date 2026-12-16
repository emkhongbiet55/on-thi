import { test, expect, type Page } from '@playwright/test';

const URL = '/cong-thuc/toan/cong-thuc-luong-giac/';

async function open(page: Page) {
  await page.goto(URL);
  await expect(page.locator('main canvas').first()).toHaveClass(/opacity-100/, { timeout: 30_000 });
}
const viewer = (page: Page) => page.locator('[data-pdf-scroll]');
const scrollLeft = (page: Page) => viewer(page).evaluate((el) => el.scrollLeft);

test('phóng to giữ phần giữa trang thay vì dồn về mép trái', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Phóng to' }).click();
  await page.getByRole('button', { name: 'Phóng to' }).click();
  await page.waitForTimeout(400);
  const { sl, sw, cw } = await viewer(page).evaluate((el) => ({ sl: el.scrollLeft, sw: el.scrollWidth, cw: el.clientWidth }));
  expect(sw).toBeGreaterThan(cw);
  // phần đang nhìn nằm quanh giữa trang
  expect(Math.abs(sl + cw / 2 - sw / 2)).toBeLessThan(sw * 0.1);
});

test('máy tính: kéo chuột để di chuyển sang ngang và lên xuống khi đang phóng to', async ({ page, isMobile }) => {
  test.skip(isMobile, 'chỉ máy tính');
  await open(page);
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Phóng to' }).click();
  await page.waitForTimeout(400);
  const box = (await viewer(page).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = 500;
  const left0 = await scrollLeft(page);
  const top0 = await page.evaluate(() => scrollY);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 150, y - 120, { steps: 8 });
  await page.mouse.up();
  expect(await scrollLeft(page)).toBeGreaterThan(left0 + 100);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(top0 + 80);
});

test('máy tính: Ctrl + lăn chuột để phóng to', async ({ page, isMobile }) => {
  test.skip(isMobile, 'chỉ máy tính');
  await open(page);
  const box = (await viewer(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, 500);
  await page.keyboard.down('Control');
  await page.mouse.wheel(0, -200);
  await page.keyboard.up('Control');
  await expect(page.getByText('125%')).toBeVisible();
});

test('điện thoại: chụm mở hai ngón để phóng to', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'chỉ điện thoại');
  await open(page);
  await viewer(page).evaluate(async (el) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = Math.min(r.top + 300, innerHeight / 2);
    const touches = (d: number) => [
      new Touch({ identifier: 1, target: el, clientX: cx - d, clientY: cy }),
      new Touch({ identifier: 2, target: el, clientX: cx + d, clientY: cy }),
    ];
    const fire = (type: string, d: number) => {
      const t = type === 'touchend' ? [] : touches(d);
      el.dispatchEvent(new TouchEvent(type, { touches: t, targetTouches: t, changedTouches: touches(d), bubbles: true, cancelable: true }));
    };
    fire('touchstart', 40);
    for (let d = 50; d <= 100; d += 10) fire('touchmove', d);
    fire('touchend', 100);
  });
  // khoảng cách 2 ngón tăng 2.5 lần → nhảy tới mức gần nhất
  await expect(page.getByText(/^(2|2\.5|3)\d*%$|^250%$|^200%$/)).toBeVisible();
  const { sw, cw } = await viewer(page).evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth }));
  expect(sw).toBeGreaterThan(cw * 1.8);
});
