// @vitest-environment node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  buildPageMigrationExport,
  discoverPublicPages,
  exportAllPublicPages,
  extractImportSpecifiers,
  resolveLocalSpecifier,
  routeAndSlugFromPagePath,
  validateExportCompleteness,
  type PageMigrationExport,
} from '@/lib/migration-export';
import { WHATSAPP_DISPLAY } from '@/lib/commerce';

const REPO_ROOT = path.resolve(process.cwd());
const TSX_CLI_PATH = path.resolve(REPO_ROOT, 'node_modules/tsx/dist/cli.mjs');
const EXPORT_SCRIPT_PATH = path.resolve(REPO_ROOT, 'scripts/export-migration.ts');

const EXPECTED_PUBLIC_PAGES: ReadonlyArray<{
  entryFile: string;
  route: string;
  slug: string;
}> = [
  { entryFile: 'src/app/catalogo/page.tsx', route: '/catalogo', slug: 'catalogo' },
  { entryFile: 'src/app/checkout/page.tsx', route: '/checkout', slug: 'checkout' },
  { entryFile: 'src/app/condiciones/page.tsx', route: '/condiciones', slug: 'condiciones' },
  { entryFile: 'src/app/contacto/page.tsx', route: '/contacto', slug: 'contacto' },
  { entryFile: 'src/app/cuenta/page.tsx', route: '/cuenta', slug: 'cuenta' },
  { entryFile: 'src/app/login/page.tsx', route: '/login', slug: 'login' },
  { entryFile: 'src/app/og-image/page.tsx', route: '/og-image', slug: 'og-image' },
  { entryFile: 'src/app/page.tsx', route: '/', slug: 'home' },
  { entryFile: 'src/app/privacidad/page.tsx', route: '/privacidad', slug: 'privacidad' },
  {
    entryFile: 'src/app/producto/[slug]/page.tsx',
    route: '/producto/[slug]',
    slug: 'producto-slug',
  },
  {
    entryFile: 'src/app/recuperar-contrasena/page.tsx',
    route: '/recuperar-contrasena',
    slug: 'recuperar-contrasena',
  },
  { entryFile: 'src/app/registro/page.tsx', route: '/registro', slug: 'registro' },
  {
    entryFile: 'src/app/restablecer-contrasena/page.tsx',
    route: '/restablecer-contrasena',
    slug: 'restablecer-contrasena',
  },
  {
    entryFile: 'src/app/sorteo/bases/page.tsx',
    route: '/sorteo/bases',
    slug: 'sorteo-bases',
  },
  { entryFile: 'src/app/sorteo/page.tsx', route: '/sorteo', slug: 'sorteo' },
];

const EXPECTED_16_AGENTS = [
  'design-md',
  'enhance-prompt',
  'react-vite-dashboard',
  'remotion',
  'shadcn-ui',
  'site-md',
  'stitch-loop',
  'stitch::code-to-design',
  'stitch::extract-design-md',
  'stitch::extract-static-html',
  'stitch::generate-design',
  'stitch::manage-design-system',
  'stitch::react-components',
  'stitch::react-native',
  'stitch::upload-to-stitch',
  'taste-design',
] as const;

const createdTempDirs: string[] = [];

function createTempRepo(files: Record<string, string>): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'goltex-migration-test-'));
  createdTempDirs.push(root);

  for (const [relPath, content] of Object.entries(files)) {
    const absPath = path.join(root, relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, 'utf8');
  }

  return root;
}

function runExportCli(
  cwd: string,
  args: readonly string[],
): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync(
    process.execPath,
    [TSX_CLI_PATH, EXPORT_SCRIPT_PATH, ...args],
    {
      cwd,
      encoding: 'utf8',
    },
  );
  return {
    status: result.status,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
  };
}

function isLocalSpecifierSyntax(specifier: string): boolean {
  return (
    specifier.startsWith('@/') ||
    specifier === '.' ||
    specifier === '..' ||
    specifier.startsWith('./') ||
    specifier.startsWith('../')
  );
}

