import { expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
test("用隔離的 Git 倉庫比對第 3 至 6 課", () => {
  const cwd = mkdtempSync(join(tmpdir(), "git-studio-"));
  const git = (...args: string[]) =>
    execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      env: {
        ...process.env,
        GIT_CONFIG_GLOBAL: join(cwd, "no-config"),
        GIT_CONFIG_NOSYSTEM: "1",
        GIT_DIR: join(cwd, ".git"),
        GIT_WORK_TREE: cwd,
        GIT_INDEX_FILE: join(cwd, ".git/index"),
      },
    }).trim();
  const menu = (v: string) => writeFileSync(join(cwd, "menu.html"), v);
  try {
    menu("80");
    git("init", "-b", "main");
    git("config", "user.name", "Studio");
    git("config", "user.email", "studio@example.invalid");
    expect(git("status", "--short")).toContain("?? menu.html");
    git("add", "menu.html");
    git("commit", "-m", "initial");
    menu("90");
    writeFileSync(join(cwd, "memo.txt"), "notes");
    git("add", ".");
    git("restore", "--staged", "memo.txt");
    menu("95");
    expect(git("status", "-sb")).toContain("MM menu.html");
    expect(git("show", ":menu.html")).toBe("90");
    expect(git("show", "HEAD:menu.html")).toBe("80");
    git("commit", "-m", "price");
    expect(git("show", "HEAD:menu.html")).toBe("90");
    expect(git("ls-tree", "--name-only", "HEAD")).toBe("menu.html");
    expect(readFileSync(join(cwd, "menu.html"), "utf8")).toBe("95");
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
