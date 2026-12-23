import { expect, test } from "@playwright/test";

test.describe("Route: /", () => {
  const route = ".";

  test.describe("Page response", () => {
    test("loads successfully", async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);
    });
  });

  test.describe("Headings", () => {
    test("renders the page title", async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);

      await expect(page.getByRole("heading", { level: 1, name: /^MDTG$/ })).toBeVisible();
    });
  });
});

test.describe("Route: docs/intro", () => {
  const route = "docs/intro";

  test.describe("Page response", () => {
    test("loads successfully", async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);
    });
  });

  test.describe("Headings", () => {
    test("renders the documented section headings", async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);

      await expect(page.getByRole("heading", { level: 1, name: /^MDTG/ })).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: /^Install/ })).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: /^Quick start/ })).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: /^Documentation/ })).toBeVisible();
    });
  });
});

test.describe("Route: docs/api/date-api", () => {
  const route = "docs/api/date-api";

  test.describe("Page response", () => {
    test("loads successfully", async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);
    });
  });

  test.describe("Headings", () => {
    test("renders the API headings", async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);

      await expect(page.getByRole("heading", { level: 1, name: /^Date API/ })).toBeVisible();
      await expect(
        page.getByRole("heading", {
          level: 2,
          name: /^formatMDTG\(date, options\)/,
        }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", {
          level: 2,
          name: /^parseMDTG\(value, options\)/,
        }),
      ).toBeVisible();
    });
  });
});

test.describe("Route: docs/api/temporal-api", () => {
  const route = "docs/api/temporal-api";

  test.describe("Page response", () => {
    test("loads successfully", async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);
    });
  });

  test.describe("Headings", () => {
    test("renders the Temporal API headings", async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);

      await expect(page.getByRole("heading", { level: 1, name: /^Temporal API/ })).toBeVisible();
      await expect(
        page.getByRole("heading", {
          level: 2,
          name: /^formatTemporalMDTG\(value, options\)/,
        }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", {
          level: 2,
          name: /^parseTemporalMDTG\(value, options\)/,
        }),
      ).toBeVisible();
    });
  });
});

test.describe("Route: docs/api/format-checks", () => {
  const route = "docs/api/format-checks";

  test.describe("Page response", () => {
    test("loads successfully", async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);
    });
  });

  test.describe("Headings", () => {
    test("renders the page title", async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);

      await expect(page.getByRole("heading", { level: 1, name: /^Format checks/ })).toBeVisible();
    });
  });
});

