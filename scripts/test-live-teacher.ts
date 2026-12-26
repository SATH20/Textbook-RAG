import puppeteer from "../web/node_modules/puppeteer-core";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    // Disable cache to simulate hard reload / fresh visitor
    await page.setCacheEnabled(false);
    await page.setViewport({ width: 1440, height: 900 });

    console.log("Navigating to live login with cache disabled...");
    await page.goto("https://dumroo-rag.vercel.app/login", { waitUntil: "networkidle2" });
    await page.type('input[type="email"]', "teacher@dumroo-demo.test");
    await page.type('input[type="password"]', "Demo@12345");
    await page.click('button[type="submit"]');

    await page.waitForNavigation({ waitUntil: "networkidle2" }).catch(() => {});
    await delay(3000);

    // Hard reload the /teacher page to test clean unmounted state
    await page.reload({ waitUntil: "networkidle2" });
    await delay(3000);

    const domStats = await page.evaluate(() => {
      const passwordInputs = document.querySelectorAll("input[type='password']").length;
      const forms = Array.from(document.querySelectorAll("form")).map((f) => f.className);
      const studentSidebar = !!document.querySelector("[data-testid='student-sidebar']");
      return {
        url: window.location.href,
        passwordInputs,
        formsCount: forms.length,
        studentSidebar,
      };
    });

    console.log("Live Teacher DOM stats after fresh load & reload:", domStats);

  } finally {
    await browser.close();
  }
}

run().catch(console.error);
