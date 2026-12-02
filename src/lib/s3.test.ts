import assert from "node:assert/strict";
import test from "node:test";

import { isUserProfilePhotoStorageKey, userProfilePhotoObjectKey } from "@/lib/s3";

test("userProfilePhotoObjectKey builds keys under the user-photos prefix", () => {
  assert.equal(
    userProfilePhotoObjectKey("usr_1", "photo.jpg"),
    "ressources/user-photos/usr_1/photo.jpg",
  );
});

test("userProfilePhotoObjectKey rejects traversal in file names", () => {
  assert.throws(() => userProfilePhotoObjectKey("usr_1", "../evil.jpg"));
});

test("isUserProfilePhotoStorageKey accepts keys for the user folder only", () => {
  const key = userProfilePhotoObjectKey("abc", "x.png");
  assert.equal(isUserProfilePhotoStorageKey("abc", key), true);
  assert.equal(isUserProfilePhotoStorageKey("other", key), false);
});