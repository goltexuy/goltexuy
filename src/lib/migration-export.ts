import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

export type ExportedFileRole =
  | 'entry'
  | 'layout'
  | 'component'
  | 'style'
  | 'context'
  | 'hook'
  | 'lib'
  | 'auth'
  | 'types'
  | 'generated'
  | 'other';

export type ImportKind =
  | 'import'
  | 'import-type'
  | 'import-equals'
  | 'export'
  | 'export-type'
  | 'dynamic-import'
  | 'require'
  | 'css-import';

export interface LocalImportRef {
  specifier: string;
  resolvedPath: string;
  kind: ImportKind;
}

export interface ExportedSourceFile {
  path: string;
  role: ExportedFileRole;
  isGenerated: boolean;
  extension: string;
  sizeBytes: number;
  lineCount: number;
  localImports: LocalImportRef[];
  externalImports: string[];
  content: string;
}

export interface PageMigrationExport {
  schemaVersion: '1.0.0';
  generatedBy: 'scripts/export-migration.ts';
  route: string;
  slug: string;
  entryFile: string;
  layoutFiles: string[];
  outputFile: string;
  files: ExportedSourceFile[];
  dependencyGraph: Record<string, string[]>;
  externalDependencies: string[];
  stats: {
    totalFiles: number;
    appFilesCount: number;
    generatedFilesCount: number;
    totalBytes: number;
    appBytes: number;
    generatedBytes: number;
    totalLines: number;
  };
}

export interface ExtractedImportSpecifier {
  specifier: string;
  kind: ImportKind;
}

export interface DiscoveredPublicPage {
  entryFile: string;
  route: string;
  slug: string;
}

export interface MigrationExportOptions {
  repoRoot?: string;
  appDir?: string;
  outDir?: string;
}

const PAGE_FILE_NAMES = new Set([
  'page.tsx',
  'page.ts',
  'page.jsx',
  'page.js',
]);

const LAYOUT_FILE_NAMES = [
  'layout.tsx',
  'layout.ts',
  'layout.jsx',
  'layout.js',
] as const;

const SKIPPED_SCAN_DIRS = new Set(['.next', 'node_modules', 'generated']);

const BUNDLER_EXTENSIONS = [
  '.ts',
  '.tsx',
  '.d.ts',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.css',
  '.json',
] as const;

const TS_JS_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
]);

const ROLE_ORDER: Record<ExportedFileRole, number> = {
  entry: 0,
  layout: 1,
  style: 2,
  component: 3,
  context: 4,
  hook: 5,
  lib: 6,
  auth: 7,
  types: 8,
  other: 9,
  generated: 10,
};

