// 單檔實驗。沒有被選取的修改不會跟著提交。
export type State = {
  work: number;
  index: number;
  history: number[];
  message: string;
};
export const initial: State = {
  work: 95,
  index: 90,
  history: [80],
  message: "先預測一下，現在提交會記住多少元？",
};
export const commands = [
  "git status -sb",
  "git diff",
  "git diff --staged",
  "git add menu.html",
  'git commit -m "更新菜單"',
  "git restore --staged menu.html",
  "git restore menu.html",
  "git log --oneline",
];
export function run(s: State, raw: string): State {
  const { work: w, index: i, history: h } = s,
    a = h.at(-1)!,
    cmd = raw.trim();
  const put = (message: string, change: Partial<State> = {}) => ({
    ...s,
    ...change,
    message,
  });
  const diff = (x: number, y: number) =>
    x === y ? "兩份內容相同，沒有差異。" : "− 拿鐵 $" + x + "\n+ 拿鐵 $" + y;
  if (cmd === "git status -sb" || cmd === "git status -s")
    return put(
      (cmd.endsWith("sb") ? "## main\n" : "") +
        (a === i && w === i
          ? "工作目錄乾淨"
          : (a === i ? " " : "M") +
            (w === i ? " " : "M") +
            " menu.html\n左欄 M 代表已暫存，右欄 M 代表另有未暫存的修改。"),
    );
  if (cmd === "git status")
    return put(
      [a !== i ? "已暫存 menu.html" : "", w !== i ? "未暫存 menu.html" : ""]
        .filter(Boolean)
        .join("\n") || "工作目錄乾淨",
    );
  if (cmd === "git diff") return put(diff(i, w));
  if (["git diff --staged", "git diff --cached"].includes(cmd))
    return put(diff(a, i));
  if (cmd === "git diff HEAD") return put(diff(a, w));
  if (
    ["git add menu.html", "git add .", "git add -u", "git add -A"].includes(cmd)
  )
    return put("選好 " + w + " 元。還沒建立新版本。", { index: w });
  if (/^git commit -m ("[^"]+"|'[^']+'|[^\s"']+)$/.test(cmd))
    return a === i
      ? put("沒有待提交的修改。")
      : put("已提交 " + i + " 元。工作檔仍是 " + w + " 元。", {
          history: [...h, i],
        });
  if (cmd === "git restore --staged menu.html")
    return put("取消暫存。工作檔仍是 " + w + " 元。", { index: a });
  if (cmd === "git restore menu.html")
    return put("用暫存區內容覆寫工作檔。", { work: i });
  if (cmd === "git log --oneline")
    return put(
      h
        .map((v, n) => "版本 " + (n + 1) + " · 拿鐵 $" + v)
        .reverse()
        .join("\n"),
    );
  return put("此單檔模擬只接受下方列出的常用寫法。請選一個再試。");
}
