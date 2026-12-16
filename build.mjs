import { rolldown, VERSION } from "rolldown";

const lazyBarrel = process.argv[2] !== "off";
try {
    const bundle = await rolldown({
        input: "src/entry.js",
        transform: { inject: { process: "process-shim" } },
        experimental: { lazyBarrel },
    });
    await bundle.generate({ format: "esm" });
    console.log(`rolldown ${VERSION}, lazyBarrel: ${lazyBarrel} -> OK`);
} catch (error) {
    console.log(`rolldown ${VERSION}, lazyBarrel: ${lazyBarrel} -> FAILED`);
    console.log(error.message);
}
