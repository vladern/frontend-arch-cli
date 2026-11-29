import { describe, expect, it } from "vitest";
import { formatHelpText, parseCliArgs } from "../../src/cli/args.js";

describe("CLI — Argument Parser", () => {
  it("parses empty args with defaults", () => {
    expect(parseCliArgs([])).toEqual({
      help: false,
      version: false,
      overwrite: false,
    });
  });

  it("parses positional target directory and flags", () => {
    expect(parseCliArgs(["my-frontend", "--overwrite"])).toEqual({
      help: false,
      version: false,
      overwrite: true,
      targetDir: "my-frontend",
    });
  });

  it("recognizes --help / -h and --version / -v", () => {
    expect(parseCliArgs(["-h"]).help).toBe(true);
    expect(parseCliArgs(["--help"]).help).toBe(true);
    expect(parseCliArgs(["-v"]).version).toBe(true);
    expect(parseCliArgs(["--version"]).version).toBe(true);
  });

  it("renders readable help output mentioning npx usage", () => {
    const help = formatHelpText();
    expect(help).toContain("create-fe-arch");
    expect(help).toContain("--overwrite");
  });
});
