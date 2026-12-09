import fs from 'node:fs';
import path from 'node:path';
import {
  exportAllPublicPages,
  validateExportCompleteness,
  type PageMigrationExport,
} from '../src/lib/migration-export';
import {
  renderMigrationReadme,
  renderPerPagePromptFile,
  renderPromptsCatalog,
} from '../src/lib/migration-prompts';

interface CliOptions {
  outDir: string;
  appDir: string;
  check: boolean;
  clean: boolean;
}

function normalizeLf(text: string): string {
  return text.replace(/\r\n/g, '\n');
}

function compareLex(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function parseCliArgs(argv: readonly string[]): CliOptions {
  const options: CliOptions = {
    outDir: 'docs/migracion',
    appDir: 'src/app',
    check: false,
    clean: true,
  };

  const tokens = argv.filter((arg) => arg !== '--');

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];

    if (token === '--check') {
      options.check = true;
      continue;
    }

    if (token === '--no-clean') {
      options.clean = false;
      continue;
    }

    if (token === '--out' || token === '--app-dir') {
      const next = tokens[i + 1];
      if (!next || next.trim().length === 0 || next.startsWith('-')) {
        throw new Error(`Missing or empty value for flag "${token}"`);
      }
      if (token === '--out') {
        options.outDir = next;
      } else {
        options.appDir = next;
      }
      i += 1;
      continue;
    }

    if (token.startsWith('--out=')) {
      const value = token.slice('--out='.length);
      if (value.trim().length === 0) {
        throw new Error('Missing or empty value for flag "--out="');
      }
      options.outDir = value;
      continue;
    }

    if (token.startsWith('--app-dir=')) {
      const value = token.slice('--app-dir='.length);
      if (value.trim().length === 0) {
        throw new Error('Missing or empty value for flag "--app-dir="');
      }
      options.appDir = value;
      continue;
    }

    if (token.startsWith('-')) {
      throw new Error(`Unknown CLI flag "${token}"`);
    }

    throw new Error(`Unexpected positional argument "${token}"`);
  }

  return options;
}

function buildExpectedFilesMap(
  exports: readonly PageMigrationExport[],
): Map<string, string> {
  const files = new Map<string, string>();

  const setFile = (relPath: string, content: string): void => {
    if (files.has(relPath)) {
      throw new Error(`Duplicate generated output path "${relPath}"`);
    }
    files.set(relPath, normalizeLf(content));
  };

  for (const pageExport of exports) {
    setFile(
      `${pageExport.slug}.json`,
      `${JSON.stringify(pageExport, null, 2)}\n`,
    );
  }

  setFile('README.md', renderMigrationReadme(exports));
  setFile('PROMPTS.md', renderPromptsCatalog(exports));

  for (const pageExport of exports) {
    setFile(`prompts/${pageExport.slug}.md`, renderPerPagePromptFile(pageExport));
  }

  return files;
}

function findStaleFiles(
  outDirAbs: string,
  exports: readonly PageMigrationExport[],
): string[] {
  const outStat = fs.statSync(outDirAbs, { throwIfNoEntry: false });
  if (!outStat) {
    return [];
  }
  if (!outStat.isDirectory()) {
    throw new Error(`Output path exists and is not a directory: "${outDirAbs}"`);
  }

  const expectedRootJson = new Set(exports.map((exp) => `${exp.slug}.json`));
  const expectedRootMd = new Set(['README.md', 'PROMPTS.md']);
  const expectedPromptsMd = new Set(exports.map((exp) => `${exp.slug}.md`));
  const stale: string[] = [];

  for (const entry of fs.readdirSync(outDirAbs, { withFileTypes: true })) {
    if (!entry.isFile()) {
      continue;
    }
    if (entry.name.endsWith('.json') && !expectedRootJson.has(entry.name)) {
      stale.push(entry.name);
      continue;
    }
    if (entry.name.endsWith('.md') && !expectedRootMd.has(entry.name)) {
      stale.push(entry.name);
    }
  }

  const promptsDirAbs = path.join(outDirAbs, 'prompts');
  const promptsStat = fs.statSync(promptsDirAbs, { throwIfNoEntry: false });
  if (promptsStat?.isDirectory()) {
    for (const entry of fs.readdirSync(promptsDirAbs, { withFileTypes: true })) {
      if (!entry.isFile()) {
        continue;
      }
      if (entry.name.endsWith('.md') && !expectedPromptsMd.has(entry.name)) {
        stale.push(`prompts/${entry.name}`);
      }
    }
  }

  return stale.sort(compareLex);
}

