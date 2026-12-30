/**
 * Copyright (c) 2026 3omdawy (Emad Ashraf)
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/**
 * Configuration for the blog
 * This file contains all configurable settings
 */

import { normalizeSiteUrl } from "./lib/site-url";

export const config = {
  // Build mode: 'standalone' or 'embeddable'
  buildMode: (process.env.BUILD_MODE || "standalone") as "standalone" | "embeddable",

  // Site information
  site: {
    name: process.env.SITE_NAME || "Tech Blog",
    description: process.env.SITE_DESCRIPTION || "Technical articles and tutorials",
    url: normalizeSiteUrl(process.env.SITE_URL),
    author: "Blog Author",
  },

  // Language and direction configuration
  // Options: 'ar' for Arabic (RTL), 'ltr' for explicit LTR, or 'default' for auto-detect per post
  language: (process.env.LANGUAGE || "default") as "ar" | "ltr" | "default",
} as const;

export default config;
