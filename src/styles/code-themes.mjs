// The code colors of the docs: ink for names, cyan for keywords and types, green for strings, gray for comments.
const theme = (name, type, c) => ({
  name,
  type,
  colors: { 'editor.background': c.bg, 'editor.foreground': c.fg },
  settings: [
    { settings: { background: c.bg, foreground: c.fg } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.muted } },
    { scope: ['string', 'markup.inline.raw', 'markup.inserted', 'entity.other.attribute-name'], settings: { foreground: c.green } },
    { scope: ['keyword', 'storage', 'entity.name.type', 'support.type', 'support.class', 'entity.name.tag', 'markup.heading'], settings: { foreground: c.cyan } },
    { scope: ['constant', 'variable.language', 'support.constant'], settings: { foreground: c.soft } },
    { scope: ['string punctuation', 'keyword.operator', 'punctuation'], settings: { foreground: c.muted } },
  ],
});
export const codeThemes = [
  theme('rathkit-dark', 'dark', { bg: '#1C1E22', fg: '#F4F4F5', muted: '#9CA3AF', green: '#C4F82A', cyan: '#38BDF8', soft: '#BAE6FD' }),
  theme('rathkit-light', 'light', { bg: '#EAEAE6', fg: '#141517', muted: '#52525B', green: '#3F6212', cyan: '#0369A1', soft: '#0C4A6E' }),
];
