// Resolves this project's "@/..." path alias for plain `node --experimental-strip-types`
// runs, so verification scripts can import the REAL layout modules instead of a
// reimplementation that would drift from them.
//
// "@/store" is stubbed: it reaches React and Zustand, which a geometry check has no use
// for, and the only thing the layout modules take from it is the SceneStep enum.
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '@/store') {
      return { url: pathToFileURL(path.join(root, 'scripts/verify/_store-stub.ts')).href, shortCircuit: true };
    }
    if (specifier.startsWith('@/')) {
      const target = path.join(root, specifier.slice(2));
      const withExt = target.endsWith('.ts') || target.endsWith('.tsx') ? target : `${target}.ts`;
      return { url: pathToFileURL(withExt).href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});
