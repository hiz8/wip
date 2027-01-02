// `href` / `src` 属性が指す、ビルド成果物の `/assets/<ファイル名>`。
const ASSET_REF = /\s(?:href|src)="\/assets\/([^"?#]+)"/gu;

/**
 * プリレンダー済み HTML が参照する `/assets/` のファイルのうち、出力されていないものを返す。
 * HTML 側の参照名とファイル名のハッシュが食い違うと、ビルドは成功したまま配信時に 404 になる。
 */
export function findMissingAssetRefs(html: string, existingAssets: ReadonlySet<string>): string[] {
  const missing = new Set<string>();
  for (const [, fileName] of html.matchAll(ASSET_REF)) {
    if (fileName !== undefined && !existingAssets.has(fileName)) missing.add(fileName);
  }
  return [...missing];
}
