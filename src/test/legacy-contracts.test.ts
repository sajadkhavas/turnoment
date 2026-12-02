import { describe, it } from "vitest";

// Older contract files run real assertions at module load rather than defining
// Vitest suites. Execute each once and retain a separate result for each file.
const contracts = import.meta.glob("../lib/**/*.spec.ts");
describe("Existing contract assertions", () => {
  it.each(Object.entries(contracts))("%s", async (_name, load) => {
    await load();
  });
});
