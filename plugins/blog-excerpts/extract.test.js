const assert = require('node:assert/strict');
const {test} = require('node:test');
const {extractExcerptFromMarkdown} = require('./extract');

test('skips frontmatter, headings, images, and code blocks to extract first paragraph', () => {
  const mdx = `---
title: Reading Importance Resampling for Global Illumination
authors: [Artichoke]
---

import Foo from './Foo';

## Abstract

![Diagram](./img.png)

Figure 1

Importance resampling 是一种样本生成技术，它可以[轻松](https://example.com)地生成样本[^1]。
第二行内容。

## 1. Introduction

更多内容。
`;

  assert.equal(
    extractExcerptFromMarkdown(mdx, 140),
    'Importance resampling 是一种样本生成技术，它可以轻松地生成样本。 第二行内容。',
  );
});

test('truncates long paragraphs with ellipsis', () => {
  const md = `## Intro

${'这是一段很长的测试文本。'.repeat(20)}
`;
  const excerpt = extractExcerptFromMarkdown(md, 40);
  assert.ok(excerpt.endsWith('…'));
  assert.ok(excerpt.length <= 41);
});
