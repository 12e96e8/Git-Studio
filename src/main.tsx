import { useState } from "react";
import { createRoot } from "react-dom/client";
import { chapters, missions } from "./course";
import { lessons, byId, titleOf } from "./data/content";
import { Icon, BeforeAfter } from "./Diagram";
import { initial, commands, run } from "./lab";
import "./theme.css";
import "./diagrams.css";
import "./style.css";

import { Intro, loadStars } from "./Intro";
const key = "studio11-cafe-v1";
function load() {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(key) || "[]");
    return missions
      .map((_, i) => i)
      .filter((i) => Array.isArray(list) && list.includes(i));
  } catch {
    return [];
  }
}
const titles = ["學習冒險", "自由練習", "指令百科"];
const navOrder = [0, 2, 1];
export function App() {
  const [basic, mode] = useState(true),
    [stars, award] = useState(loadStars);
  function win(i: number) {
    if (stars.includes(i)) return;
    const list = [...stars, i];
    award(list);
    try {
      localStorage.setItem("cafe12", JSON.stringify(list));
    } catch {
      warn(true);
    }
  }
  const [done, save] = useState(load),
    [page, go] = useState(0),
    [id, select] = useState(() =>
      Math.max(
        0,
        missions.findIndex((_, i) => !done.includes(i)),
      ),
    ),
    [ref, open] = useState<[string, number]>(["add", 0]),
    [query, search] = useState(""),
    [offline, warn] = useState(false);
  function finish() {
    if (done.includes(id)) return;
    const list = [...done, id];
    save(list);
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {
      warn(true);
    }
  }
  function nav(n: number) {
    go(n);
    window.scrollTo(0, 0);
  }
  function study(i: number) {
    select(i);
    nav(0);
  }
  function read(k: string, n: number) {
    open([k, n]);
    search("");
    nav(2);
  }
  const [ch, k, n, title, problem] = missions[id];
  return (
    <div className="app">
      <aside className="side">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="branch" />
          </span>
          <b>
            Git Studio <span>X</span>
          </b>
        </div>
        <nav className="nav">
          {navOrder.map((i) => (
            <button
              key={titles[i]}
              className={page === i ? "active" : ""}
              onClick={() => nav(i)}
            >
              <Icon name={["map", "terminal", "book"][i]} />
              {titles[i]}
            </button>
          ))}
        </nav>
        <div className="side-footer">
          <b>咖啡店開發日誌</b>
          <p>
            入門 {stars.length} / 6　實戰 {done.length} / 16
          </p>
          <progress value={done.length + stars.length} max={22} />
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <b>
            {titles[page]}　{page === 0 && (basic ? "從零開始" : chapters[ch])}
          </b>
          <span className="xp">
            <Icon name="trophy" />
            {(done.length + stars.length) * 10} XP
          </span>
        </header>
        {offline && <p role="alert">瀏覽器無法保存進度，關閉後會遺失。</p>}
        <div hidden={page !== 0} className="page">
          <div className="switcher">
            <button aria-pressed={basic} onClick={() => mode(true)}>
              入門六課
            </button>
            <button aria-pressed={!basic} onClick={() => mode(false)}>
              實戰任務
            </button>
          </div>
          <div hidden={!basic}>
            <Intro
              stars={stars}
              win={win}
              play={() => {
                mode(false);
                study(1);
              }}
            />
          </div>
          <div data-missions hidden={basic}>
            <section className="hero">
              <div>
                <div className="label">海風咖啡　/　{chapters[ch]}</div>
                <h1>{title}</h1>
                <p>{problem}</p>
              </div>
              <div className="shop" aria-label="海風咖啡店插圖">
                <div className="awning" />
                <div className="glass">
                  <svg viewBox="0 0 110 90" width="102" aria-hidden="true">
                    <path
                      d="M72 42Q106 37 94 58Q90 66 69 64"
                      stroke="#fff"
                      strokeWidth="7"
                      fill="none"
                    />
                    <path d="M16 34H79Q80 75 49 75Q17 75 16 34" fill="#fff" />
                    <ellipse cx="47" cy="36" rx="29" ry="6" fill="#975a33" />
                    <path
                      d="M30 24Q19 18 30 7M48 24Q37 18 48 7M66 24Q55 18 66 7"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <rect
                      x="9"
                      y="77"
                      width="78"
                      height="5"
                      fill="#ffd486"
                      rx="3"
                    />
                  </svg>
                  <strong>
                    海風咖啡<small>SEASIDE CAFÉ</small>
                  </strong>
                </div>
              </div>
            </section>
            <Task
              key={id}
              id={id}
              finish={finish}
              done={done}
              next={study}
              read={() => read(k, n)}
            />
            <h2 className="section-title">想解決哪個問題？</h2>
            <input
              className="search"
              placeholder="搜尋問題或指令，例如「菜單」、「同事」、stash"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <div className="mapgrid">
              {missions.map(
                ([group, cmd, , t, p], i) =>
                  [chapters[group], cmd, t, p]
                    .join("")
                    .toLowerCase()
                    .includes(query.trim().toLowerCase()) && (
                    <button
                      key={i}
                      className={"chapter " + (i === id ? "current" : "")}
                      onClick={() => study(i)}
                    >
                      <span className="label">
                        {chapters[group]}{" "}
                        {done.includes(i)
                          ? " · ✓ 已完成"
                          : i === id
                            ? " · 目前任務"
                            : ""}
                      </span>
                      <b>{t}</b>
                    </button>
                  ),
              )}
            </div>
            <p className="nohit">沒有符合的任務。可到指令百科查詢其他情境。</p>
          </div>
        </div>
        <div className="page" hidden={page !== 1}>
          <Lab />
        </div>
        <div className="page" hidden={page !== 2}>
          <Book key={ref.join()} start={ref} />
        </div>
      </main>
    </div>
  );
}

