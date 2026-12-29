import { BadRequestException } from '@nestjs/common';
import type { ArticleNode, Article, Franchise } from '@gora/shared';
import { isUUID } from 'class-validator';

function invalid(code = 'INVALID_ARTICLE'): never {
  throw new BadRequestException(code);
}
function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) invalid();
  return input as Record<string, unknown>;
}
function str(input: unknown, limit: number) {
  if (typeof input !== 'string' || input.length > limit || input.includes('\0')) invalid();
  return input;
}
function integer(input: unknown, min: number, max: number) {
  if (typeof input !== 'number' || !Number.isInteger(input) || input < min || input > max)
    invalid();
  return input;
}
export function normalize(input: unknown, chapter: boolean, publish: boolean) {
  const raw = record(input);
  const images = new Set<string>();
  function image(value: unknown) {
    const key = str(value, 100);
    if (/^\/art\/franchises\/[a-z0-9-]+\.webp$/.test(key)) return key;
    if (!isUUID(key, '4')) invalid('INVALID_IMAGE');
    images.add(key);
    if (images.size > 24) invalid('TOO_MANY_IMAGES');
    return key;
  }
  const title = str(raw.title, 140).trim();
  const summary = str(raw.summary, 360).trim();
  const cover = raw.cover === '' ? '' : image(raw.cover);
  if (!title) invalid('TITLE_REQUIRED');
  if (publish && !cover) invalid('COVER_REQUIRED');
  if (!chapter) {
    const slug = str(raw.slug, 72);
    const category = raw.category;
    if ((publish || slug) && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) invalid('INVALID_SLUG');
    if (category !== 'games' && category !== 'films' && category !== 'mixed') invalid();
    return { images, value: { title, summary, cover, slug, category } satisfies Franchise };
  }
  let budget = 2200;
  let hasText = false;
  function parse(value: unknown, allowed: string[], depth = 0): ArticleNode {
    if (depth > 10 || --budget < 0) invalid('ARTICLE_TOO_LONG');
    const item = record(value);
    const type = str(item.type, 20) as ArticleNode['type'];
    if (!allowed.includes(type)) invalid();
    if (type === 'text') {
      const text = str(item.text, 50000);
      if (!text) invalid();
      if (text.trim()) hasText = true;
      const result: ArticleNode = { type, text };
      if (item.marks !== undefined) {
        if (!Array.isArray(item.marks) || item.marks.length > 5) invalid();
        result.marks = item.marks.map((m) => {
          const mark = record(m);
          if (mark.type === 'link') {
            const href = str(record(mark.attrs).href, 1600);
            let url: URL;
            try {
              url = new URL(href);
            } catch {
              invalid('INVALID_LINK');
            }
            if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password)
              invalid('INVALID_LINK');
            return { type: 'link', attrs: { href: url.href } };
          }
          if (
            mark.type !== 'bold' &&
            mark.type !== 'italic' &&
            mark.type !== 'strike' &&
            mark.type !== 'underline'
          )
            invalid();
          return { type: mark.type };
        });
      }
      return result;
    }
    if (type === 'image') {
      const attrs = record(item.attrs);
      return { type, attrs: { src: image(attrs.src), alt: str(attrs.alt ?? '', 260) } };
    }
    if (type === 'horizontalRule' || type === 'hardBreak') return { type };
    const children = item.content ?? [];
    if (!Array.isArray(children)) invalid();
    const list = type === 'bulletList' || type === 'orderedList';
    const inline = type === 'paragraph' || type === 'heading';
    const accepted = list
      ? ['listItem']
      : inline
        ? ['hardBreak', 'text']
        : [
            'paragraph',
            'heading',
            'blockquote',
            'bulletList',
            'orderedList',
            'image',
            'horizontalRule',
          ];
    const content = children.map((n) => parse(n, accepted, depth + 1));
    if (!inline && !content.length) invalid();
    if (type === 'listItem' && content[0]?.type !== 'paragraph') invalid();
    const node: ArticleNode = { type, content };
    if (type === 'heading') node.attrs = { level: integer(record(item.attrs).level, 2, 3) };
    if (type === 'orderedList')
      node.attrs = { start: integer(record(item.attrs ?? {}).start ?? 1, 1, 9999) };
    return node;
  }
  const body = parse(raw.body, ['doc']);
  if (publish && !hasText) invalid('ARTICLE_REQUIRED');
  const year = integer(raw.year, 1800, 2200);
  const position = integer(raw.position, 0, 9999);
  return { images, value: { title, summary, cover, year, position, body } satisfies Article };
}
