// @vitest-environment jsdom
import { test, expect, vi, afterEach } from "vitest";
import { render, fireEvent, cleanup, screen } from "@testing-library/react";
import { App } from "../src/main";
window.scrollTo = vi.fn();
afterEach(() => {
  cleanup();
  localStorage.clear();
});
const click = (name: RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));
const paths = [
  [/打開昨天/, /^800 元$/],
  [/替右邊/, /兩份都改/, /^80 元$/],
  [/啟用 Git/, /顯示隱藏/, /^0 個$/],
  [/把菜單改成/, /選好這份/, /再改成/, /^90 元$/],
  [/把這個資料夾/, /只取消筆記/, /^90 元$/],
  [/提交已選好的內容/, /^藍色$/],
];
test.each(paths.map((path, id) => ({ path, id })))(
  "第 $id 課可以完成並保留進度",
  ({ path, id }) => {
    // 準備
    const { container } = render(<App />);
    // 操作
    fireEvent.click(container.querySelectorAll(".trail button")[id]);
    path.forEach(click);
    // 驗證
    expect(screen.getByText("✓ 本課完成")).toBeTruthy();
    expect(JSON.parse(localStorage.getItem("cafe12")!)).toEqual([id]);
  },
);
test("重選草稿會提交 95 元，未過關", () => {
  const { container } = render(<App />);
  fireEvent.click(container.querySelectorAll(".trail button")[5]);
  click(/重新選取手上/);
  click(/提交已選好的內容/);
  expect(screen.getByText(/這次記錄了 95/)).toBeTruthy();
  expect(localStorage.getItem("cafe12")).toBeNull();
});