afterEach(() => {
  while (createdTempDirs.length > 0) {
    const dir = createdTempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('migration-export.ts — fixture unit tests', () => {
  it('handles mutual import cycles (A <-> B) without infinite recursion', () => {
    const repo = createTempRepo({
      'src/app/layout.tsx': 'export default function Layout({ children }: { children: unknown }) { return children; }\n',
      'src/app/page.tsx': "import { a } from '@/lib/a';\nexport default function Page() { return a; }\n",
      'src/lib/a.ts': "import { b } from './b';\nexport const a = () => b;\n",
      'src/lib/b.ts': "import { a } from './a';\nexport const b = () => a;\n",
    });

    const exported = buildPageMigrationExport('src/app/page.tsx', { repoRoot: repo });
    validateExportCompleteness(exported);

    const filePaths = exported.files.map((f) => f.path);
    expect(filePaths).toContain('src/lib/a.ts');
    expect(filePaths).toContain('src/lib/b.ts');
    expect(filePaths.filter((p) => p === 'src/lib/a.ts')).toHaveLength(1);
    expect(filePaths.filter((p) => p === 'src/lib/b.ts')).toHaveLength(1);
    expect(exported.dependencyGraph['src/lib/a.ts']).toEqual(['src/lib/b.ts']);
    expect(exported.dependencyGraph['src/lib/b.ts']).toEqual(['src/lib/a.ts']);
  });

  it('extracts and resolves dynamic import(), ImportTypeNode, ImportEqualsDeclaration, export-from, and barrel index.ts', () => {
    const repo = createTempRepo({
      'src/app/page.tsx': [
        "import { barrelVal } from '@/lib/barrel';",
        "import type { BarrelType } from '@/lib/barrel';",
        "import eqMod = require('../lib/equals-target');",
        "type InlineType = import('../lib/import-type-target').TargetShape;",
        "const loadLit = () => import('../lib/dyn-literal');",
        'const loadTpl = () => import(`../lib/dyn-template`);',
        'export type { BarrelType, InlineType };',
        'export { barrelVal, eqMod, loadLit, loadTpl };',
        'export default function Page() { return null; }',
      ].join('\n'),
      'src/lib/barrel/index.ts': [
        "export { barrelVal } from './leaf';",
        "export type { BarrelType } from './types';",
      ].join('\n'),
      'src/lib/barrel/leaf.ts': 'export const barrelVal = 42;\n',
      'src/lib/barrel/types.ts': 'export interface BarrelType { id: string; }\n',
      'src/lib/equals-target.ts': 'export const eq = true;\n',
      'src/lib/import-type-target.ts': 'export interface TargetShape { ok: boolean; }\n',
      'src/lib/dyn-literal.ts': 'export const lit = 1;\n',
      'src/lib/dyn-template.ts': 'export const tpl = 2;\n',
    });

    const exported = buildPageMigrationExport('src/app/page.tsx', { repoRoot: repo });
    validateExportCompleteness(exported);

    const entry = exported.files.find((f) => f.path === 'src/app/page.tsx');
    expect(entry).toBeDefined();
    expect(entry?.localImports).toEqual(
      expect.arrayContaining([
        {
          specifier: '@/lib/barrel',
          resolvedPath: 'src/lib/barrel/index.ts',
          kind: 'import',
        },
        {
          specifier: '@/lib/barrel',
          resolvedPath: 'src/lib/barrel/index.ts',
          kind: 'import-type',
        },
        {
          specifier: '../lib/equals-target',
          resolvedPath: 'src/lib/equals-target.ts',
          kind: 'import-equals',
        },
        {
          specifier: '../lib/import-type-target',
          resolvedPath: 'src/lib/import-type-target.ts',
          kind: 'import-type',
        },
        {
          specifier: '../lib/dyn-literal',
          resolvedPath: 'src/lib/dyn-literal.ts',
          kind: 'dynamic-import',
        },
        {
          specifier: '../lib/dyn-template',
          resolvedPath: 'src/lib/dyn-template.ts',
          kind: 'dynamic-import',
        },
      ]),
    );

    const allPaths = exported.files.map((f) => f.path);
    expect(allPaths).toEqual(
      expect.arrayContaining([
        'src/lib/barrel/index.ts',
        'src/lib/barrel/leaf.ts',
        'src/lib/barrel/types.ts',
        'src/lib/equals-target.ts',
        'src/lib/import-type-target.ts',
        'src/lib/dyn-literal.ts',
        'src/lib/dyn-template.ts',
      ]),
    );
  });

  it('supports .js/.jsx to .ts/.tsx fallback and .d.ts probing', () => {
    const repo = createTempRepo({
      'src/app/page.tsx': [
        "import { tsFn } from '../lib/ts-mod.js';",
        "import { TsxComp } from '../components/TsxComp.js';",
        "import { JsxToTsx } from '../components/JsxToTsx.jsx';",
        "import type { AmbientDto } from '../types/ambient';",
        'export type { AmbientDto };',
        'export { tsFn, TsxComp, JsxToTsx };',
        'export default function Page() { return null; }',
      ].join('\n'),
      'src/lib/ts-mod.ts': 'export const tsFn = () => "ts";\n',
      'src/components/TsxComp.tsx': 'export function TsxComp() { return null; }\n',
      'src/components/JsxToTsx.tsx': 'export function JsxToTsx() { return null; }\n',
      'src/types/ambient.d.ts': 'export interface AmbientDto { code: string; }\n',
    });

    const exported = buildPageMigrationExport('src/app/page.tsx', { repoRoot: repo });
    validateExportCompleteness(exported);

    const allPaths = exported.files.map((f) => f.path);
    expect(allPaths).toEqual(
      expect.arrayContaining([
        'src/lib/ts-mod.ts',
        'src/components/TsxComp.tsx',
        'src/components/JsxToTsx.tsx',
        'src/types/ambient.d.ts',
      ]),
    );
  });

  it('handles CSS comment stripping, single-quoted @import, url() @import, bare-relative @import, and external @import', () => {
    const repo = createTempRepo({
      'src/app/layout.tsx': "import './globals.css';\nexport default function Layout({ children }: { children: unknown }) { return children; }\n",
      'src/app/page.tsx': 'export default function Page() { return null; }\n',
      'src/app/globals.css': [
        '/* @import "./does-not-exist-commented.css"; */',
        '/* multi-line',
        '   @import url("./also-commented.css"); */',
        '@import "tailwindcss";',
        "@import './single-quoted.css';",
        "@import url('./url-single.css');",
        '@import url("./url-double.css");',
        '@import url(./url-unquoted.css);',
        '@import "bare-local.css";',
        'body { color: #f5f9ff; }',
      ].join('\n'),
      'src/app/single-quoted.css': '.a { color: red; }\n',
      'src/app/url-single.css': '.b { color: blue; }\n',
      'src/app/url-double.css': '.c { color: green; }\n',
      'src/app/url-unquoted.css': '.d { color: yellow; }\n',
      'src/app/bare-local.css': '.e { color: white; }\n',
    });

    const cssContent = fs.readFileSync(path.join(repo, 'src/app/globals.css'), 'utf8');
    const specs = extractImportSpecifiers('src/app/globals.css', cssContent);
    expect(specs.map((s) => s.specifier)).toEqual([
      'tailwindcss',
      './single-quoted.css',
      './url-single.css',
      './url-double.css',
      './url-unquoted.css',
      'bare-local.css',
    ]);

    const exported = buildPageMigrationExport('src/app/page.tsx', { repoRoot: repo });
    validateExportCompleteness(exported);

    const allPaths = exported.files.map((f) => f.path);
    expect(allPaths).toEqual(
      expect.arrayContaining([
        'src/app/globals.css',
        'src/app/single-quoted.css',
        'src/app/url-single.css',
        'src/app/url-double.css',
        'src/app/url-unquoted.css',
        'src/app/bare-local.css',
      ]),
    );
    expect(exported.externalDependencies).toEqual(['tailwindcss']);
    const globalsFile = exported.files.find((f) => f.path === 'src/app/globals.css');
    expect(globalsFile?.externalImports).toEqual(['tailwindcss']);
  });

  it('rejects filename case mismatches on Windows/case-insensitive filesystems', () => {
    const repo = createTempRepo({
      'src/app/page.tsx': "import { Item } from '@/components/realcase';\nexport default function Page() { return Item; }\n",
      'src/components/RealCase.tsx': 'export const Item = 1;\n',
    });

    expect(() =>
      resolveLocalSpecifier(
        path.join(repo, 'src/app/page.tsx'),
        '@/components/realcase',
        repo,
      ),
    ).toThrow(/case mismatch|unresolved local import/i);

    if (process.platform === 'win32') {
      expect(() =>
        buildPageMigrationExport('src/app/page.tsx', { repoRoot: repo }),
      ).toThrow(/Case mismatch/i);
    }
  });

  it('handles route groups, (internal)/admin exclusion, _private skipping while resolvable, and [...slug]/[[...slug]] normalization', () => {
    const repo = createTempRepo({
      'src/app/page.tsx': 'export default function Home() { return null; }\n',
      'src/app/(marketing)/promo/page.tsx':
        "import { helper } from '../../_private/helper';\nexport default function Promo() { return helper; }\n",
      'src/app/_private/helper.ts': 'export const helper = "ok";\n',
      'src/app/_private/ignored/page.tsx': 'export default function Hidden() { return null; }\n',
      'src/app/(internal)/admin/page.tsx': 'export default function GroupedAdmin() { return null; }\n',
      'src/app/admin/panel/page.tsx': 'export default function DirectAdmin() { return null; }\n',
      'src/app/api/ping/page.tsx': 'export default function ApiPage() { return null; }\n',
      'src/app/docs/[...slug]/page.tsx': 'export default function DocsCatchAll() { return null; }\n',
      'src/app/shop/[[...slug]]/page.tsx': 'export default function ShopOptionalCatchAll() { return null; }\n',
    });

    const discovered = discoverPublicPages('src/app', repo);
    expect(discovered).toEqual([
      {
        entryFile: 'src/app/(marketing)/promo/page.tsx',
        route: '/promo',
        slug: 'promo',
      },
      {
        entryFile: 'src/app/docs/[...slug]/page.tsx',
        route: '/docs/[...slug]',
        slug: 'docs-slug',
      },
      {
        entryFile: 'src/app/page.tsx',
        route: '/',
        slug: 'home',
      },
      {
        entryFile: 'src/app/shop/[[...slug]]/page.tsx',
        route: '/shop/[[...slug]]',
        slug: 'shop-slug',
      },
    ]);

    const promoExport = buildPageMigrationExport(
      'src/app/(marketing)/promo/page.tsx',
      { repoRoot: repo },
    );
    validateExportCompleteness(promoExport);
    expect(promoExport.files.map((f) => f.path)).toContain(
      'src/app/_private/helper.ts',
    );

    expect(() =>
      buildPageMigrationExport('src/app/(internal)/admin/page.tsx', {
        repoRoot: repo,
      }),
    ).toThrow(/excluded admin\/api page/i);

    expect(
      routeAndSlugFromPagePath('src/app/(group)/@slot/items/[[...ids]]/page.tsx'),
    ).toEqual({
      route: '/items/[[...ids]]',
      slug: 'items-ids',
    });
  });

  it('throws on unresolved local imports', () => {
    const repo = createTempRepo({
      'src/app/page.tsx': "import { missing } from '@/lib/does-not-exist';\nexport default function Page() { return missing; }\n",
    });

    expect(() =>
      buildPageMigrationExport('src/app/page.tsx', { repoRoot: repo }),
    ).toThrow(/Unresolved local import "@\/lib\/does-not-exist"/i);
  });

  it('throws when a public page transitively imports from src/app/admin or (internal)/admin', () => {
    const directRepo = createTempRepo({
      'src/app/page.tsx': "import { secret } from '@/app/admin/secret';\nexport default function Page() { return secret; }\n",
      'src/app/admin/secret.ts': 'export const secret = 1;\n',
    });

    expect(() =>
      buildPageMigrationExport('src/app/page.tsx', { repoRoot: directRepo }),
    ).toThrow(/Forbidden admin/i);

    const transitiveGroupedRepo = createTempRepo({
      'src/app/page.tsx': "import { bridge } from '@/lib/bridge';\nexport default function Page() { return bridge; }\n",
      'src/lib/bridge.ts': "export { secret } from '@/app/(internal)/admin/secret';\n",
      'src/app/(internal)/admin/secret.ts': 'export const secret = 2;\n',
    });

    expect(() =>
      buildPageMigrationExport('src/app/page.tsx', {
        repoRoot: transitiveGroupedRepo,
      }),
    ).toThrow(/Forbidden admin/i);
  });

  it('throws on slug collisions and duplicate public routes', () => {
    const slugCollisionRepo = createTempRepo({
      'src/app/producto/[slug]/page.tsx': 'export default function P1() { return null; }\n',
      'src/app/producto/[...slug]/page.tsx': 'export default function P2() { return null; }\n',
    });

    expect(() => discoverPublicPages('src/app', slugCollisionRepo)).toThrow(
      /Duplicate page slug "producto-slug"/i,
    );

    const routeCollisionRepo = createTempRepo({
      'src/app/(a)/contacto/page.tsx': 'export default function C1() { return null; }\n',
      'src/app/(b)/contacto/page.tsx': 'export default function C2() { return null; }\n',
    });

    expect(() => discoverPublicPages('src/app', routeCollisionRepo)).toThrow(
      /Duplicate public route "\/contacto"/i,
    );
  });

  it('CLI handles -- --check separator, drift detection, --no-clean, and invalid flags with exit code 1', () => {
    const repo = createTempRepo({
      'src/app/layout.tsx': "import './globals.css';\nexport default function Layout({ children }: { children: unknown }) { return children; }\n",
      'src/app/globals.css': '@import "tailwindcss";\nbody { background: #081423; }\n',
      'src/app/page.tsx': "import { WHATSAPP_DISPLAY } from '@/lib/commerce';\nexport default function Page() { return WHATSAPP_DISPLAY; }\n",
      'src/lib/commerce.ts': `export const WHATSAPP_DISPLAY = '${WHATSAPP_DISPLAY}';\n`,
    });

    const initialExport = runExportCli(repo, []);
    expect(initialExport.status).toBe(0);
    expect(
      fs.existsSync(path.join(repo, 'docs/migracion/home.json')),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(repo, 'docs/migracion/README.md')),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(repo, 'docs/migracion/PROMPTS.md')),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(repo, 'docs/migracion/prompts/home.md')),
    ).toBe(true);

    // `-- --check` separator passes when synced
    const checkPass = runExportCli(repo, ['--', '--check']);
    expect(checkPass.status).toBe(0);
    expect(checkPass.stdout).toContain('OK:');

    // Drift detection on modified output file
    const homeJsonPath = path.join(repo, 'docs/migracion/home.json');
    const originalHomeJson = fs.readFileSync(homeJsonPath, 'utf8');
    fs.writeFileSync(homeJsonPath, `${originalHomeJson}\n`, 'utf8');

    const checkDrift = runExportCli(repo, ['--', '--check']);
    expect(checkDrift.status).toBe(1);
    expect(checkDrift.stderr).toContain('Out-of-date');

    // Re-sync cleanly
    expect(runExportCli(repo, []).status).toBe(0);

    // Stale artifact handling and --no-clean
    const staleJsonPath = path.join(repo, 'docs/migracion/stale.json');
    const stalePromptPath = path.join(repo, 'docs/migracion/prompts/stale.md');
    fs.writeFileSync(staleJsonPath, '{}\n', 'utf8');
    fs.writeFileSync(stalePromptPath, '# stale\n', 'utf8');

    const checkWithStale = runExportCli(repo, ['--check']);
    expect(checkWithStale.status).toBe(1);
    expect(checkWithStale.stderr).toContain('Stale');

    const checkNoClean = runExportCli(repo, ['--check', '--no-clean']);
    expect(checkNoClean.status).toBe(0);

    const exportNoClean = runExportCli(repo, ['--no-clean']);
    expect(exportNoClean.status).toBe(0);
    expect(fs.existsSync(staleJsonPath)).toBe(true);
    expect(fs.existsSync(stalePromptPath)).toBe(true);

    const exportClean = runExportCli(repo, []);
    expect(exportClean.status).toBe(0);
    expect(fs.existsSync(staleJsonPath)).toBe(false);
    expect(fs.existsSync(stalePromptPath)).toBe(false);

    // Unknown and missing-value flags exit with code 1
    expect(runExportCli(repo, ['--unknown-flag']).status).toBe(1);
    expect(runExportCli(repo, ['--out']).status).toBe(1);
    expect(runExportCli(repo, ['--app-dir']).status).toBe(1);
    expect(runExportCli(repo, ['--out=']).status).toBe(1);
    expect(runExportCli(repo, ['--app-dir=']).status).toBe(1);
    expect(runExportCli(repo, ['--out', '--check']).status).toBe(1);
  }, 45_000);
});