function compareLex(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function toPosix(p: string): string {
  return p.replace(/\\/g, '/');
}

function trimSlashes(p: string): string {
  return p.replace(/^\/+|\/+$/g, '');
}

function isRouteGroupOrSlotSegment(segment: string): boolean {
  return (
    (segment.startsWith('(') && segment.endsWith(')')) ||
    segment.startsWith('@')
  );
}

function normalizeSlugSegment(segment: string): string {
  return segment.replace(/\[+(?:\.\.\.)?|\]+/g, '');
}

function isWithinRepo(targetAbs: string, repoRootAbs: string): boolean {
  const rel = path.relative(repoRootAbs, targetAbs);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function isExplicitLocalSpecifier(specifier: string): boolean {
  return (
    specifier.startsWith('@/') ||
    specifier === '.' ||
    specifier === '..' ||
    specifier.startsWith('./') ||
    specifier.startsWith('../')
  );
}

function hasUrlScheme(specifier: string): boolean {
  return /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(specifier);
}

function isAdminAppRelativeSegments(segments: string[]): boolean {
  if (segments.length === 0) return false;
  if (segments[0] === 'admin' || segments[0] === 'api') return true;
  const visible = segments.filter((seg) => !isRouteGroupOrSlotSegment(seg));
  return visible.length > 0 && visible[0] === 'admin';
}

function isAdminResolvedPath(
  repoRelPosix: string,
  appRelDirPosix = 'src/app',
): boolean {
  const normalized = toPosix(repoRelPosix).replace(/^\.\//, '');
  const appPrefix = trimSlashes(toPosix(appRelDirPosix));

  const checkPrefix = (prefix: string): boolean => {
    if (!prefix) return false;
    if (normalized === prefix) return false;
    if (!normalized.startsWith(`${prefix}/`)) return false;
    const underApp = normalized.slice(prefix.length + 1);
    const segments = underApp.split('/').filter(Boolean);
    if (segments.length === 0) return false;
    if (segments[0] === 'admin') return true;
    const visible = segments.filter((seg) => !isRouteGroupOrSlotSegment(seg));
    return visible.length > 0 && visible[0] === 'admin';
  };

  return checkPrefix('src/app') || checkPrefix(appPrefix);
}

function verifyExactPathCasing(
  candidateAbs: string,
  repoRootAbs: string,
  importingRel: string,
  specifier: string,
): void {
  const rel = path.relative(repoRootAbs, candidateAbs);
  const segments = rel.split(path.sep).filter(Boolean);
  let currentDir = repoRootAbs;

  for (const segment of segments) {
    const entries = fs.readdirSync(currentDir);
    if (entries.includes(segment)) {
      currentDir = path.join(currentDir, segment);
      continue;
    }

    const lower = segment.toLowerCase();
    const actualMatch = entries.find((entry) => entry.toLowerCase() === lower);
    if (actualMatch) {
      throw new Error(
        `Case mismatch resolving "${specifier}" from "${importingRel}": expected "${actualMatch}", got "${segment}"`,
      );
    }

    throw new Error(
      `Unable to verify path segment "${segment}" while resolving "${specifier}" from "${importingRel}"`,
    );
  }
}

function isRegularFile(absPath: string): boolean {
  const stat = fs.statSync(absPath, { throwIfNoEntry: false });
  return Boolean(stat?.isFile());
}

export function routeAndSlugFromPagePath(
  pageRelPath: string,
  appDir?: string,
): { route: string; slug: string } {
  let normalized = toPosix(pageRelPath).replace(/^\.\//, '');

  if (appDir !== undefined) {
    const cleanAppDir = trimSlashes(toPosix(appDir).replace(/^\.\//, ''));
    if (cleanAppDir && normalized.startsWith(`${cleanAppDir}/`)) {
      normalized = normalized.slice(cleanAppDir.length + 1);
    }
  } else if (normalized.startsWith('src/app/')) {
    normalized = normalized.slice('src/app/'.length);
  }

  const pagePattern = /(?:^|\/)page\.(?:tsx|ts|jsx|js)$/;
  if (!pagePattern.test(normalized)) {
    throw new Error(
      `Invalid Next.js page path "${pageRelPath}": expected a page.(tsx|ts|jsx|js) entry`,
    );
  }

  const dirPart = normalized.replace(/(?:^|\/)page\.(?:tsx|ts|jsx|js)$/, '');
  const rawSegments = dirPart ? dirPart.split('/').filter(Boolean) : [];
  const routeSegments = rawSegments.filter(
    (segment) => !isRouteGroupOrSlotSegment(segment),
  );

  if (routeSegments.length === 0) {
    return { route: '/', slug: 'home' };
  }

  const route = `/${routeSegments.join('/')}`;
  const slugSegments = routeSegments
    .map(normalizeSlugSegment)
    .filter(Boolean);

  if (slugSegments.length === 0) {
    throw new Error(
      `Unable to derive non-empty slug from page path "${pageRelPath}"`,
    );
  }

  return {
    route,
    slug: slugSegments.join('-'),
  };
}

export function discoverPublicPages(
  appDir = 'src/app',
  repoRoot = process.cwd(),
): DiscoveredPublicPage[] {
  const repoRootAbs = path.resolve(repoRoot);
  const appAbsDir = path.isAbsolute(appDir)
    ? path.resolve(appDir)
    : path.resolve(repoRootAbs, appDir);

  if (!isWithinRepo(appAbsDir, repoRootAbs)) {
    throw new Error(
      `App directory "${appDir}" resolves outside repository root "${repoRootAbs}"`,
    );
  }

  const appStat = fs.statSync(appAbsDir, { throwIfNoEntry: false });
  if (!appStat?.isDirectory()) {
    throw new Error(`App directory does not exist: "${appAbsDir}"`);
  }

  const appRelFromRepo = toPosix(path.relative(repoRootAbs, appAbsDir));
  const discoveredRaw: Array<{
    entryFile: string;
    appRelativeFile: string;
    route: string;
    slug: string;
  }> = [];

  const walk = (currentAbsDir: string, relSegments: string[]): void => {
    const entries = fs.readdirSync(currentAbsDir, { withFileTypes: true });
    entries.sort((a, b) => compareLex(a.name, b.name));

    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (
          SKIPPED_SCAN_DIRS.has(entry.name) ||
          entry.name.startsWith('_')
        ) {
          continue;
        }
        walk(path.join(currentAbsDir, entry.name), [...relSegments, entry.name]);
        continue;
      }

      if (!entry.isFile() || !PAGE_FILE_NAMES.has(entry.name)) {
        continue;
      }

      if (isAdminAppRelativeSegments(relSegments)) {
        continue;
      }

      const appRelativeFile = [...relSegments, entry.name].join('/');
      const entryFile = appRelFromRepo
        ? `${appRelFromRepo}/${appRelativeFile}`
        : appRelativeFile;

      const { route, slug } = routeAndSlugFromPagePath(
        appRelativeFile,
        '',
      );

      if (
        route === '/admin' ||
        route.startsWith('/admin/') ||
        route === '/api' ||
        route.startsWith('/api/')
      ) {
        continue;
      }

      discoveredRaw.push({
        entryFile,
        appRelativeFile,
        route,
        slug,
      });
    }
  };

  walk(appAbsDir, []);

  discoveredRaw.sort((a, b) => compareLex(a.entryFile, b.entryFile));

  const seenRoutes = new Map<string, string>();
  const seenSlugs = new Map<string, string>();
  const pages: DiscoveredPublicPage[] = [];

  for (const item of discoveredRaw) {
    const existingRouteEntry = seenRoutes.get(item.route);
    if (existingRouteEntry) {
      throw new Error(
        `Duplicate public route "${item.route}" discovered at "${existingRouteEntry}" and "${item.entryFile}"`,
      );
    }

    const existingSlugEntry = seenSlugs.get(item.slug);
    if (existingSlugEntry) {
      throw new Error(
        `Duplicate page slug "${item.slug}" discovered at "${existingSlugEntry}" and "${item.entryFile}"`,
      );
    }

    seenRoutes.set(item.route, item.entryFile);
    seenSlugs.set(item.slug, item.entryFile);
    pages.push({
      entryFile: item.entryFile,
      route: item.route,
      slug: item.slug,
    });
  }

  return pages;
}

function isTypeOnlyImportClause(
  clause: ts.ImportClause | undefined,
): boolean {
  if (!clause) return false;
  if (clause.isTypeOnly) return true;
  if (clause.name) return false;
  if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
    return (
      clause.namedBindings.elements.length > 0 &&
      clause.namedBindings.elements.every((el) => el.isTypeOnly)
    );
  }
  return false;
}

function isTypeOnlyExportDeclaration(node: ts.ExportDeclaration): boolean {
  if (node.isTypeOnly) return true;
  if (node.exportClause && ts.isNamedExports(node.exportClause)) {
    return (
      node.exportClause.elements.length > 0 &&
      node.exportClause.elements.every((el) => el.isTypeOnly)
    );
  }
  return false;
}

function extractTsImports(
  filePath: string,
  content: string,
): ExtractedImportSpecifier[] {
  const sourceFile = ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.Latest,
    true,
  );
  const specifiers: ExtractedImportSpecifier[] = [];

  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) {
      if (ts.isStringLiteral(node.moduleSpecifier)) {
        specifiers.push({
          specifier: node.moduleSpecifier.text,
          kind: isTypeOnlyImportClause(node.importClause)
            ? 'import-type'
            : 'import',
        });
      }
    } else if (ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
        specifiers.push({
          specifier: node.moduleSpecifier.text,
          kind: isTypeOnlyExportDeclaration(node) ? 'export-type' : 'export',
        });
      }
    } else if (ts.isImportTypeNode(node)) {
      if (
        ts.isLiteralTypeNode(node.argument) &&
        ts.isStringLiteral(node.argument.literal)
      ) {
        specifiers.push({
          specifier: node.argument.literal.text,
          kind: 'import-type',
        });
      }
    } else if (ts.isImportEqualsDeclaration(node)) {
      if (
        ts.isExternalModuleReference(node.moduleReference) &&
        ts.isStringLiteral(node.moduleReference.expression)
      ) {
        specifiers.push({
          specifier: node.moduleReference.expression.text,
          kind: 'import-equals',
        });
      }
    } else if (ts.isCallExpression(node)) {
      const firstArg = node.arguments[0];
      if (
        firstArg &&
        (ts.isStringLiteral(firstArg) ||
          ts.isNoSubstitutionTemplateLiteral(firstArg))
      ) {
        if (node.expression.kind === ts.SyntaxKind.ImportKeyword) {
          specifiers.push({
            specifier: firstArg.text,
            kind: 'dynamic-import',
          });
        } else if (
          ts.isIdentifier(node.expression) &&
          node.expression.text === 'require'
        ) {
          specifiers.push({
            specifier: firstArg.text,
            kind: 'require',
          });
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return specifiers;
}

function stripCssComments(css: string): string {
  let out = '';
  let i = 0;
  let quote: '"' | "'" | null = null;

  while (i < css.length) {
    const ch = css[i];
    const next = css[i + 1];

    if (quote !== null) {
      out += ch;
      if (ch === '\\' && i + 1 < css.length) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      i += 1;
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '*') {
      const endIdx = css.indexOf('*/', i + 2);
      if (endIdx === -1) {
        break;
      }
      out += ' ';
      i = endIdx + 2;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

function extractCssImports(content: string): ExtractedImportSpecifier[] {
  const stripped = stripCssComments(content);
  const specifiers: ExtractedImportSpecifier[] = [];
  const importPattern =
    /^@import\s+(?:url\(\s*(?:'([^']+)'|"([^"]+)"|([^)'"\s]+))\s*\)|'([^']+)'|"([^"]+)")/i;

  let i = 0;
  let quote: '"' | "'" | null = null;

  while (i < stripped.length) {
    const ch = stripped[i];

    if (quote !== null) {
      if (ch === '\\' && i + 1 < stripped.length) {
        i += 2;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      i += 1;
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      i += 1;
      continue;
    }

    if (ch === '@') {
      const prev = i > 0 ? stripped[i - 1] : '';
      if (!prev || !/[a-zA-Z0-9_-]/.test(prev)) {
        const match = importPattern.exec(stripped.slice(i));
        if (match) {
          const specifier =
            match[1] ?? match[2] ?? match[3] ?? match[4] ?? match[5] ?? '';
          if (specifier) {
            specifiers.push({
              specifier,
              kind: 'css-import',
            });
          }
          i += match[0].length;
          continue;
        }
      }
    }

    i += 1;
  }

  return specifiers;
}

export function extractImportSpecifiers(
  filePath: string,
  content: string,
): ExtractedImportSpecifier[] {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.css') {
    return extractCssImports(content);
  }
  if (ext === '.json') {
    return [];
  }
  if (TS_JS_EXTENSIONS.has(ext)) {
    return extractTsImports(filePath, content);
  }
  return [];
}

function probeCandidateList(baseAbs: string): string[] {
  const candidates: string[] = [baseAbs];

  if (baseAbs.endsWith('.js')) {
    const stem = baseAbs.slice(0, -'.js'.length);
    candidates.push(`${stem}.ts`, `${stem}.tsx`, `${stem}.d.ts`);
  } else if (baseAbs.endsWith('.jsx')) {
    const stem = baseAbs.slice(0, -'.jsx'.length);
    candidates.push(`${stem}.tsx`, `${stem}.ts`, `${stem}.d.ts`);
  }

  for (const ext of BUNDLER_EXTENSIONS) {
    candidates.push(`${baseAbs}${ext}`);
  }

  for (const ext of BUNDLER_EXTENSIONS) {
    candidates.push(path.join(baseAbs, `index${ext}`));
  }

  return candidates;
}

export function resolveLocalSpecifier(
  fromAbsPath: string,
  specifier: string,
  repoRoot: string,
): string | null {
  const repoRootAbs = path.resolve(repoRoot);
  const fromAbs = path.isAbsolute(fromAbsPath)
    ? path.resolve(fromAbsPath)
    : path.resolve(repoRootAbs, fromAbsPath);
  const fromRel = toPosix(path.relative(repoRootAbs, fromAbs));

  const isAlias = specifier.startsWith('@/');
  const isRelative =
    specifier === '.' ||
    specifier === '..' ||
    specifier.startsWith('./') ||
    specifier.startsWith('../');

  if (!isAlias && !isRelative) {
    const isCssFile = fromAbs.toLowerCase().endsWith('.css');
    if (
      isCssFile &&
      !specifier.startsWith('/') &&
      !specifier.startsWith('//') &&
      !hasUrlScheme(specifier)
    ) {
      const cssCandidateAbs = path.resolve(path.dirname(fromAbs), specifier);
      if (
        isWithinRepo(cssCandidateAbs, repoRootAbs) &&
        isRegularFile(cssCandidateAbs)
      ) {
        verifyExactPathCasing(
          cssCandidateAbs,
          repoRootAbs,
          fromRel,
          specifier,
        );
        const resolvedRel = toPosix(
          path.relative(repoRootAbs, cssCandidateAbs),
        );
        if (isAdminResolvedPath(resolvedRel)) {
          throw new Error(
            `Forbidden admin import "${specifier}" from "${fromRel}" resolved to "${resolvedRel}"`,
          );
        }
        return resolvedRel;
      }
    }

    return null;
  }

  const baseAbs = isAlias
    ? path.resolve(repoRootAbs, 'src', specifier.slice(2))
    : path.resolve(path.dirname(fromAbs), specifier);

  if (!isWithinRepo(baseAbs, repoRootAbs)) {
    throw new Error(
      `Local import "${specifier}" from "${fromRel}" escapes repository root "${repoRootAbs}"`,
    );
  }

  const candidates = probeCandidateList(baseAbs);
  for (const candidateAbs of candidates) {
    if (!isWithinRepo(candidateAbs, repoRootAbs)) {
      continue;
    }
    if (!isRegularFile(candidateAbs)) {
      continue;
    }

    verifyExactPathCasing(candidateAbs, repoRootAbs, fromRel, specifier);
    const resolvedRel = toPosix(path.relative(repoRootAbs, candidateAbs));
    if (isAdminResolvedPath(resolvedRel)) {
      throw new Error(
        `Forbidden admin import "${specifier}" from "${fromRel}" resolved to "${resolvedRel}"`,
      );
    }
    return resolvedRel;
  }

  throw new Error(
    `Unresolved local import "${specifier}" in "${fromRel}"`,
  );
}

function resolvePageEntry(
  pageRelPath: string,
  appAbsDir: string,
  appRelFromRepo: string,
  repoRootAbs: string,
): { entryFile: string; appRelativeFile: string; entryAbsPath: string } {
  if (path.isAbsolute(pageRelPath)) {
    const abs = path.resolve(pageRelPath);
    if (!isWithinRepo(abs, repoRootAbs)) {
      throw new Error(
        `Page path "${pageRelPath}" is outside repository root "${repoRootAbs}"`,
      );
    }
    if (!isRegularFile(abs)) {
      throw new Error(`Page entry file does not exist: "${pageRelPath}"`);
    }
    const entryFile = toPosix(path.relative(repoRootAbs, abs));
    const appRelativeFile = appRelFromRepo
      ? entryFile.startsWith(`${appRelFromRepo}/`)
        ? entryFile.slice(appRelFromRepo.length + 1)
        : entryFile
      : entryFile;
    return { entryFile, appRelativeFile, entryAbsPath: abs };
  }

  const normalized = toPosix(pageRelPath).replace(/^\.\//, '');
  if (appRelFromRepo && normalized.startsWith(`${appRelFromRepo}/`)) {
    const entryAbsPath = path.resolve(repoRootAbs, normalized);
    if (!isWithinRepo(entryAbsPath, repoRootAbs) || !isRegularFile(entryAbsPath)) {
      throw new Error(`Page entry file does not exist: "${normalized}"`);
    }
    return {
      entryFile: normalized,
      appRelativeFile: normalized.slice(appRelFromRepo.length + 1),
      entryAbsPath,
    };
  }

  const underAppAbs = path.resolve(appAbsDir, normalized);
  if (isWithinRepo(underAppAbs, repoRootAbs) && isRegularFile(underAppAbs)) {
    const entryFile = appRelFromRepo
      ? `${appRelFromRepo}/${normalized}`
      : normalized;
    return {
      entryFile,
      appRelativeFile: normalized,
      entryAbsPath: underAppAbs,
    };
  }

  const fromRootAbs = path.resolve(repoRootAbs, normalized);
  if (isWithinRepo(fromRootAbs, repoRootAbs) && isRegularFile(fromRootAbs)) {
    return {
      entryFile: normalized,
      appRelativeFile: normalized,
      entryAbsPath: fromRootAbs,
    };
  }

  throw new Error(`Page entry file does not exist: "${pageRelPath}"`);
}

function findAncestorLayoutFiles(
  appAbsDir: string,
  appRelFromRepo: string,
  appRelativePageFile: string,
  repoRootAbs: string,
): string[] {
  const pageDirPosix = path.posix.dirname(appRelativePageFile);
  const dirSegments =
    pageDirPosix === '.' ? [] : pageDirPosix.split('/').filter(Boolean);

  const layoutFiles: string[] = [];

  const checkDirForLayout = (absDir: string): void => {
    for (const layoutName of LAYOUT_FILE_NAMES) {
      const candidateAbs = path.join(absDir, layoutName);
      if (!isRegularFile(candidateAbs)) {
        continue;
      }
      const relFromRepo = toPosix(path.relative(repoRootAbs, candidateAbs));
      verifyExactPathCasing(
        candidateAbs,
        repoRootAbs,
        relFromRepo,
        layoutName,
      );
      if (isAdminResolvedPath(relFromRepo, appRelFromRepo || 'src/app')) {
        continue;
      }
      layoutFiles.push(relFromRepo);
      break;
    }
  };

  checkDirForLayout(appAbsDir);

  let currentAbs = appAbsDir;
  for (const segment of dirSegments) {
    currentAbs = path.join(currentAbs, segment);
    if (
      segment === 'admin' ||
      segment === 'api' ||
      segment.startsWith('_')
    ) {
      continue;
    }
    checkDirForLayout(currentAbs);
  }

  return layoutFiles;
}

function assignFileRole(
  filePath: string,
  entryFile: string,
  layoutFiles: string[],
): ExportedFileRole {
  if (filePath === entryFile) return 'entry';
  if (layoutFiles.includes(filePath)) return 'layout';
  if (filePath.startsWith('src/generated/')) return 'generated';
  if (filePath.endsWith('.css')) return 'style';
  if (filePath.startsWith('src/components/')) return 'component';
  if (filePath.startsWith('src/context/')) return 'context';
  if (filePath.startsWith('src/hooks/')) return 'hook';
  if (filePath.startsWith('src/lib/')) return 'lib';
  if (filePath === 'src/auth.ts') return 'auth';
  if (filePath.startsWith('src/types/')) return 'types';
  return 'other';
}

function countLines(content: string): number {
  if (content.length === 0) return 0;
  return content.split(/\r?\n/).length;
}

export function buildPageMigrationExport(
  pageRelPath: string,
  options?: MigrationExportOptions,
): PageMigrationExport {
  const repoRootAbs = path.resolve(options?.repoRoot ?? process.cwd());
  const appDirOption = options?.appDir ?? 'src/app';
  const outDirOption = options?.outDir ?? 'docs/migracion';

  const appAbsDir = path.isAbsolute(appDirOption)
    ? path.resolve(appDirOption)
    : path.resolve(repoRootAbs, appDirOption);

  if (!isWithinRepo(appAbsDir, repoRootAbs)) {
    throw new Error(
      `App directory "${appDirOption}" resolves outside repository root "${repoRootAbs}"`,
    );
  }

  const appRelFromRepo = toPosix(path.relative(repoRootAbs, appAbsDir));
  const outDirPosix = trimSlashes(
    toPosix(
      path.isAbsolute(outDirOption)
        ? path.relative(repoRootAbs, outDirOption)
        : outDirOption,
    ).replace(/^\.\//, ''),
  );

  const { entryFile, appRelativeFile, entryAbsPath } = resolvePageEntry(
    pageRelPath,
    appAbsDir,
    appRelFromRepo,
    repoRootAbs,
  );

  verifyExactPathCasing(entryAbsPath, repoRootAbs, entryFile, entryFile);

  const { route, slug } = routeAndSlugFromPagePath(appRelativeFile, '');
  const appSegments = appRelativeFile.split('/').slice(0, -1);

  if (
    isAdminAppRelativeSegments(appSegments) ||
    isAdminResolvedPath(entryFile, appRelFromRepo || 'src/app') ||
    route === '/admin' ||
    route.startsWith('/admin/') ||
    route === '/api' ||
    route.startsWith('/api/')
  ) {
    throw new Error(
      `Refusing to export excluded admin/api page "${entryFile}" (route "${route}")`,
    );
  }

  const layoutFiles = findAncestorLayoutFiles(
    appAbsDir,
    appRelFromRepo,
    appRelativeFile,
    repoRootAbs,
  );

  const seeds = [entryFile, ...layoutFiles];
  const visited = new Set<string>();
  const queue: string[] = [...seeds];
  const filesMap = new Map<string, ExportedSourceFile>();
  const adjacency = new Map<string, Set<string>>();
  const allExternalDeps = new Set<string>();

  while (queue.length > 0) {
    const currentRel = queue.shift();
    if (!currentRel || visited.has(currentRel)) {
      continue;
    }
    visited.add(currentRel);

    if (isAdminResolvedPath(currentRel, appRelFromRepo || 'src/app')) {
      throw new Error(
        `Forbidden admin dependency "${currentRel}" reached while exporting "${entryFile}"`,
      );
    }

    const currentAbs = path.resolve(repoRootAbs, currentRel);
    if (!isWithinRepo(currentAbs, repoRootAbs) || !isRegularFile(currentAbs)) {
      throw new Error(
        `Dependency "${currentRel}" does not exist inside repository root "${repoRootAbs}"`,
      );
    }

    const content = fs.readFileSync(currentAbs, 'utf8');
    const extracted = extractImportSpecifiers(currentAbs, content);
    const localImports: LocalImportRef[] = [];
    const fileExternalSet = new Set<string>();
    const outgoingSet = adjacency.get(currentRel) ?? new Set<string>();
    adjacency.set(currentRel, outgoingSet);

    for (const item of extracted) {
      const resolvedRel = resolveLocalSpecifier(
        currentAbs,
        item.specifier,
        repoRootAbs,
      );

      if (resolvedRel !== null) {
        if (isAdminResolvedPath(resolvedRel, appRelFromRepo || 'src/app')) {
          throw new Error(
            `Forbidden admin import "${item.specifier}" from "${currentRel}" resolved to "${resolvedRel}"`,
          );
        }

        localImports.push({
          specifier: item.specifier,
          resolvedPath: resolvedRel,
          kind: item.kind,
        });
        outgoingSet.add(resolvedRel);

        if (!visited.has(resolvedRel)) {
          queue.push(resolvedRel);
        }
      } else {
        fileExternalSet.add(item.specifier);
        allExternalDeps.add(item.specifier);
      }
    }

    const isGenerated = currentRel.startsWith('src/generated/');
    const role = assignFileRole(currentRel, entryFile, layoutFiles);
    const sizeBytes = Buffer.byteLength(content, 'utf8');
    const lineCount = countLines(content);

    filesMap.set(currentRel, {
      path: currentRel,
      role,
      isGenerated,
      extension: path.posix.extname(currentRel),
      sizeBytes,
      lineCount,
      localImports,
      externalImports: Array.from(fileExternalSet).sort(compareLex),
      content,
    });
  }

  const files = Array.from(filesMap.values()).sort((a, b) => {
    const roleDiff = ROLE_ORDER[a.role] - ROLE_ORDER[b.role];
    if (roleDiff !== 0) return roleDiff;
    return compareLex(a.path, b.path);
  });

  const dependencyGraph: Record<string, string[]> = {};
  const sortedKeys = Array.from(adjacency.keys()).sort(compareLex);
  for (const key of sortedKeys) {
    const targets = adjacency.get(key) ?? new Set<string>();
    dependencyGraph[key] = Array.from(targets).sort(compareLex);
  }

  const externalDependencies = Array.from(allExternalDeps).sort(compareLex);

  let appFilesCount = 0;
  let generatedFilesCount = 0;
  let totalBytes = 0;
  let appBytes = 0;
  let generatedBytes = 0;
  let totalLines = 0;

  for (const file of files) {
    totalBytes += file.sizeBytes;
    totalLines += file.lineCount;
    if (file.isGenerated) {
      generatedFilesCount += 1;
      generatedBytes += file.sizeBytes;
    } else {
      appFilesCount += 1;
      appBytes += file.sizeBytes;
    }
  }

  const outputFile = outDirPosix
    ? `${outDirPosix}/${slug}.json`
    : `${slug}.json`;

  return {
    schemaVersion: '1.0.0',
    generatedBy: 'scripts/export-migration.ts',
    route,
    slug,
    entryFile,
    layoutFiles,
    outputFile,
    files,
    dependencyGraph,
    externalDependencies,
    stats: {
      totalFiles: files.length,
      appFilesCount,
      generatedFilesCount,
      totalBytes,
      appBytes,
      generatedBytes,
      totalLines,
    },
  };
}

export function exportAllPublicPages(
  options?: MigrationExportOptions,
): PageMigrationExport[] {
  const repoRoot = options?.repoRoot ?? process.cwd();
  const appDir = options?.appDir ?? 'src/app';
  const discovered = discoverPublicPages(appDir, repoRoot);

  return discovered.map((page) => {
    const exported = buildPageMigrationExport(page.entryFile, options);
    validateExportCompleteness(exported);
    return exported;
  });
}

export function validateExportCompleteness(
  exportObj: PageMigrationExport,
): void {
  if (!exportObj || !Array.isArray(exportObj.files) || exportObj.files.length === 0) {
    throw new Error('Export completeness failed: files[] must be non-empty');
  }

  if (
    exportObj.route === '/admin' ||
    exportObj.route.startsWith('/admin/') ||
    exportObj.route === '/api' ||
    exportObj.route.startsWith('/api/')
  ) {
    throw new Error(
      `Export completeness failed: excluded route "${exportObj.route}" must not be exported`,
    );
  }

  const filesByPath = new Map<string, ExportedSourceFile>();
  for (const file of exportObj.files) {
    if (filesByPath.has(file.path)) {
      throw new Error(
        `Export completeness failed: duplicate file entry "${file.path}"`,
      );
    }
    if (isAdminResolvedPath(file.path)) {
      throw new Error(
        `Export completeness failed: forbidden admin file "${file.path}" present in files[]`,
      );
    }
    filesByPath.set(file.path, file);
  }

  const entryFile = filesByPath.get(exportObj.entryFile);
  if (!entryFile) {
    throw new Error(
      `Export completeness failed: missing entryFile "${exportObj.entryFile}" in files[]`,
    );
  }
  if (entryFile.role !== 'entry') {
    throw new Error(
      `Export completeness failed: entryFile "${exportObj.entryFile}" has role "${entryFile.role}" instead of "entry"`,
    );
  }

  for (const layoutPath of exportObj.layoutFiles) {
    if (!filesByPath.has(layoutPath)) {
      throw new Error(
        `Export completeness failed: missing layoutFile "${layoutPath}" in files[]`,
      );
    }
  }

  for (const file of exportObj.files) {
    for (const localRef of file.localImports) {
      if (!filesByPath.has(localRef.resolvedPath)) {
        throw new Error(
          `Export completeness failed: local import "${localRef.specifier}" -> "${localRef.resolvedPath}" in "${file.path}" is missing from files[]`,
        );
      }
    }

    const extracted = extractImportSpecifiers(file.path, file.content);
    for (const item of extracted) {
      if (isExplicitLocalSpecifier(item.specifier)) {
        const matchedRef = file.localImports.find(
          (ref) => ref.specifier === item.specifier && ref.kind === item.kind,
        );
        if (!matchedRef || !filesByPath.has(matchedRef.resolvedPath)) {
          throw new Error(
            `Export completeness failed: source import "${item.specifier}" (${item.kind}) in "${file.path}" lacks a resolved entry in files[]`,
          );
        }
      }
    }
  }

  for (const [sourcePath, targets] of Object.entries(exportObj.dependencyGraph)) {
    if (!filesByPath.has(sourcePath)) {
      throw new Error(
        `Export completeness failed: dependencyGraph key "${sourcePath}" is missing from files[]`,
      );
    }
    for (const targetPath of targets) {
      if (!filesByPath.has(targetPath)) {
        throw new Error(
          `Export completeness failed: dependencyGraph edge "${sourcePath}" -> "${targetPath}" is missing from files[]`,
        );
      }
    }
  }

  let expectedAppFiles = 0;
  let expectedGeneratedFiles = 0;
  let expectedTotalBytes = 0;
  let expectedAppBytes = 0;
  let expectedGeneratedBytes = 0;
  let expectedTotalLines = 0;

  for (const file of exportObj.files) {
    expectedTotalBytes += file.sizeBytes;
    expectedTotalLines += file.lineCount;
    if (file.isGenerated) {
      expectedGeneratedFiles += 1;
      expectedGeneratedBytes += file.sizeBytes;
    } else {
      expectedAppFiles += 1;
      expectedAppBytes += file.sizeBytes;
    }
  }

  if (
    exportObj.stats.totalFiles !== exportObj.files.length ||
    exportObj.stats.appFilesCount !== expectedAppFiles ||
    exportObj.stats.generatedFilesCount !== expectedGeneratedFiles ||
    exportObj.stats.totalBytes !== expectedTotalBytes ||
    exportObj.stats.appBytes !== expectedAppBytes ||
    exportObj.stats.generatedBytes !== expectedGeneratedBytes ||
    exportObj.stats.totalLines !== expectedTotalLines
  ) {
    throw new Error(
      `Export completeness failed: stats mismatch for "${exportObj.entryFile}"`,
    );
  }
}
