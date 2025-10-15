const {
  makeIframeCss,
  makeInjectionScript,
  remainingDelay,
} = require("../src/utils");

describe("utils", () => {
  test("makeIframeCss contains host and src selectors", () => {
    const css = makeIframeCss();
    expect(css).toContain('iframe[src*="ws-edt-cd.wigorservices.net"]');
    expect(css).toContain(":host iframe");
  });

  test("makeInjectionScript returns a string containing document and MutationObserver", () => {
    const s = makeInjectionScript();
    expect(typeof s).toBe("string");
    expect(s).toContain("MutationObserver");
    expect(s).toContain("document.head");
  });

  test("remainingDelay gives 0 when elapsed > minDelay", () => {
    const past = Date.now() - 6000;
    expect(remainingDelay(past, 5000)).toBe(0);
  });

  test("remainingDelay gives positive when less than minDelay", () => {
    const past = Date.now() - 2000;
    const rem = remainingDelay(past, 5000);
    expect(rem).toBeGreaterThan(0);
    expect(rem).toBeLessThanOrEqual(3000 + 50); // allow small clock drift
  });
});
