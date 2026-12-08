import { expect, test } from "@playwright/test";
import type { FieldCapture } from "../../src/lib/schema";

const MATCH: FieldCapture = {
  matched_job_id: "JOB-4478",
  match_confidence: "high",
  match_reasoning: "“millbrook site” matches 44 Millbrook Rd",
  capture_type: "handwritten_note",
  summary: "Old RTU out, new unit set.",
  people_mentioned: ["Tran"],
  materials_or_equipment: ["RTU", "gasket kit"],
  follow_ups: ["Ask Tran about electrical rough-in"],
  flagged_as_unreadable: ["[unreadable] gasket kit", "torn corner"],
};

const NO_MATCH: FieldCapture = {
  matched_job_id: "",
  match_confidence: "none",
  match_reasoning: "No address, PM name or job number from the list appears in the note.",
  capture_type: "handwritten_note",
  summary: "A shopping list.",
  people_mentioned: [],
  materials_or_equipment: [],
  follow_ups: [],
  flagged_as_unreadable: [],
};

const UNRELATED_NOTE = "pick up milk, eggs\ndentist thurs 3pm";
const CTA_HREF = "https://www.vivancedata.com/contact?utm_source=demo-field-photos";

test.use({ viewport: { width: 390, height: 844 } });

test("on a phone, the sample note matches, an unrelated note does not, and both offer a call", async ({ page }, testInfo) => {
  await page.route("/api/extract", (route) => {
    const { text } = route.request().postDataJSON() as { text: string };
    return route.fulfill({ json: { record: text.includes("millbrook site") ? MATCH : NO_MATCH } });
  });
  const submit = page.getByRole("button", { name: /match it to a job/i });
  const cta = page.getByRole("link", { name: /book a call/i });

  await page.goto("/");
  await page.getByRole("button", { name: /sample field note/i }).click();
  await submit.click();
  await expect(page.getByText("JOB-4478", { exact: true })).toBeVisible();
  await expect(page.getByText("Matched", { exact: true })).toBeVisible();
  await expect(page.getByText(MATCH.match_reasoning)).toBeVisible();
  await expect(page.getByText("Matched. The result is below.", { exact: true })).toBeAttached();
  await cta.scrollIntoViewIfNeeded();
  await expect(cta).toBeVisible();
  await expect(cta).toHaveAttribute("href", CTA_HREF);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: testInfo.outputPath("match-390.png"), fullPage: true });

  await page.getByRole("textbox", { name: /field note/i }).fill(UNRELATED_NOTE);
  await submit.click();
  await expect(page.getByText("No confident match", { exact: true })).toBeVisible();
  await expect(page.getByText(NO_MATCH.match_reasoning)).toBeVisible();
  await expect(page.getByText("JOB-4478", { exact: true })).toHaveCount(0);
  await expect(page.getByText("No confident match. The result is below.", { exact: true })).toBeAttached();
  await expect(page.getByText(/capture matched/i)).toHaveCount(0);
  await cta.scrollIntoViewIfNeeded();
  await expect(cta).toBeVisible();
  await expect(cta).toHaveAttribute("href", CTA_HREF);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: testInfo.outputPath("no-match-390.png"), fullPage: true });
});
