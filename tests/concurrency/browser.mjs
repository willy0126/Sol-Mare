import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { dateLabel } from '../../app/book/dates.ts';

export async function compete(url, fixture, path, persist, responses) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const pages = [];
  const button = (page, name) => page.getByRole('button', { name, exact: true });
  const search = (page) => button(page, '예약 가능한 빌라 보기 →').click();
  try {
    for (const req of fixture.requests) {
      const page = await (
        await browser.newContext({ viewport: { width: 1440, height: 960 } })
      ).newPage();
      pages.push(page);
      page.setDefaultTimeout(12000);
      await page.route(url, async (route) => {
        const input = route.request().postDataJSON();
        if (input.action === 'reserve') {
          const { requestId, ...body } = input;
          if (
            !requestId ||
            JSON.stringify(Object.keys(body).sort()) !==
              JSON.stringify(
                Object.keys(req)
                  .filter((k) => k !== 'requestId')
                  .sort(),
              ) ||
            Object.entries(body).some(([k, v]) => req[k] !== v)
          )
            return route.abort();
          req.requestId = requestId;
          persist();
        }
        await route.continue();
      });
      await page.goto(new URL('/book', url).href);
      for (const date of [req.arrival, req.departure]) {
        const label = dateLabel(date);
        if (!(await button(page, label).isVisible())) await button(page, '다음 달').click();
        await button(page, label).click();
      }
      await search(page);
      await button(page, 'Signature 선택').click();
      await page.getByLabel('예약자 이름').fill(req.name);
      await page.getByLabel('이메일', { exact: true }).fill(req.email);
      await button(page, '예약 내용 확인 →').click();
      await button(page, '체험 예약 확정').waitFor();
    }
    for (const [i, page] of pages.entries()) {
      const begin = Date.now();
      const response = page.waitForResponse(
        (r) => r.url() === url && r.request().postDataJSON().action === 'reserve',
      );
      await button(page, '체험 예약 확정').click();
      const r = await response;
      const body = await r.json();
      responses.push({
        requestId: fixture.requests[i].requestId,
        status: r.status(),
        begin,
        end: Date.now(),
        ...body,
      });
      if (!i) {
        assert.equal(r.status(), 200);
        await page.getByText('체험 예약이 확정되었습니다.').waitFor();
        await page.getByText(body.id, { exact: true }).waitFor();
      } else {
        assert.equal(body.error, 'unavailable');
        await page.getByText(/선택한 빌라가 마감되었습니다/).waitFor();
        await page.screenshot({ path: path + '-notice.png', fullPage: true });
        await search(page);
        await page
          .locator('section')
          .filter({ has: page.getByRole('heading', { name: 'Signature' }) })
          .getByText('예약 마감')
          .waitFor();
        await button(page, 'Essential 선택').waitFor();
      }
      await page.screenshot({
        path: path + (i ? '-sold-out.png' : '-confirmed.png'),
        fullPage: true,
      });
    }
  } finally {
    await browser.close();
  }
}
