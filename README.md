# Rolldown `lazyBarrel` + `transform.inject` reproduction

With `experimental.lazyBarrel: true`, the build fails with `LAZY_BARREL_UNLOADED_BINDING` when all
of these are true:

- a package declares `"sideEffects": false` (`packages/cjs-lib`);
- its entry is CommonJS and assigns a named export (`exports.foo = …`);
- that file uses a global that `transform.inject` replaces with an import (`process`);
- the importer uses a default import of the package (`src/entry.js`).

Rolldown injects the import but does not load the injected module, then fails at link time.

## Run

```sh
npm install
npm run build       # lazyBarrel: true  -> fails
npm run build:off   # lazyBarrel: false -> OK
```

To try another Rolldown version:

```sh
npm install --no-save rolldown@1.2.6 && npm run build
```

## Results

| Rolldown | `lazyBarrel: true` |
|----------|--------------------|
| 1.2.6    | OK                 |
| 1.3.4    | fails              |
| 1.4.0    | fails              |
| 1.5.0    | fails              |

## Actual

```
[LAZY_BARREL_UNLOADED_BINDING] Cannot fully resolve "default" imported from "process-shim", because `experimental.lazyBarrel` did not load a module it may come from.
   ╭─[ packages/cjs-lib/index.js:1:1 ]
   │
 1 │ exports.foo = process.env.FOO;
   │ │
   │ ╰─ This import is used
   │
   │ Note: This is a Rolldown bug. Please report it at https://github.com/rolldown/rolldown/issues. Set `experimental.lazyBarrel: false` to work around it.
───╯
```

## Expected

The build succeeds and `process-shim` is bundled, as on 1.2.6 and with `lazyBarrel: false`.

## Each of these changes makes the build pass on 1.5.0

- `lazyBarrel: false`.
- Removing `"sideEffects": false` from `packages/cjs-lib/package.json`.
- Writing `packages/cjs-lib/index.js` as `module.exports = { foo: process.env.FOO };`.
- Using a named import in `src/entry.js`: `import { foo } from "cjs-lib"`.

## Real-world case

A webpack UMD library bundle (`module.exports = e()` / `exports.Name = e()`) that declares
`"sideEffects": false` and references `process` and `Buffer`, built with Vite 8.4.1 and
`vite-plugin-node-polyfills` 0.28.0, which sets `transform.inject` for those globals. It worked on
Vite 8.2.2 (Rolldown 1.2.6).