describe('migration-export.ts — live repository integration', () => {
  it('discovers exact 15 public page.tsx routes, excludes all /admin and /api routes, and includes layout.tsx & globals.css', () => {
    const discovered = discoverPublicPages('src/app', REPO_ROOT);
    expect(discovered).toEqual(EXPECTED_PUBLIC_PAGES);

    for (const page of discovered) {
      expect(page.route).not.toMatch(/^\/admin(?:\/|$)/);
      expect(page.route).not.toMatch(/^\/api(?:\/|$)/);
      expect(page.entryFile).not.toContain('src/app/admin/');
      expect(page.entryFile).not.toContain('src/app/api/');
    }

    const exports = exportAllPublicPages({
      repoRoot: REPO_ROOT,
      appDir: 'src/app',
      outDir: 'docs/migracion',
    });

    expect(exports).toHaveLength(15);
    for (const pageExport of exports) {
      validateExportCompleteness(pageExport);
      expect(pageExport.layoutFiles).toContain('src/app/layout.tsx');
      const paths = pageExport.files.map((f) => f.path);
      expect(paths).toContain('src/app/layout.tsx');
      expect(paths).toContain('src/app/globals.css');
      expect(paths.some((p) => p.includes('/admin/'))).toBe(false);
    }
  }, 30_000);
});

