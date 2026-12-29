import { createCn } from 'cn/config';

// The type roles and art sizes (src/index.css, @theme: --text-*), so class
// merging knows `text-caption` is a font size and not a text color: without
// this, cn('text-caption', 'text-muted-foreground') kept only the color.
// qa/test-typescale.js checks this list against the stylesheet (and reads
// it as JSON, so no comments inside). The last line is the explainers'
// editorial sizes (Notion "A multiverse explainer guide").
export const TEXT_SIZES = [
  'display', 'display-sm', 'title', 'heading', 'body', 'label', 'caption',
  'card-title', 'card-title-lg', 'card-title-pop', 'card-title-ov', 'card-meta', 'card-meta-lg', 'card-meta-pop', 'card-micro',
  'tag', 'numeral', 'numeral-word', 'ticker', 'ticker-unit',
  'explainer', 'chapter', 'pullquote', 'tile', 'promo', 'feature', 'feature-half', 'banner', 'dek', 'read', 'earth', 'earth-card', 'place',
];

export const cn = createCn({ extend: { classGroups: { 'font-size': [{ text: TEXT_SIZES }] } } });
