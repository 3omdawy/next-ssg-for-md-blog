---
title: "Writing a Post in Markdown"
date: "2026-01-07"
author: "Tech Blog Team"
tags: ["markdown", "tutorial"]
category: "Tutorial"
description: "The Markdown you can use in a post, and the fields that go at the top of the file."
language: "en" # Optional: 'ar' for Arabic/RTL, 'en' for English/LTR
draft: false
---

## Start with a file

Every post is one `.md` or `.mdx` file in `content/blog`. The file name becomes the address of the post, so `writing-in-markdown.md` is published at `/blog/writing-in-markdown`.

The fields at the top of the file set the title, date, tags, category and description. Set `draft: true` to keep a post out of the published site.

## Text

You can write _italics_, **bold**, ~~strikethrough~~, `inline code` and [links](https://github.com/3omdawy/next-ssg-for-md-blog).

> Quotes stand out from the text around them.

## Lists

- Lists can be nested
  - Like this
- Task lists work too
  - [x] Create the file
  - [ ] Publish the post

## Tables

| Field         | Example                 | Required |
| ------------- | ----------------------- | -------- |
| `title`       | `"My first post"`       | Yes      |
| `date`        | `"2026-01-07"`          | Yes      |
| `tags`        | `["markdown", "guide"]` | No       |
| `seriesOrder` | `1`                     | No       |

## Code

Code blocks are highlighted by language, and a comment that starts with `#` stays out of the table of contents:

```bash
# Start the development server
npm run dev
```

## Next steps

For accordions, carousels and other components, see [UI Components Showcase](/blog/ui-components-showcase). To group posts, see [the series feature](/blog/example-series/01-getting-started).
