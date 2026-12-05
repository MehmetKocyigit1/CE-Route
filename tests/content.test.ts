import assert from "node:assert/strict";
import { test } from "node:test";
import { branchContents, branches } from "../src/content";
import { validateContent } from "../src/content/validate";

test("içerik dosyaları geçerli", () => {
  assert.deepEqual(validateContent(branches, branchContents), []);
});
