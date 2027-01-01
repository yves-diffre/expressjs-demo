import { expect, test } from "@playwright/test";

test("UI", async ({ browserName, page }) => {
  const assert = async (name: string) => {
    await page.evaluate(() => {
      for (const imgElement of document.querySelectorAll("img")) {
        imgElement.removeAttribute("loading");
      }

      for (const timeElement of document.querySelectorAll("time")) {
        timeElement.textContent = timeElement.textContent.replace(/\d{1,2}\/\d{1,2}\/\d{4}/g, "1/1/1970");
      }
    });
    await expect.soft(page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
    });
  };

  await test.step("should render the “home” page", async () => {
    await page.goto("/");
    await assert("should-render-the-home-page");
  });

  await test.step("should render the “articles” page", async () => {
    await page.getByRole("link", { name: "Articles" }).click();
    await assert("should-render-the-articles-page");
  });

  await test.step("should render the “article” page", async () => {
    await page.getByRole("searchbox", { name: "Search" }).fill("Published");
    await page.getByRole("button", { name: "Search" }).click();
    await page.getByLabel("View article “Published article”").click();
    await assert("should-render-the-article-page");
  });

  await test.step("should render the “contact” page", async () => {
    await page.getByRole("link", { name: "Contact" }).click();
    await assert("should-render-the-contact-page");
  });

  await test.step("should send the contact", async () => {
    await page.getByLabel("Email *").fill("test@example.com");
    await page.getByLabel("Name *").fill("Test");
    await page.getByLabel("Subject *").fill("Lorem ipsum dolor.");
    await page.getByLabel("Text *").fill("Lorem ipsum dolor sit amet consectetur.");
    await page.getByRole("button", { name: "Send" }).click();
    await assert("should-send-the-contact");
  });

  await test.step("should render the “sign in” page", async () => {
    await page.getByRole("link", { name: "Sign in" }).click();
    await assert("should-render-the-sign-in-page");
  });

  await test.step("should sign in the user", async () => {
    await page.getByLabel("Email *").fill("test@example.com");
    await page.getByLabel("Password *").fill("P@ssw0rd");
    await page.getByRole("button", { name: "Sign in" }).click();
    await assert("should-sign-in-the-user");
  });

  await test.step("should render the “your home” page", async () => {
    await page.getByText("Your account").click();
    await page.getByRole("link", { name: "Your home" }).click();
    await assert("should-render-the-your-home-page");
  });

  await test.step("should render the “your articles” page", async () => {
    await page.getByText("Your account").click();
    await page.getByRole("link", { name: "Your articles" }).click();
    await assert("should-render-the-your-articles-page");
  });

  await test.step("should render the “create an article” page", async () => {
    await page.getByText("Your account").click();
    await page.getByRole("link", { name: "Create an article" }).click();
    await assert("should-render-the-create-an-article-page");
  });

  await test.step("should create an article of the user", async () => {
    await page.getByLabel("Name *").fill(`E2E (UI-${browserName})`);
    await page.getByLabel("Description *").fill("Lorem ipsum dolor.");
    await page.getByLabel("Status").selectOption("Draft");
    await page.getByLabel("Text *").fill("Lorem ipsum dolor sit amet consectetur.");
    await page.getByLabel("Image *").setInputFiles("fixtures/poster.jpg");
    await page.getByRole("button", { name: "Create" }).click();
    await assert("should-create-an-article-of-the-user");
  });

  await test.step("should update the article of the user", async () => {
    await page.getByLabel("Name *").fill(`Updated E2E (UI-${browserName})`);
    await page.getByLabel("Description *").fill("Updated lorem ipsum dolor.");
    await page.getByLabel("Status").selectOption("Published");
    await page.getByLabel("Text *").fill("Updated lorem ipsum dolor sit amet consectetur.");
    await page.getByLabel("Image").setInputFiles("fixtures/updated-poster.jpg");
    await page.getByRole("button", { name: "Update" }).click();
    await assert("should-update-the-article-of-the-user");
  });

  await test.step("should delete the article of the user", async () => {
    await page.getByRole("button", { name: "Delete" }).click();
    await assert("should-delete-the-article-of-the-user");
  });

  await test.step("should sign out the user", async () => {
    await page.getByText("Your account").click();
    await page.getByRole("button", { name: "Sign out" }).click();
    await assert("should-sign-out-the-user");
  });
});
