import en from '@/i18n/en.json';
import kk from '@/i18n/kk.json';
import ky from '@/i18n/ky.json';
import ru from '@/i18n/ru.json';
import tr from '@/i18n/tr.json';
import uk from '@/i18n/uk.json';
import uz from '@/i18n/uz.json';

type Tree = { [key: string]: string | string[] | Tree };

const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;
const PLACEHOLDER = /{{\s*(\w+)\s*}}/g;

function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const result = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    if (key === '_needsNativeReview') continue;
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      result.set(path, value);
    } else if (!Array.isArray(value)) {
      for (const [nested, text] of flatten(value, path)) result.set(nested, text);
    }
  }
  return result;
}

function byBase(tree: Tree): Map<string, Set<string>> {
  const result = new Map<string, Set<string>>();
  for (const [path, text] of flatten(tree)) {
    const base = path.replace(PLURAL_SUFFIX, '');
    const names = result.get(base) ?? new Set<string>();
    for (const match of text.matchAll(PLACEHOLDER)) names.add(match[1] ?? '');
    result.set(base, names);
  }
  return result;
}

const reference = byBase(en as Tree);
const locales: Record<string, Tree> = { ru, kk, uz, ky, tr, uk };

describe.each(Object.entries(locales))('%s locale', (_code, tree) => {
  const target = byBase(tree);

  it('has the same keys as English', () => {
    expect([...target.keys()].sort()).toEqual([...reference.keys()].sort());
  });

  it('keeps the placeholders of English', () => {
    for (const [base, names] of reference) {
      const own = target.get(base);
      if (!own) continue;
      expect({ base, names: [...own].sort() }).toEqual({ base, names: [...names].sort() });
    }
  });
});
