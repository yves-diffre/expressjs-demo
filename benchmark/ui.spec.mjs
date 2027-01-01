export async function ui(page, context, _events, test) {
  await test.step("should render the “home” page", async () => {
    await page.goto("/");
  });

  await test.step("should render the “articles” page", async () => {
    await page.getByRole("link", { name: "Articles" }).click();
  });

  await test.step("should render the “article” page", async () => {
    await page.getByRole("searchbox", { name: "Search" }).fill("Published");
    await page.getByRole("button", { name: "Search" }).click();
    await page.getByLabel("View article “Published article”").click();
  });

  await test.step("should render the “sign in” page", async () => {
    await page.getByRole("link", { name: "Sign in" }).click();
  });

  await test.step("should sign in the user", async () => {
    await page.getByLabel("Email *").fill("test@example.com");
    await page.getByLabel("Password *").fill("P@ssw0rd");
    await page.getByRole("button", { name: "Sign in" }).click();
  });

  await test.step("should render the “your home” page", async () => {
    await page.getByText("Your account").click();
    await page.getByRole("link", { name: "Your home" }).click();
  });

  await test.step("should render the “your articles” page", async () => {
    await page.getByText("Your account").click();
    await page.getByRole("link", { name: "Your articles" }).click();
  });

  await test.step("should render the “create an article” page", async () => {
    await page.getByText("Your account").click();
    await page.getByRole("link", { name: "Create an article" }).click();
  });

  await test.step("should create an article of the user", async () => {
    await page.getByLabel("Name *").fill(`Benchmark (UI-${context.vars.$uuid})`);
    await page.getByLabel("Description *").fill("Lorem ipsum dolor.");
    await page.getByLabel("Status").selectOption("Draft");
    await page.getByLabel("Text *").fill("Lorem ipsum dolor sit amet consectetur.");
    await page.getByLabel("Image *").setInputFiles("fixtures/poster.jpg");
    await page.getByRole("button", { name: "Create" }).click();
  });

  await test.step("should update the article of the user", async () => {
    await page.getByLabel("Name *").fill(`Updated benchmark (UI-${context.vars.$uuid})`);
    await page.getByLabel("Description *").fill("Updated lorem ipsum dolor.");
    await page.getByLabel("Status").selectOption("Published");
    await page.getByLabel("Text *").fill("Updated lorem ipsum dolor sit amet consectetur.");
    await page.getByLabel("Image").setInputFiles("fixtures/updated-poster.jpg");
    await page.getByRole("button", { name: "Update" }).click();
  });

  await test.step("should delete the article of the user", async () => {
    await page.getByRole("button", { name: "Delete" }).click();
  });

  await test.step("should sign out the user", async () => {
    await page.getByText("Your account").click();
    await page.getByRole("button", { name: "Sign out" }).click();
  });
}
