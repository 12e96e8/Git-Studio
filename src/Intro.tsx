import { useState } from "react";
import "./intro.css";
export function loadStars(): number[] {
  try {
    const saved = JSON.parse(localStorage.getItem("cafe12") || "[]");
    return [0, 1, 2, 3, 4, 5].filter(
      (i) => Array.isArray(saved) && saved.includes(i),
    );
  } catch {
    return [];
  }
}
// 每一課只有一個要解決的問題。先操作，再揭開術語。
const lessons = [
  [
    "認識 Git",
    "菜單改壞了，昨天那份還在嗎？",
    "今天不小心多打了一個 0，拿鐵變成 800 元。幸好你昨天用 Git 留了一份紀錄。",
    "先打開昨天的紀錄，比較兩份菜單。",
    "Git 是版本控制工具。你可以查看曾經記錄的內容。光是打開舊版，今天的檔案不會被改掉。",
    "git show HEAD:menu.html",
    "show 顯示內容。這裡 HEAD 指向昨天的最新提交，冒號後面是要看的檔案。",
  ],
  [
    "版本控制",
    "按了儲存，為什麼還要留一版？",
    "兩份菜單都從 80 元開始。這回只替右邊記錄一版，然後把兩份檔案都改成 90 元。",
    "比較一般存檔和留下版本紀錄的差別。",
    "兩份檔案都存成 90 元。右邊還能透過 Git 查到 80 元，因為改價前曾經提交。Git 不會自動記下每次存檔。",
    "git log --oneline",
    "log 列出提交歷史。--oneline 讓每筆提交只佔一行。沒有提交的草稿不會列在這裡。",
  ],
  [
    "git init",
    "讓新資料夾開始記錄版本",
    "現在從頭試一次。你新建了 cafe 資料夾，裡面有一份 80 元的菜單，還沒啟用 Git。",
    "在 cafe 裡啟用 Git，再打開隱藏項目。",
    "多出來的 .git 是這個專案存放版本資料的地方。menu.html 沒被改動，歷史也還是空的。",
    "git init -b main",
    "init 初始化本機儲存庫。-b main 指定第一條分支叫 main。PowerShell 可用 Get-ChildItem -Force 查看隱藏項目。",
  ],
  [
    "三個位置",
    "同一份菜單，怎麼有三個價格？",
    "接下來用已提交 80 元的練習專案。先改成 90 元、選好這份內容，再試寫 95 元。",
    "跟著按三次，留意每一次是哪個位置改變。",
    "你正在編輯 95 元，已選好 90 元，歷史仍是 80 元。三個位置代表同一檔案在不同時間留下的內容。",
    "git status -sb",
    "工作目錄是正在編輯的檔案。暫存區（Index）是準備提交的快照。HEAD 在這裡代表目前提交。-s 精簡顯示，-b 加上分支資訊。MM 的左 M 是已暫存的修改，右 M 是暫存後又做的修改。",
  ],
  [
    "git add",
    "只選菜單，別把私人筆記交出去",
    "菜單已從 80 改成 90 元。旁邊還有一份新建的私人筆記 memo.txt。這次只想選菜單。",
    "試著把菜單放入下次提交的清單。選錯可以取消。",
    "git add 會記住你選取當下的檔案內容。原檔留在工作目錄，歷史還沒更新。",
    "git add menu.html",
    "add 後面指定路徑。範例在專案根目錄，沒有忽略規則。git add . 會連新筆記一起選。git add -u 只處理已追蹤的變更，也包含刪除。",
  ],
  [
    "git commit",
    "店長核准 90 元，草稿要留 95 元",
    "90 元已經選好。你又把工作檔改成 95 元，店長說先記錄核准的價格。",
    "直接提交或再選一次菜單，看看結果有什麼不同。",
    "commit 記錄當下的暫存區。提交後，暫存區和最新提交相同，95 元草稿仍留在工作目錄。",
    'git commit -m "調整拿鐵價格"',
    "-m 後面是提交訊息。這一步只建立本機提交。你可以用 git diff 看 90 到 95 的修改，git diff --staged 此時沒有差異。",
  ],
];
function Cup() {
  return (
    <svg viewBox="0 0 144 100" width="120" aria-hidden="true">
      <ellipse cx="72" cy="85" rx="62" ry="10" fill="#8c552223" />
      <ellipse cx="72" cy="80" rx="57" ry="10" fill="#ebe3d6" />
      <path
        d="M101 40Q135 30 124 53Q119 63 100 63"
        stroke="#bd7650"
        strokeWidth="7"
        fill="none"
      />
      <path d="M24 32Q29 86 66 82Q105 84 110 32Z" fill="#dd905a" />
      <ellipse cx="67" cy="32" rx="43" ry="14" fill="#ffe2af" />
      <ellipse cx="67" cy="33" rx="37" ry="10" fill="#784128" />
      <path d="M67 40Q36 25 67 30Q97 25 67 40" fill="#ffe8bd" />
      <path
        d="M49 15Q42 9 49 3M67 15Q60 9 67 3M85 15Q78 9 85 3"
        fill="none"
        stroke="#c29771"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
function Menu({
  name,
  price,
  note,
}: {
  name: string;
  price: number;
  note: string;
}) {
  return (
    <article>
      <b>{name}</b>
      <div className="paper" key={price}>
        {price ? (
          <>
            <Cup />
            <span>
              拿鐵　<strong>${price}</strong>
            </span>
          </>
        ) : (
          <span>尚未打開</span>
        )}
      </div>
      <small>{note}</small>
    </article>
  );
}
export function Intro({
  stars,
  win,
  play,
}: {
  stars: number[];
  win: (i: number) => void;
  play: () => void;
}) {
  const [id, pick] = useState(() =>
    Math.max(
      0,
      lessons.findIndex((_, i) => !stars.includes(i)),
    ),
  );
  const [round, reset] = useState(0);
  function go(i: number) {
    pick(i);
    reset(round + 1);
    window.scrollTo(0, 0);
  }
  return (
    <div className="intro">
      <nav aria-label="選擇入門課程" className="trail">
        {lessons.map(([name], i) => (
          <button
            key={name}
            aria-current={id === i ? "step" : undefined}
            onClick={() => go(i)}
          >
            <b>{stars.includes(i) ? "✓" : i + 1}</b>
            {name}
          </button>
        ))}
      </nav>
      <Demo
        key={round}
        id={id}
        retry={() => go(id)}
        next={() => (id === 5 ? play() : go(id + 1))}
        finish={() => win(id)}
      />
    </div>
  );
}
function Demo({
  id,
  retry,
  next,
  finish,
}: {
  id: number;
  retry: () => void;
  next: () => void;
  finish: () => void;
}) {
  const [, title, story, goal, why, cmd, syntax] = lessons[id];
  const [phase, set] = useState(0),
    [memo, include] = useState(false),
    [selected, choose] = useState(false),
    [note, say] = useState(""),
    [log, write] = useState(""),
    [saved, save] = useState(0),
    [answer, answering] = useState(""),
    [pass, complete] = useState(false),
    [compare, view] = useState(false);
  const ready = [
    phase === 1,
    phase === 2,
    phase === 2,
    phase === 3,
    selected && !memo,
    saved === 90,
  ][id];
  function act(msg: string, line: string) {
    say(msg);
    write(line);
    answering("");
    view(false);
  }
  function advance() {
    set(phase + 1);
    act(messages[id][phase], lines[id][phase]);
  }
  const captions = [
    ["讀取昨天保存的檔案，不會改動今天的菜單。"],
    [
      "先選好菜單，再記下一份叫「初版菜單」的版本。",
      "列出 Git 已記住的版本。左邊沒有啟用 Git。",
    ],
    ["已建立空的本機儲存庫。", "列出所有項目，包含平常隱藏的資料夾。"],
    [
      "剛才只是編輯檔案。",
      "只選這個檔案。成功時 Git 通常不會印出訊息。",
      "main 是目前分支。第一個 M 表示已選了修改，第二個 M 表示選完又改過。",
    ],
  ];
  const actions = [
    ["打開昨天的菜單"],
    ["替右邊記錄 80 元版", "兩份都改成 90 元並存檔"],
    ["啟用 Git", "顯示隱藏項目"],
    ["把菜單改成 90 元", "選好這份 90 元菜單", "再改成 95 元並存檔"],
  ];
  const messages = [
    ["昨天是 80 元，今天仍是 800 元。你現在只是在看舊版。"],
    [
      "右邊多了一筆 80 元紀錄。兩份檔案目前一樣。",
      "比較下方的歷史。左邊沒有 Git 紀錄，右邊還能查到 80 元。",
    ],
    [
      "Git 已啟用。一般檔案清單看起來沒變，打開隱藏項目找找看。",
      "現在看得到 .git。裡面有管理資料，但還沒記錄第一版。",
    ],
    [
      "只有工作檔變成 90 元。",
      "中間也變成 90 元。右邊的歷史還沒變。",
      "95 元只出現在左邊。暫存區仍記著 90 元。",
    ],
  ];
  const lines = [
    ["git show HEAD:menu.html\n拿鐵 $80"],
    [
      'git add menu.html\ngit commit -m "初版菜單"',
      "git log --oneline\na13fc25 初版菜單",
    ],
    [
      "git init -b main\nInitialized empty Git repository in cafe/.git/",
      "Get-ChildItem -Force\n.git   menu.html",
    ],
    [
      "編輯 menu.html 並存檔",
      "git add menu.html",
      "git status -sb\n## main\nMM menu.html",
    ],
  ];
  const quiz = [
    [
      "只打開昨天的紀錄，今天的檔案是多少元？",
      "800 元",
      "80 元",
      "查看舊版不會覆寫檔案。",
    ],
    [
      "現在到右邊的 Git 歷史，能找到哪個價格？",
      "80 元",
      "90 元",
      "90 元只按了存檔，還沒有提交。",
    ],
    ["現在 Git 記住幾個菜單版本？", "0 個", "1 個", "初始化只準備好儲存庫。"],
    ["現在直接提交，會記住多少元？", "90 元", "95 元", "看中間已選好的那份。"],
    [
      "若再把菜單改成 100 元，沒有重新 add，暫存區是多少？",
      "90 元",
      "100 元",
      "選取當下的內容會留在暫存區。",
    ],
    [
      "換個情境。你選好藍色按鈕，又改成紅色。直接提交會記錄哪一種？",
      "藍色",
      "紅色",
      "紅色是後來才改的，還沒有重新選取。",
    ],
  ][id];
  const [reverse] = useState(() => Math.random() < 0.5);
  function stage(all: boolean) {
    choose(true);
    include(all || memo);
    act(
      all || memo
        ? "筆記也被選入了。再選菜單不會取消筆記，請單獨取消它。"
        : "只選好 90 元菜單，筆記仍留在左邊。",
      all ? "git add ." : "git add menu.html",
    );
  }
  const p = compare ? 0 : phase;
  const index =
    id === 3
      ? p >= 2
        ? 90
        : 80
      : id === 4
        ? selected && !compare
          ? 90
          : 80
        : selected && !compare
          ? 95
          : 90;
  return (
    <>
      <section className="hero">
        <div>
          <div className="label">海風咖啡　/　第 {id + 1} 課</div>
          <h1>{title}</h1>
          <p>{story}</p>
        </div>
        <div className="shop">
          <div className="awning" />
          <div className="glass">
            <Cup />
            <strong>
              海風咖啡<small>SEASIDE CAFÉ</small>
            </strong>
          </div>
        </div>
      </section>
      <div className="lesson-grid mt">
        <section className="card">
          <div className="between">
            <h2>{compare ? "操作前" : log ? "操作後" : "現在的菜單"}</h2>
            {log && (
              <button className="btn small" onClick={() => view(!compare)}>
                {compare ? "回到結果" : "對照操作前"}
              </button>
            )}
          </div>
          <div
            data-motion={
              compare
                ? ""
                : id === 4 && selected
                  ? "stage"
                  : id === 3 && phase === 2
                    ? "stage"
                    : id === 5 && saved
                      ? "commit"
                      : ""
            }
            className={"drawing " + (id < 3 ? "pair" : "")}
          >
            {id === 0 && (
              <>
                <Menu name="今天的檔案" price={800} note="menu.html" />
                <Menu
                  name="昨天的紀錄"
                  price={p ? 80 : 0}
                  note="Git 保存的版本"
                />
              </>
            )}
            {id === 1 && (
              <>
                <Menu
                  name="只有存檔"
                  price={p === 2 ? 90 : 80}
                  note="沒有 Git 紀錄"
                />
                <Menu
                  name="有用 Git 記錄"
                  price={p === 2 ? 90 : 80}
                  note={p ? "歷史中有 80 元版" : "還沒有紀錄"}
                />
              </>
            )}
            {id === 2 && (
              <>
                <Menu name="原來的菜單" price={80} note="檔案內容沒變" />
                <article>
                  <b>📂 cafe</b>
                  <div className="paper">
                    <span>📄 menu.html</span>
                    {p === 2 && <strong className="pop">📁 .git</strong>}
                  </div>
                  <small>{p ? "提交數量 0" : "普通資料夾"}</small>
                </article>
              </>
            )}
            {id >= 3 && (
              <>
                <Menu
                  name="正在編輯"
                  price={id === 3 ? [80, 90, 90, 95][p] : id === 4 ? 90 : 95}
                  note={id === 4 ? "另有 memo.txt" : "工作目錄"}
                />
                <Menu
                  name="下次要交"
                  price={index}
                  note={
                    id === 4 && memo && !compare
                      ? "⚠ 也選了 memo.txt"
                      : "暫存區"
                  }
                />
                <Menu
                  name="已經記錄"
                  price={saved && !compare ? saved : 80}
                  note={saved && !compare ? "第 2 版 · 第 1 版仍在" : "第 1 版"}
                />
              </>
            )}
          </div>
          <p className="result" role="status">
            {compare ? "正在對照本課起點，練習進度仍保留。" : note || goal}
          </p>
          {log && !compare && (
            <>
              <small>剛才的操作 · 示意</small>
              <pre>{log}</pre>
              {id < 4 && <p>{captions[id][phase - 1]}</p>}
            </>
          )}
        </section>
        <section className="card quest">
          <div className="between">
            <h2>{pass ? "✓ 本課完成" : ready ? "換你判斷" : "動手試試"}</h2>
            <button className="btn ghost" onClick={retry}>
              重來
            </button>
          </div>
          {compare ? (
            <button className="btn primary full" onClick={() => view(false)}>
              回到練習
            </button>
          ) : pass ? (
            <>
              <p>{why}</p>
              <button className="btn primary full" onClick={next}>
                {id === 5
                  ? "實戰 · 自己選指令"
                  : "下一課 · " + lessons[id + 1][0]}
              </button>
            </>
          ) : ready ? (
            <>
              <p>{quiz[0]}</p>
              {(reverse ? [2, 1] : [1, 2]).map((j) => (
                <button
                  className="option"
                  key={j}
                  onClick={() => {
                    if (j === 1) {
                      complete(true);
                      finish();
                    } else answering(quiz[3]);
                  }}
                >
                  {quiz[j]}
                </button>
              ))}
              {answer && <p className="unsafe">{answer}</p>}
            </>
          ) : id < 4 ? (
            <>
              <p>{goal}</p>
              <button className="btn primary full" onClick={advance}>
                {actions[id][phase]}
              </button>
            </>
          ) : id === 4 ? (
            <>
              <button className="option" onClick={() => stage(false)}>
                只選菜單<code>git add menu.html</code>
              </button>
              <button className="option" onClick={() => stage(true)}>
                把這個資料夾都選入<code>git add .</code>
              </button>
              {memo && (
                <button
                  className="btn primary full"
                  onClick={() => {
                    include(false);
                    act(
                      "筆記已取消暫存，原始筆記還在資料夾。",
                      "git restore --staged memo.txt",
                    );
                  }}
                >
                  只取消筆記的暫存
                </button>
              )}
            </>
          ) : saved ? (
            <>
              <p>這次記錄了 95 元。先前重新選取的動作更新了暫存區。</p>
              <button className="btn primary full" onClick={retry}>
                回到提交前再試
              </button>
            </>
          ) : (
            <>
              <button
                className="option"
                onClick={() => {
                  save(index);
                  act(
                    "歷史新增 " + index + " 元版。手上的草稿仍是 95 元。",
                    cmd + "\n[main c4a210f] 調整拿鐵價格",
                  );
                }}
              >
                提交已選好的內容<code>{cmd}</code>
              </button>
              <button
                className="option"
                disabled={selected}
                onClick={() => {
                  choose(true);
                  act(
                    "你重新選了 95 元。現在提交會記錄 95 元，試著提交看看，或按重來。",
                    "git add menu.html",
                  );
                }}
              >
                重新選取手上的草稿<code>git add menu.html</code>
              </button>
            </>
          )}
        </section>
      </div>
      <details>
        <summary>看懂指令與專業術語</summary>
        <pre>{cmd}</pre>
        <p>{syntax}</p>
      </details>
    </>
  );
}