function Board({
  labels,
  before,
  after,
  show,
}: {
  labels: string;
  before: string;
  after: string;
  show: boolean;
}) {
  const a = before.split("/"),
    b = after.split("/");
  return (
    <div className="board">
      {labels.split("/").map((label, i) => (
        <div
          className={"cell " + (show && a[i] !== b[i] ? "changed" : "")}
          key={i}
        >
          <span>
            <Icon name={["home", "book", "branch"][i]} />
            {label}
          </span>
          <div className="ticket">
            {a[i].includes("$") && <div className="cup">☕</div>}
            {show && a[i] !== b[i] ? (
              <>
                <small>原本 {a[i]}</small>
                <strong>↓ {b[i]}</strong>
              </>
            ) : (
              <>
                <strong>{a[i]}</strong>
                {show && <small>維持原樣</small>}
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
function Task({
  id,
  done,
  finish,
  next,
  read,
}: {
  id: number;
  done: number[];
  finish: () => void;
  next: (i: number) => void;
  read: () => void;
}) {
  const [, k, n, , , labels, a, b, bad, wrong, right, why] = missions[id],
    c = byId[k].cases[n];
  const [step, set] = useState(0),
    [err, feedback] = useState(""),
    [hint, toggle] = useState(true);
  const questions: Record<number, string> = {
    0: "現在能從 Git 找回第一版菜單了嗎？",
    3: "如果現在直接提交，歷史裡會是哪個價錢？",
    4: "已選好的新價格是多少元？",
    5: "畫面最上面會是哪一版？",
    6: "你現在在哪條分支上工作？",
    7: "這次會額外建立一筆合併提交嗎？",
    9: "只下載更新後，你本機的 main 會在哪一版？",
    11: "撤銷後，歷史中還找得到錯誤版本 B 嗎？",
    12: "未追蹤的新檔也會被收起來嗎？",
    15: "原資料夾會被切換成 main 嗎？",
  };
  const [flip] = useState(() => Math.random() < 0.5),
    [offset] = useState(() => Math.floor(Math.random() * c.options.length));
  const choices = [
    [id === 9 ? "git fetch origin" : c.cmd, right],
    [bad, wrong],
  ];
  const nextId = missions.findIndex((_, i) => i > id && !done.includes(i)),
    later =
      nextId >= 0
        ? nextId
        : missions.findIndex((_, i) => i !== id && !done.includes(i));
  function proceed() {
    feedback("");
    set(step + 1);
    if (step === 1) finish();
  }
  const output: Record<number, string> = {
    3: "已暫存　menu.html  80 → 90\n未暫存　menu.html  90 → 95",
    4: "− 拿鐵 $80　　+ 拿鐵 $90",
    5: "C 加蛋糕　→　B 改價　→　A 開店",
  };
  return (
    <>
      <div className="lesson-grid mt">
        <section className="card">
          <div className="between">
            <h2>{step === 2 ? "模擬結果" : "現在的狀況"}</h2>
            <span className="pill">
              {["選做法", "預測結果", "驗證完成"][step]}
            </span>
          </div>
          <Board labels={labels} before={a} after={b} show={step === 2} />
          {step === 2 && a !== b && (
            <button
              className="btn light"
              onClick={() => {
                set(1);
                feedback("重新預測不會扣分。");
              }}
            >
              再看操作前
            </button>
          )}
          {step === 2 ? (
            <div className="result">
              {output[id] && <pre>{output[id]}</pre>}
              <b>為什麼這樣做？</b>
              <p>{why}</p>
            </div>
          ) : (
            <p className="muted">
              {[
                "Git 能讓你回到以前記錄過的版本。先替這個資料夾啟用它。",
                "中間是下次要提交的內容。只需要改變中間這一格。",
                "留意中間的價格。手上的草稿和已經選好的內容可以不同。",
              ][id] || "先想想哪些資料需要改變，哪些應該保留。"}
            </p>
          )}
        </section>
        <section className="card quest">
          <h2>
            {step === 0
              ? "你會怎麼做？"
              : step === 1
                ? questions[id] || c.question
                : "✓ 任務完成"}
          </h2>
          {step === 0 ? (
            <>
              {[+flip, 1 - Number(flip)].map((i) => (
                <button
                  className="option"
                  key={i}
                  onClick={() =>
                    i
                      ? feedback(
                          choices[i][1] +
                            "，和這次的目標不同。" +
                            (id === 10 ? "這會丟掉 95 元草稿。" : "") +
                            "模擬尚未改動，可以再選一次。",
                        )
                      : proceed()
                  }
                >
                  <code>{choices[i][0]}</code>
                  {hint && <span>{choices[i][1]}</span>}
                </button>
              ))}
              <button className="btn ghost" onClick={() => toggle(!hint)}>
                {hint ? "隱藏中文，練習認指令" : "看不懂指令？顯示中文提示"}
              </button>
            </>
          ) : step === 1 ? (
            <>
              <pre>{choices[0][0]}</pre>
              {(id === 9 ? ["版本 D", "版本 A", "版本 B"] : c.options).map(
                (_, i, arr) => {
                  const j = (i + offset) % arr.length;
                  return (
                    <button
                      className="option"
                      key={i}
                      onClick={() =>
                        j === c.correct
                          ? proceed()
                          : feedback("再想一下。" + why)
                      }
                    >
                      {arr[j]}
                    </button>
                  );
                },
              )}
              <button
                className="btn ghost"
                onClick={() => {
                  set(0);
                  feedback("");
                }}
              >
                改選做法
              </button>
            </>
          ) : (
            <>
              <pre>{choices[0][0]}</pre>
              <p>已取得本關 10 XP，複習不重複計分。</p>
              <button
                className="btn primary full"
                onClick={() =>
                  later >= 0 ? next(later) : next((id + 1) % missions.length)
                }
              >
                {later >= 0
                  ? "下一關 · " + missions[later][3]
                  : "全數通關，換題複習"}
              </button>
              <button className="btn ghost" onClick={() => set(0)}>
                再試一次
              </button>
            </>
          )}
          {err && (
            <p role="status" className="unsafe">
              {err}
            </p>
          )}
        </section>
      </div>
      <details>
        <summary>想深入了解？查看專業術語和參數差異</summary>
        <p>{id === 9 ? why : c.why}</p>
        <p>{c.trap}</p>
        <button className="btn light" onClick={read}>
          查閱 git {k} 的不同情境
        </button>
      </details>
    </>
  );
}
function Lab() {
  const [s, update] = useState(initial),
    [cmd, type] = useState(""),
    [prev, remember] = useState(initial);
  const line = (v: typeof s) =>
    [v.work, v.index, v.history.at(-1)].map((x) => "拿鐵 $" + x).join("/");
  function apply(v: typeof s) {
    remember(s);
    update(v);
  }
  return (
    <>
      <div className="header">
        <h1>自由練習</h1>
        <button
          className="btn"
          onClick={() => {
            remember(initial);
            update(initial);
            type("");
          }}
        >
          重來
        </button>
      </div>
      <section className="card">
        <h2>挑戰 · 提交 90 元，讓手上的菜單維持 95 元</h2>
        <p>
          專案已有一版 80 元的菜單。你選了 90 元，又改成 95
          元。練習只會影響這份模擬菜單。
        </p>
        <Board
          labels="工作目錄/暫存區/最新提交"
          before={line(prev)}
          after={line(s)}
          show={line(prev) !== line(s)}
        />
        <div className="row">
          編輯 menu.html{" "}
          {[80, 90, 95, 100].map((p) => (
            <button
              className="btn"
              key={p}
              disabled={s.work === p}
              onClick={() =>
                apply({
                  ...s,
                  work: p,
                  message: "已修改工作檔，尚未重新選取。",
                })
              }
            >
              {p} 元
            </button>
          ))}
        </div>
        <div className="timeline">
          {s.history.map((p, i) => (
            <b key={i}>
              ● 第 {i + 1} 版　${p}
            </b>
          ))}
        </div>
        {s.history.at(-1) === 90 && s.work === 95 && (
          <div className="result">
            ✓ 挑戰完成。試試 git diff，看看草稿還有哪些變更。
          </div>
        )}
      </section>
      <section className="card mt">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            apply(run(s, cmd));
          }}
        >
          <div className="row">
            <input
              className="search"
              aria-label="Git 指令"
              placeholder="輸入 Git 指令，或點下方範例"
              value={cmd}
              onChange={(e) => type(e.target.value)}
            />
            <button className="btn primary">執行模擬</button>
          </div>
        </form>
        <pre role="status">{s.message}</pre>
        <div className="lab-cmds">
          {commands.map((x) => (
            <button key={x} onClick={() => type(x)}>
              {x}
            </button>
          ))}
        </div>
        <p className="muted">
          這裡只有一個已追蹤檔案。restore 不加 --staged
          會覆寫草稿。歷史只顯示價格快照。
        </p>
      </section>
    </>
  );
}
function Book({ start }: { start: [string, number] }) {
  const [q, search] = useState(""),
    [id, pick] = useState(start[0]),
    [i, change] = useState(start[1]),
    [all, expand] = useState(false);
  const l = byId[id],
    c = l.cases[i],
    match = (x: string) => x.toLowerCase().includes(q.trim().toLowerCase());
  const found = lessons.filter((x) =>
    match(
      [titleOf(x), x.title, ...x.cases.map((v) => v.cmd + v.goal)].join(" "),
    ),
  );
  return (
    <>
      <h1>指令百科</h1>
      <div className="reference-layout mt">
        <aside className="card index">
          <input
            placeholder="搜尋需求、指令或參數"
            aria-label="搜尋指令"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <div className="ref-list">
            {found.map((x) => (
              <button
                key={x.id}
                className={id === x.id ? "active" : ""}
                onClick={() => {
                  pick(x.id);
                  change(
                    Math.max(
                      0,
                      x.cases.findIndex((v) => match(v.cmd + v.goal)),
                    ),
                  );
                  expand(false);
                }}
              >
                <b>{titleOf(x)}</b>
                {x.chapter !== 0 && <small>{x.title}</small>}
              </button>
            ))}
            {!found.length && "找不到項目，試著縮短關鍵字。"}
          </div>
        </aside>
        <section className="card ref-content">
          <h2>{titleOf(l)}</h2>
          <p>{l.definition}</p>
          <div className="cmd-options">
            {l.cases.map((v, j) => (
              <button
                key={j}
                className={i === j ? "active" : ""}
                onClick={() => {
                  change(j);
                  expand(false);
                }}
              >
                {v.cmd}
                {l.cases.filter((x) => x.cmd === v.cmd).length > 1 &&
                  " · " + v.goal}
              </button>
            ))}
          </div>
          <h3>{c.goal}</h3>
          <p>{c.setup || l.intro}</p>
          {c.risk && <p className="unsafe">{c.risk}</p>}
          <div className="result">
            <b>{c.result}</b>
            <p>{c.why}</p>
          </div>
          <label>
            <input
              type="checkbox"
              checked={all}
              onChange={() => expand(!all)}
            />{" "}
            包含沒有變動的區域
          </label>
          <BeforeAfter item={c} only={!all} highlight />
          <details>
            <summary>查語法、術語與常見誤解</summary>
            <pre>{l.syntax}</pre>
            <p>{c.trap}</p>
            {l.terms.map(([t, d]) => (
              <p key={t}>
                <b>{t}</b>　{d}
              </p>
            ))}
            <a href={l.source} target="_blank" rel="noreferrer">
              官方文件（需連網）
            </a>
          </details>
        </section>
      </div>
    </>
  );
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
