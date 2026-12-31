import { expect, test } from "vitest";
import en from "./en.json";
import ja from "./ja.json";

function keys(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" && child !== null
      ? keys(child, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

test("日英のUI文言は同じキーを持つ", () => {
  expect(keys(en).sort()).toEqual(keys(ja).sort());
});