function verifyAgainstDisk(
  outDirAbs: string,
  expectedFiles: Map<string, string>,
  staleFiles: readonly string[],
  checkStale: boolean,
): { missing: string[]; drifted: string[]; stale: string[] } {
  const missing: string[] = [];
  const drifted: string[] = [];

  const sortedPaths = Array.from(expectedFiles.keys()).sort(compareLex);
  for (const relPath of sortedPaths) {
    const expectedContent = expectedFiles.get(relPath);
    if (expectedContent === undefined) {
      continue;
    }
    const targetAbs = path.join(outDirAbs, relPath);
    const stat = fs.statSync(targetAbs, { throwIfNoEntry: false });
    if (!stat?.isFile()) {
      missing.push(relPath);
      continue;
    }
    const actualBuffer = fs.readFileSync(targetAbs);
    const expectedBuffer = Buffer.from(expectedContent, 'utf8');
    if (!actualBuffer.equals(expectedBuffer)) {
      drifted.push(relPath);
    }
  }

  return {
    missing,
    drifted,
    stale: checkStale ? [...staleFiles] : [],
  };
}

function run(): void {
  const cli = parseCliArgs(process.argv.slice(2));
  const repoRoot = process.cwd();
  const outDirAbs = path.resolve(repoRoot, cli.outDir);

  const exports = exportAllPublicPages({
    repoRoot,
    appDir: cli.appDir,
    outDir: cli.outDir,
  });

  for (const pageExport of exports) {
    validateExportCompleteness(pageExport);
  }

  const expectedFiles = buildExpectedFilesMap(exports);
  const staleFiles = cli.clean ? findStaleFiles(outDirAbs, exports) : [];

  if (cli.check) {
    const diff = verifyAgainstDisk(
      outDirAbs,
      expectedFiles,
      staleFiles,
      cli.clean,
    );

    if (
      diff.missing.length > 0 ||
      diff.drifted.length > 0 ||
      diff.stale.length > 0
    ) {
      console.error(
        `Migration export check failed for "${cli.outDir}" (${exports.length} public pages):`,
      );
      if (diff.missing.length > 0) {
        console.error(`  Missing (${diff.missing.length}): ${diff.missing.join(', ')}`);
      }
      if (diff.drifted.length > 0) {
        console.error(
          `  Out-of-date (${diff.drifted.length}): ${diff.drifted.join(', ')}`,
        );
      }
      if (diff.stale.length > 0) {
        console.error(`  Stale (${diff.stale.length}): ${diff.stale.join(', ')}`);
      }
      process.exitCode = 1;
      return;
    }

    console.log(
      `OK: ${expectedFiles.size} migration files verified in "${cli.outDir}" (${exports.length} public pages, 0 stale).`,
    );
    return;
  }

  const outStat = fs.statSync(outDirAbs, { throwIfNoEntry: false });
  if (outStat && !outStat.isDirectory()) {
    throw new Error(`Output path exists and is not a directory: "${outDirAbs}"`);
  }

  const promptsDirAbs = path.join(outDirAbs, 'prompts');
  fs.mkdirSync(outDirAbs, { recursive: true });
  fs.mkdirSync(promptsDirAbs, { recursive: true });

  const sortedPaths = Array.from(expectedFiles.keys()).sort(compareLex);
  for (const relPath of sortedPaths) {
    const content = expectedFiles.get(relPath);
    if (content === undefined) {
      continue;
    }
    const targetAbs = path.join(outDirAbs, relPath);
    fs.writeFileSync(targetAbs, Buffer.from(content, 'utf8'));
  }

  if (cli.clean) {
    for (const staleRel of staleFiles) {
      fs.unlinkSync(path.join(outDirAbs, staleRel));
    }
  }

  console.log(
    `Exported ${exports.length} public pages (${expectedFiles.size} files written, ${staleFiles.length} stale removed) to "${cli.outDir}".`,
  );
}

try {
  run();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
}
