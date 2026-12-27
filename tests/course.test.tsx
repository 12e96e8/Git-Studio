// @vitest-environment jsdom
import { test, expect, vi, afterEach } from "vitest";
import { render, fireEvent, cleanup } from "@testing-library/react";
import { missions } from "../src/course";
import { initial, run } from "../src/lab";
import { App } from "../src/main";
import { byId, allCases } from "../src/data/content";
import { BeforeAfter } from "../src/Diagram";
window.scrollTo = vi.fn();
afterEach(() => {
  cleanup();
  localStorage.clear();
});
test.each(missions.map((m, i) => ({ m, i })))(
  "任務 $i 選錯可重試，重玩不重複加分",
  ({ m, i }) => {
    // 準備
    const { container: el } = render(<App />);
    fireEvent.click(el.querySelectorAll(".switcher button")[1]);
    const c = byId[m[1]].cases[m[2]];
    const options = () => [
      ...el.querySelectorAll("[data-missions] .quest .option"),
    ];
    const click = (txt: string) =>
      fireEvent.click(
        options().find(
          (x) =>
            x.textContent?.startsWith(txt) &&
            (!x.querySelector("code") ||
              x.querySelector("code")?.textContent === txt),
        )!,
      );
    const command = i === 9 ? "git fetch origin" : c.cmd;
    // 操作
    fireEvent.click(el.querySelectorAll(".chapter")[i]);
    click(m[8]);
    expect(el.querySelector("[data-missions] .quest .unsafe")).toBeTruthy();
    for (let j = 0; j < 2; j++) {
      if (j)
        fireEvent.click(el.querySelector("[data-missions] .quest .ghost")!);
      click(command);
      click(i === 9 ? "版本 D" : c.options[c.correct]);
      // 驗證
      expect(el.querySelector(".xp")?.textContent).toContain("10 XP");
      expect(el.querySelector("[data-missions] .quest")?.textContent).toContain(
        "任務完成",
      );
      expect(el.querySelectorAll(".lesson-grid .cell")).toHaveLength(3);
    }
  },
);
test.each(allCases)("百科 $key 可呈現前後對照", ({ c }) => {
  const { container } = render(<BeforeAfter item={c} />);
  expect(container.querySelectorAll(".v10-compare-row").length).toBeGreaterThan(
    0,
  );
});
test("提交不會納入後續草稿", () => {
  const saved = run(initial, 'git commit -m "改價"');
  expect(saved.history).toEqual([80, 90]);
  expect(saved.work).toBe(95);
  expect(run(saved, "git diff").message).toContain("+ 拿鐵 $95");
});
test("取消暫存和還原工作檔的目的地不同", () => {
  expect(run(initial, "git restore --staged menu.html")).toMatchObject({
    work: 95,
    index: 80,
  });
  expect(run(initial, "git restore menu.html")).toMatchObject({
    work: 90,
    index: 90,
  });
});
test("重選後提交最新價格", () => {
  const picked = run(initial, "git add menu.html");
  expect(run(picked, 'git commit -m "再次改價"').history).toEqual([80, 95]);
});
