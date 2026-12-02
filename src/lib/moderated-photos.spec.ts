import { moderatedPhotoSchema, validatePhotoFile } from "./moderated-photos";
function check(ok: boolean, message: string) {
  if (!ok) throw new Error(message);
}
check(validatePhotoFile(null) !== null, "Missing file accepted");
check(
  validatePhotoFile(new File(["x"], "photo.svg", { type: "image/svg+xml" })) !== null,
  "SVG accepted",
);
check(
  validatePhotoFile(
    new File([new Uint8Array(5 * 1024 * 1024 + 1)], "photo.jpg", { type: "image/jpeg" }),
  ) !== null,
  "Oversized file accepted",
);
check(
  validatePhotoFile(new File(["x"], "photo.jpg", { type: "image/jpeg" })) === null,
  "Client should defer real image decoding to server",
);
const base = {
  id: "11111111-1111-4111-8111-111111111111",
  purpose: "avatar",
  position: 0,
  state: "pending",
  width: 512,
  height: 512,
  byteSize: 100,
  createdAt: "2026-10-24T00:00:00Z",
  reviewNote: "",
  subject: "Player",
  previewUrl: "/api/v1/media/photos/11111111-1111-4111-8111-111111111111/image/",
  canReview: false,
};
check(moderatedPhotoSchema.safeParse(base).success, "Valid moderation receipt rejected");
check(
  !moderatedPhotoSchema.safeParse({ ...base, previewUrl: "https://evil.invalid/image" }).success,
  "External preview URL accepted",
);
check(
  !moderatedPhotoSchema.safeParse({ ...base, state: "published" }).success,
  "Unknown moderation state accepted",
);
check(
  !moderatedPhotoSchema.safeParse({ ...base, position: 8 }).success,
  "Out of range gallery slot accepted",
);
console.log("Moderated photo receipts, safe preview paths and client upload limits passed.");

