import { describe, it, expect, vi } from "vitest";
import { organizerRequest } from "../organizer-api";
describe("Organizer API configuration", () => {
  it("fails closed when the API URL is missing", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "");
    const spy = vi.spyOn(globalThis, "fetch");
    try {
      await expect(organizerRequest("me/centers/")).rejects.toThrow("تنظیم نشده");
      expect(spy).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
      vi.unstubAllEnvs();
    }
  });
});
