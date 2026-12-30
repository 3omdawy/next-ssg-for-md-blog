/**
 * Copyright (c) 2026 3omdawy (Emad Ashraf)
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/** Hosting dashboards often hold a bare domain, so add the missing protocol. */
export function normalizeSiteUrl(value: string | undefined): string {
  const url = value?.trim();
  if (!url) return "http://localhost:3000";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}