describe('docs/migracion/*.json — Strict Completeness Invariant on disk', () => {
  it('has exactly 15 valid JSON files with zero /admin/ paths and 100% transitive local import closure', () => {
    const outDirAbs = path.join(REPO_ROOT, 'docs/migracion');
    const dirEntries = fs.readdirSync(outDirAbs, { withFileTypes: true });
    const jsonFiles = dirEntries
      .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
      .map((entry) => entry.name)
      .sort();

    const expectedJsonNames = EXPECTED_PUBLIC_PAGES.map(
      (page) => `${page.slug}.json`,
    ).sort();

    expect(jsonFiles).toHaveLength(15);
    expect(jsonFiles).toEqual(expectedJsonNames);

    for (const jsonName of jsonFiles) {
      const absJsonPath = path.join(outDirAbs, jsonName);
      const raw = fs.readFileSync(absJsonPath, 'utf8');
      const parsed = JSON.parse(raw) as PageMigrationExport;

      validateExportCompleteness(parsed);

      expect(parsed.outputFile).toBe(`docs/migracion/${jsonName}`);
      expect(parsed.route).not.toMatch(/^\/admin(?:\/|$)/);
      expect(parsed.entryFile).not.toContain('/admin/');

      const filesByPath = new Map(parsed.files.map((f) => [f.path, f]));

      for (const file of parsed.files) {
        expect(file.path).not.toContain('/admin/');
        expect(file.path).not.toMatch(/^src\/app\/admin(?:\/|$)/);

        const extracted = extractImportSpecifiers(file.path, file.content);
        const fileAbsPath = path.resolve(REPO_ROOT, file.path);

        for (const item of extracted) {
          const resolvedOnDisk = resolveLocalSpecifier(
            fileAbsPath,
            item.specifier,
            REPO_ROOT,
          );

          if (isLocalSpecifierSyntax(item.specifier) || resolvedOnDisk !== null) {
            expect(resolvedOnDisk).not.toBeNull();
            if (resolvedOnDisk !== null) {
              expect(filesByPath.has(resolvedOnDisk)).toBe(true);
              expect(file.localImports).toContainEqual({
                specifier: item.specifier,
                resolvedPath: resolvedOnDisk,
                kind: item.kind,
              });
            }
          }
        }
      }
    }
  }, 30_000);
});

