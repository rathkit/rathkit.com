// The text of /llms.txt. The copied README sections are shown only for the version they were checked against;
// after a newer release the file links that release's READMEs until the copy is refreshed.
export interface LlmsParts {
  checked: string;
  intro: string;
  packages: string;
  sections: Record<string, string>;
}

/** Where to read about Pack. Repository links go to the published release, not to main. */
export function packLinks(version: string): string {
  const repo = `https://github.com/rathkit/pack/blob/v${version}`;
  return [
    `Pack is a JavaScript, TypeScript and CSS bundler written in Rust, with no dependencies. It is in beta: \`${version}\`. Its command is \`rkp\`.`,
    'Install with `@next`: the `latest` tag is a placeholder, not a release.',
    '```sh\nnpm install --save-dev @rathkit/pack@next\n```',
    [
      `- [Guide for coding agents](${repo}/npm/pack/AGENTS.md): setting up each kind of project, and what differs from other bundlers. It is also in the npm package`,
      '- [Quick start](https://rathkit.com/docs/pack/quick-start/): install, bundle a file, build a page, run the development server',
      '- [Options](https://rathkit.com/docs/pack/options/): the options by topic, with the commands that were run to check them',
      `- [Every option](${repo}/docs/options.md): the full list, also printed by \`rkp bundle --help\``,
      '- [Plugins](https://rathkit.com/docs/pack/plugins/): each kind of plugin, working',
      `- [Migration guides](${repo}/docs/migrate/README.md): moving a project to Pack; \`rkp migrate\` prints the commands for it`,
      `- [Examples](https://github.com/rathkit/pack/tree/v${version}/examples): whole projects to copy`,
    ].join('\n'),
  ].join('\n\n');
}

export function llmsText(version: string, parts: LlmsParts, pack: string): string {
  const fill = (text: string) => text.replaceAll('{{version}}', version);
  const readme = (name: string) => `https://github.com/rathkit/rte/blob/v${version}/packages/${name}/README.md`;
  const sections =
    version === parts.checked
      ? Object.entries(parts.sections).map(([name, text]) => `### @rathkit/${name}\n\n${text}`)
      : [Object.keys(parts.sections).map((name) => `- [@rathkit/${name}](${readme(name)})`).join('\n')];
  return [
    '# Rathkit',
    '> Libraries and tools built from scratch, with no runtime dependencies. This file covers RTE, the rich text editor, and Pack, the bundler.',
    'Docs: https://rathkit.com/docs/rte/ and https://rathkit.com/docs/pack/',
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
    '## Pack',
    packLinks(pack),
  ].join('\n\n') + '\n';
}
