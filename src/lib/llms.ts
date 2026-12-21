// The text of /llms.txt. The copied README sections are shown only for the version they were checked against;
// after a newer release the file links that release's READMEs until the copy is refreshed.
export interface LlmsParts {
  checked: string;
  intro: string;
  packages: string;
  sections: Record<string, string>;
}

export function llmsText(version: string, parts: LlmsParts): string {
  const fill = (text: string) => text.replaceAll('{{version}}', version);
  const readme = (name: string) => `https://github.com/rathkit/rte/blob/v${version}/packages/${name}/README.md`;
  const sections =
    version === parts.checked
      ? Object.entries(parts.sections).map(([name, text]) => `### @rathkit/${name}\n\n${text}`)
      : [Object.keys(parts.sections).map((name) => `- [@rathkit/${name}](${readme(name)})`).join('\n')];
  return [
    '# Rathkit',
    '> Libraries and tools built from scratch, with no runtime dependencies. This file covers RTE, the rich text editor.',
    'Site and docs: https://rathkit.com/docs/rte/',
    '## RTE',
    fill(parts.intro),
    '## Which package to start from',
    fill(parts.packages),
    '## Moving to RTE',
    [
      'To replace a form field, follow https://rathkit.com/docs/rte/migrate/.',
      'To keep calling the settings and methods of another editor while a page moves over, there are sixteen `@rathkit/rte-compat-*` packages: https://rathkit.com/docs/rte/compat-packages/.',
      'To try the editor: https://rathkit.com/kit/rte/playground/ and https://rathkit.com/docs/rte/starters/.',
    ].join('\n'),
    '## Using with a coding agent',
    ...sections,
  ].join('\n\n') + '\n';
}