describe('docs/migracion/ prompts — Prompts Coverage Invariant on disk', () => {
  it('verifies README.md, PROMPTS.md, and all 15 prompts/<slug>.md cover Stitch attachment, 16 enhance-prompt agents, and current WhatsApp', () => {
    const outDirAbs = path.join(REPO_ROOT, 'docs/migracion');
    const readmePath = path.join(outDirAbs, 'README.md');
    const promptsPath = path.join(outDirAbs, 'PROMPTS.md');
    const promptsDirAbs = path.join(outDirAbs, 'prompts');

    expect(fs.existsSync(readmePath)).toBe(true);
    expect(fs.existsSync(promptsPath)).toBe(true);
    expect(fs.existsSync(promptsDirAbs)).toBe(true);

    const readmeContent = fs.readFileSync(readmePath, 'utf8');
    const promptsContent = fs.readFileSync(promptsPath, 'utf8');

    expect(readmeContent).toContain('https://stitch.google.com/');
    expect(readmeContent).toContain('enhance-prompt');
    expect(readmeContent).toContain(WHATSAPP_DISPLAY);
    expect(readmeContent).not.toContain('+598 99 450 202');

    expect(promptsContent).toContain('https://stitch.google.com/');
    expect(promptsContent).toContain('enhance-prompt');
    expect(promptsContent).toMatch(/HTML clonado/i);
    expect(promptsContent).toContain(WHATSAPP_DISPLAY);
    expect(promptsContent).not.toContain('+598 99 450 202');

    for (const page of EXPECTED_PUBLIC_PAGES) {
      const jsonRef = `docs/migracion/${page.slug}.json`;
      expect(readmeContent).toContain(jsonRef);
      expect(promptsContent).toContain(jsonRef);
    }

    for (const agent of EXPECTED_16_AGENTS) {
      expect(readmeContent).toContain(agent);
      expect(promptsContent).toContain(agent);
    }

    const promptDirFiles = fs
      .readdirSync(promptsDirAbs, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
      .map((entry) => entry.name)
      .sort();

    const expectedPromptFiles = EXPECTED_PUBLIC_PAGES.map(
      (page) => `${page.slug}.md`,
    ).sort();

    expect(promptDirFiles).toHaveLength(15);
    expect(promptDirFiles).toEqual(expectedPromptFiles);

    for (const page of EXPECTED_PUBLIC_PAGES) {
      const perPageContent = fs.readFileSync(
        path.join(promptsDirAbs, `${page.slug}.md`),
        'utf8',
      );
      expect(perPageContent).toContain(`docs/migracion/${page.slug}.json`);
      expect(perPageContent).toContain('https://stitch.google.com/');
      expect(perPageContent).toContain('enhance-prompt');
      expect(perPageContent).toMatch(/HTML clonado/i);
      expect(perPageContent).toContain(WHATSAPP_DISPLAY);
      expect(perPageContent).not.toContain('+598 99 450 202');

      for (const agent of EXPECTED_16_AGENTS) {
        expect(perPageContent).toContain(agent);
      }
    }
  });
});
