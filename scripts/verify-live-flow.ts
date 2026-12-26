import puppeteer from "../web/node_modules/puppeteer-core";
import path from "path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\rvlgs\\.gemini\\antigravity\\brain\\03be522a-414a-41e6-b811-706577595ef7";
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function runLiveVerification() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setCacheEnabled(false);
    await page.setViewport({ width: 1440, height: 900 });

    console.log("Navigating to live login...");
    await page.goto("https://dumroo-rag.vercel.app/login", { waitUntil: "networkidle2" });
    await page.type('input[type="email"]', "teacher@dumroo-demo.test");
    await page.type('input[type="password"]', "Demo@12345");
    await page.click('button[type="submit"]');

    await page.waitForNavigation({ waitUntil: "networkidle2" }).catch(() => {});
    await delay(3000);

    // 1. Screenshot Dashboard showing clean dates and syllabus gaps
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, "live-dashboard.png"),
      fullPage: false,
    });
    console.log("Saved live-dashboard.png");

    // 2. Switch to Ask tab
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll("button"));
      const askBtn = btns.find((b) => b.textContent?.includes("Ask"));
      if (askBtn) askBtn.click();
    });
    await delay(2000);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, "live-teacher-ask-empty.png"),
      fullPage: false,
    });
    console.log("Saved live-teacher-ask-empty.png");

  } finally {
    await browser.close();
  }
}

runLiveVerification().catch(console.error);
