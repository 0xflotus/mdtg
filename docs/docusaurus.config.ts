import type * as Preset from "@docusaurus/preset-classic";
import type { Config } from "@docusaurus/types";
import { themes as prismThemes } from "prism-react-renderer";

const config: Config = {
  baseUrl: "/mdtg/",
  future: {
    v4: true,
  },
  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: "throw",
    },
  },
  onBrokenLinks: "throw",
  organizationName: "0xflotus",

  presets: [
    [
      "classic",
      {
        blog: false,
        docs: {
          editUrl: "https://github.com/0xflotus/mdtg/tree/main/docs/docs/",
          sidebarPath: "./sidebars.ts",
        },
        theme: {
          customCss: "./src/css/custom.css",
        },
      } satisfies Preset.Options,
    ],
  ],
  projectName: "mdtg",
  tagline: "Convert dates to and from military date-time groups.",

  themeConfig: {
    colorMode: {
      defaultMode: "light",
      disableSwitch: true,
      respectPrefersColorScheme: false,
    },
    footer: {
      copyright: `Copyright © ${new Date().getFullYear()} 0xflotus. Built with Docusaurus.`,
      links: [
        {
          items: [
            {
              label: "Getting started",
              to: "/docs/intro",
            },
          ],
          title: "Documentation",
        },
        {
          items: [
            {
              href: "https://github.com/0xflotus/mdtg",
              label: "GitHub",
            },
          ],
          title: "Project",
        },
      ],
      style: "dark",
    },
    navbar: {
      items: [
        {
          label: "Documentation",
          position: "left",
          sidebarId: "docsSidebar",
          type: "docSidebar",
        },
        {
          href: "https://github.com/0xflotus/mdtg",
          label: "GitHub",
          position: "right",
        },
        {
          position: "right",
          type: "custom-highContrastTheme",
        },
      ],
      title: "MDTG",
    },
    prism: {
      darkTheme: prismThemes.dracula,
      theme: prismThemes.github,
    },
  } satisfies Preset.ThemeConfig,
  title: "MDTG",
  url: "https://0xflotus.github.io",
};

export default config;