test.describe("Styling", () => {
  test.describe("Colors", () => {
    test("cycles between Light, High Contrast Light, Dark and High Contrast Dark themes", async ({
      page,
    }) => {
      await page.goto("docs/intro");
      await page.evaluate(() => localStorage.removeItem("mdtg-docs-theme"));
      await page.reload();

      await page.getByRole("button", { name: /Theme: Light/ }).click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      await expect(page.locator("html")).toHaveAttribute("data-mdtg-theme", "high-contrast");

      const highContrastLight = await page.locator("html").evaluate((element) => {
        const styles = getComputedStyle(element);
        return {
          background: styles.getPropertyValue("--ifm-background-color").trim(),
          primary: styles.getPropertyValue("--ifm-color-primary").trim(),
        };
      });
      expect(highContrastLight).toEqual({ background: "#fff", primary: "#0349b4" });

      await page.getByRole("button", { name: /Theme: High Contrast \(Light\)/ }).click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(page.locator("html")).not.toHaveAttribute("data-mdtg-theme");

      await page.getByRole("button", { name: /Theme: Dark/ }).click();
      await expect(page.locator("html")).toHaveAttribute("data-mdtg-theme", "high-contrast");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

      const darkPalette = await page.locator("html").evaluate((element) => {
        const styles = getComputedStyle(element);

        return {
          background: styles.getPropertyValue("--ifm-background-color").trim(),
          dark: styles.getPropertyValue("--ifm-color-primary-dark").trim(),
          darker: styles.getPropertyValue("--ifm-color-primary-darker").trim(),
          darkest: styles.getPropertyValue("--ifm-color-primary-darkest").trim(),
          foreground: styles.getPropertyValue("--ifm-font-color-base").trim(),
          light: styles.getPropertyValue("--ifm-color-primary-light").trim(),
          lighter: styles.getPropertyValue("--ifm-color-primary-lighter").trim(),
          lightest: styles.getPropertyValue("--ifm-color-primary-lightest").trim(),
          link: styles.getPropertyValue("--ifm-link-color").trim(),
          primary: styles.getPropertyValue("--ifm-color-primary").trim(),
          surface: styles.getPropertyValue("--ifm-background-surface-color").trim(),
        };
      });

      expect(darkPalette).toEqual({
        background: "#0a0c10",
        dark: "#409eff",
        darker: "#1f6feb",
        darkest: "#1168d3",
        foreground: "#f0f3f6",
        light: "#91cbff",
        lighter: "#b6d8ff",
        lightest: "#dbeeff",
        link: "#71b7ff",
        primary: "#71b7ff",
        surface: "#151b23",
      });
      await expect(
        page.getByRole("link", {
          exact: true,
          name: "military date-time groups",
        }),
      ).toHaveCSS("color", "rgb(113, 183, 255)");

      await page.getByRole("button", { name: /Theme: High Contrast \(Dark\)/ }).click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      await expect(page.locator("html")).not.toHaveAttribute("data-mdtg-theme");
    });

    test("uses the High Contrast light palette", async ({ page }) => {
      await page.goto("docs/intro");
      await page.locator("html").evaluate((element) => {
        element.setAttribute("data-theme", "light");
        element.setAttribute("data-mdtg-theme", "high-contrast");
      });

      const palette = await page.locator("html").evaluate((element) => {
        const styles = getComputedStyle(element);

        return {
          background: styles.getPropertyValue("--ifm-background-color").trim(),
          dark: styles.getPropertyValue("--ifm-color-primary-dark").trim(),
          darker: styles.getPropertyValue("--ifm-color-primary-darker").trim(),
          darkest: styles.getPropertyValue("--ifm-color-primary-darkest").trim(),
          foreground: styles.getPropertyValue("--ifm-font-color-base").trim(),
          light: styles.getPropertyValue("--ifm-color-primary-light").trim(),
          lighter: styles.getPropertyValue("--ifm-color-primary-lighter").trim(),
          lightest: styles.getPropertyValue("--ifm-color-primary-lightest").trim(),
          link: styles.getPropertyValue("--ifm-link-color").trim(),
          primary: styles.getPropertyValue("--ifm-color-primary").trim(),
          surface: styles.getPropertyValue("--ifm-background-surface-color").trim(),
        };
      });

      expect(palette).toEqual({
        background: "#fff",
        dark: "#023b95",
        darker: "#022f75",
        darkest: "#022363",
        foreground: "#0a0c10",
        light: "#0969da",
        lighter: "#1f6feb",
        lightest: "#54aeff",
        link: "#0349b4",
        primary: "#0349b4",
        surface: "#f6f8fa",
      });
      await expect(
        page.getByRole("link", {
          exact: true,
          name: "military date-time groups",
        }),
      ).toHaveCSS("color", "rgb(3, 73, 180)");
    });

    test.describe("Light mode", () => {
      test("uses the configured green primary palette", async ({ page }) => {
        await page.emulateMedia({ colorScheme: "light" });
        await page.goto("docs/intro");

        const palette = await page.locator("html").evaluate((element) => {
          const styles = getComputedStyle(element);

          return {
            dark: styles.getPropertyValue("--ifm-color-primary-dark").trim(),
            darker: styles.getPropertyValue("--ifm-color-primary-darker").trim(),
            darkest: styles.getPropertyValue("--ifm-color-primary-darkest").trim(),
            light: styles.getPropertyValue("--ifm-color-primary-light").trim(),
            lighter: styles.getPropertyValue("--ifm-color-primary-lighter").trim(),
            lightest: styles.getPropertyValue("--ifm-color-primary-lightest").trim(),
            primary: styles.getPropertyValue("--ifm-color-primary").trim(),
          };
        });

        expect(palette).toEqual({
          dark: "#29784c",
          darker: "#277148",
          darkest: "#205d3b",
          light: "#33925d",
          lighter: "#359962",
          lightest: "#3cad6e",
          primary: "#2e8555",
        });
        await expect(
          page.getByRole("link", {
            exact: true,
            name: "military date-time groups",
          }),
        ).toHaveCSS("color", "rgb(46, 133, 85)");
      });
    });

    test.describe("Dark mode", () => {
      test("uses the configured teal primary palette", async ({ page }) => {
        await page.emulateMedia({ colorScheme: "dark" });
        await page.goto("docs/intro");

        const palette = await page.locator("html").evaluate((element) => {
          const styles = getComputedStyle(element);

          return {
            dark: styles.getPropertyValue("--ifm-color-primary-dark").trim(),
            darker: styles.getPropertyValue("--ifm-color-primary-darker").trim(),
            darkest: styles.getPropertyValue("--ifm-color-primary-darkest").trim(),
            light: styles.getPropertyValue("--ifm-color-primary-light").trim(),
            lighter: styles.getPropertyValue("--ifm-color-primary-lighter").trim(),
            lightest: styles.getPropertyValue("--ifm-color-primary-lightest").trim(),
            primary: styles.getPropertyValue("--ifm-color-primary").trim(),
          };
        });

        expect(palette).toEqual({
          dark: "#21af90",
          darker: "#1fa588",
          darkest: "#1a8870",
          light: "#29d5b0",
          lighter: "#32d8b4",
          lightest: "#4fddbf",
          primary: "#25c2a0",
        });
        await expect(
          page.getByRole("link", {
            exact: true,
            name: "military date-time groups",
          }),
        ).toHaveCSS("color", "rgb(37, 194, 160)");
      });
    });
  });
});
