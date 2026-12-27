import type { ReactNode } from "react";
import type { Case, Scene } from "./data/types";
export function Icon({ name }: { name: string }) {
  return (
    <svg
      className="icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <use href={`#i-${name}`} />
    </svg>
  );
}
export function sameScene(a: Scene, b: Scene) {
  const clean = (s: Scene) =>
    Object.fromEntries(Object.entries(s).filter(([key]) => key !== "title"));
  return JSON.stringify(clean(a)) === JSON.stringify(clean(b));
}
function Paper({ row }: { row: string[] }) {
  const [name, content, status] = row;
  const labels: Record<string, string> = {
    "?": "未追蹤",
    M: "修改",
    A: "新增",
    D: "刪除",
    R: "改名",
  };
  return (
    <div className={`v10-paper ${status === "D" ? "v10-deleted" : ""}`}>
      <div className="v10-paper-fold" />
      <div className="v10-paper-name">{name}</div>
      <div className="v10-paper-text">{content}</div>
      {status && (
        <span
          className={`v10-file-status ${status === "?" ? "untracked" : ""}`}
        >
          {labels[status] ?? status}
        </span>
      )}
    </div>
  );
}
function Folder() {
  return (
    <svg className="v10-folder-icon" viewBox="0 0 70 47" aria-hidden="true">
      <path
        d="M2 10V4h25l8 8h32v31H2Z"
        fill="#f7cd82"
        stroke="#ad762c"
        strokeWidth="1.5"
      />
      <path
        d="M2 16h65l-5 28H2Z"
        fill="#fbe2af"
        stroke="#ad762c"
        strokeWidth="1.5"
      />
    </svg>
  );
}
function Computer({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="v10-computer">
      <div className="v10-monitor">
        <div className="v10-monitor-screen">{children}</div>
      </div>
      <div className="v10-monitor-foot" />
      <strong>{label}</strong>
    </div>
  );
}
export function CommitGraph({
  scene: a,
}: {
  scene: Extract<
    Scene,
    {
      kind: "history";
    }
  >;
}) {
  const depth: Record<string, number> = {},
    coords: Record<
      string,
      {
        x: number;
        y: number;
        lane: number;
      }
    > = {};

  const parents = (n: (typeof a.nodes)[number]) =>
    n[1].split(",").filter(Boolean);

  function visit(n: (typeof a.nodes)[number]): number {
    if (depth[n[0]] !== undefined) return depth[n[0]];
    const ps = parents(n)
      .map((p) => a.nodes.find((x) => x[0] === p))
      .filter((x): x is typeof n => !!x);
    return (depth[n[0]] = ps.length ? 1 + Math.max(...ps.map(visit)) : 0);
  }

  a.nodes.forEach(visit);

  const used = new Set<string>();

  for (const n of a.nodes) {
    let lane = n[2];

    while (used.has(`${depth[n[0]]}:${lane}`)) lane++;

    used.add(`${depth[n[0]]}:${lane}`);

    coords[n[0]] = { x: 65 + depth[n[0]] * 155, y: 58 + lane * 112, lane };
  }

  const width = Math.max(290, 130 + Math.max(0, ...Object.values(depth)) * 155),
    height =
      112 + Math.max(0, ...Object.values(coords).map((x) => x.lane)) * 112;

  return (
    <div className="v10-graph">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="提交父子關係，從左至右為較早至較新"
      >
        {a.nodes.flatMap((n) =>
          parents(n)
            .filter((p) => coords[p])
            .map((p) => {
              const from = coords[p],
                to = coords[n[0]];
              return (
                <path
                  key={`${p}-${n[0]}`}
                  d={`M${from.x + 20} ${from.y} C${from.x + 60} ${from.y} ${to.x - 60} ${to.y} ${to.x - 20} ${to.y}`}
                  fill="none"
                  stroke="#8b9ab0"
                  strokeWidth="2.8"
                />
              );
            }),
        )}
        {a.nodes.map((n) => {
          const p = coords[n[0]],
            selected = a.head === `@${n[0]}` || a.refs[a.head] === n[0];
          const labels = Object.entries(a.refs)
            .filter(([, v]) => v === n[0])
            .map(([k]) =>
              k === a.head ? `HEAD → ${k}` : k.replace("tag:", "tag "),
            );
          if (a.head === `@${n[0]}`) labels.push("HEAD（detached）");
          const label = labels.join(" · ");
          return (
            <g key={n[0]}>
              <title>
                {n[3]}
                {label}
              </title>
              <circle
                cx={p.x}
                cy={p.y}
                r="19"
                fill={selected ? "#2949b8" : "#edf1f9"}
                stroke="#758ab2"
                strokeWidth="2"
              />
              <text
                x={p.x}
                y={p.y + 5}
                textAnchor="middle"
                fontSize="13"
                fontWeight="bold"
                fill={selected ? "#fff" : "#182a46"}
              >
                {n[0]}
              </text>
              <text
                x={p.x}
                y={p.y + 34}
                textAnchor="middle"
                fontSize="11"
                fill="currentColor"
              >
                {n[3].length > 13 ? n[3].slice(0, 12) + "…" : n[3]}
              </text>
              {label && (
                <>
                  <rect
                    x={p.x - 64}
                    y={p.y - 48}
                    width="128"
                    height="22"
                    rx="5"
                    fill={selected ? "#2949b8" : "#e5ebf8"}
                  />
                  <text
                    x={p.x}
                    y={p.y - 33}
                    fontSize="10"
                    textAnchor="middle"
                    fill={selected ? "#fff" : "#2949b8"}
                  >
                    {label.length > 22 ? label.slice(0, 21) + "…" : label}
                  </text>
                  <path d={`M${p.x} ${p.y - 26}v7`} stroke="#758ab2" />
                </>
              )}
            </g>
          );
        })}
      </svg>
      <div className="v10-graph-legend">
        {Object.entries(a.refs).map(([k, v]) => (
          <span key={k}>
            {k.replace("tag:", "tag ")} → {v}
          </span>
        ))}
        <span>
          HEAD →{" "}
          {a.head.startsWith("@") ? `${a.head.slice(1)}（detached）` : a.head}
        </span>
      </div>
      <div className="v10-caption">
        線代表父子關係；A、B 等為教學代號，不是真實 SHA。
      </div>
    </div>
  );
}
export function SceneBody({ scene: a }: { scene: Scene }) {
  switch (a.kind) {
    case "menu":
      return (
        <div className="v10-browser">
          <div className="v10-browser-bar">
            <i />
            <i />
            <i />
            <span>{a.name}</span>
          </div>
          <div className={`v10-cafe ${a.theme === "橙" ? "orange" : ""}`}>
            <div className="v10-cafe-banner">
              海風咖啡 <span>MENU</span>
            </div>
            <div className="v10-coffee">
              <svg
                viewBox="0 0 72 64"
                width="62"
                height="56"
                aria-hidden="true"
              >
                <ellipse cx="35" cy="53" rx="29" ry="6" fill="#c9b89d" />
                <path
                  d="M12 18h43v22q-4 12-21 12T12 40Z"
                  fill="#fff5db"
                  stroke="#ac7941"
                  strokeWidth="2"
                />
                <path
                  d="M55 24h5q13 0 7 12-4 6-12 5"
                  fill="none"
                  stroke="#ac7941"
                  strokeWidth="5"
                />
                <ellipse cx="33.5" cy="18" rx="21.5" ry="6" fill="#74492c" />
                <path
                  d="M27 8q-5-6 1-10M39 8q-5-6 1-10"
                  fill="none"
                  stroke="#a99180"
                  strokeWidth="2"
                />
              </svg>
              <div>
                <b>招牌咖啡</b>
                <strong>${a.price}</strong>
              </div>
            </div>
            {a.extra && (
              <div className="v10-extra">
                {a.extra.includes("照片") && (
                  <svg viewBox="0 0 40 27" width="42" aria-hidden="true">
                    <rect width="40" height="27" rx="3" fill="#c6e3f4" />
                    <circle cx="29" cy="6" r="4" fill="#ffd789" />
                    <path d="M0 21l12-11 8 8 8-7 12 10v6H0" fill="#4b9b95" />
                  </svg>
                )}
                {a.extra}
              </div>
            )}
          </div>
          <div className="v10-browser-code">price = {a.price}</div>
        </div>
      );
    case "files":
      return (
        <div className="v10-folder">
          <Folder />
          <div className="v10-papers">
            {a.rows.length ? (
              a.rows.map((r, i) => <Paper key={i} row={r} />)
            ) : (
              <span className="muted">沒有檔案</span>
            )}
          </div>
        </div>
      );
    case "tree":
      return (
        <div className="v10-tree">
          <div className="v10-tree-root">
            <Folder />
            <b>{a.title}</b>
          </div>
          {a.rows.map((s, i) => (
            <div
              key={i}
              className="v10-tree-row"
              style={{ paddingLeft: s.startsWith("  ") ? 30 : 12 }}
            >
              <span className="v10-tree-symbol">
                {s.includes("/") ? "▸" : "▤"}
              </span>
              {s.trim()}
            </div>
          ))}
        </div>
      );
    case "history":
      return <CommitGraph scene={a} />;
    case "terminal":
      return (
        <div className="v10-terminal">
          <div>
            <i />
            <i />
            <i />
            <span>TERMINAL · 教學節錄</span>
          </div>
          <pre>{a.text}</pre>
        </div>
      );
    case "diff":
      return (
        <div className="v10-diff">
          {a.lines.map((s, i) => (
            <div
              key={i}
              className={
                s.startsWith("+") ? "plus" : s.startsWith("-") ? "minus" : ""
              }
            >
              {s}
            </div>
          ))}
        </div>
      );
    case "network":
      return (
        <div className="v10-network">
          <div className="v10-net-local">
            <Computer label="我的電腦">
              <span>main</span>
              <b>{a.local}</b>
            </Computer>
            <div className="v10-tracking">
              <span>本機追蹤紀錄</span>
              <code>origin/main</code>
              <b>{a.tracking}</b>
            </div>
          </div>
          <div className="v10-net-line">
            <svg viewBox="0 0 80 28" aria-hidden="true">
              <path
                d="M3 14h74"
                stroke="#8b9ab0"
                strokeWidth="2"
                strokeDasharray="5 3"
              />
              <circle cx="40" cy="14" r="5" fill="#f9cc87" stroke="#ad762c" />
            </svg>
            <small>網路</small>
          </div>
          <div className="v10-cloud">
            <svg viewBox="0 0 90 52" aria-hidden="true">
              <path
                d="M17 45C1 44 0 25 15 20 19-1 49-2 57 13 79 4 96 33 77 44Z"
                fill="#dbe7ff"
                stroke="#5273d1"
                strokeWidth="2"
              />
            </svg>
            <span>遠端 GitHub</span>
            <code>main</code>
            <b>{a.remote}</b>
          </div>
        </div>
      );
    case "stash":
      return (
        <div className="v10-locker">
          <div className="v10-locker-top">暫放區 · STASH</div>
          {a.rows.length ? (
            a.rows.map((r, i) => (
              <div key={i} className="v10-locker-slot">
                <Paper row={r} />
              </div>
            ))
          ) : (
            <div className="v10-locker-slot">置物櫃空著</div>
          )}
        </div>
      );
    case "refs":
      return (
        <div className="v10-refs">
          {a.rows.length ? (
            a.rows.map((r, i) => (
              <div key={i}>
                <span className="v10-ref-tag">{r[0]}</span>
                <span>→</span>
                <b>{r[1]}</b>
              </div>
            ))
          ) : (
            <div className="muted">尚無設定或標籤</div>
          )}
        </div>
      );
    case "bisect":
      return (
        <div className="v10-bisect">
          {a.values.map((v, i) => (
            <div
              key={i}
              className={`${v} ${a.current === i ? "selected" : ""}`}
            >
              <b>{String.fromCharCode(65 + i)}</b>
              <span>
                {v === "good" ? "正常" : v === "bad" ? "錯誤" : "待測"}
              </span>
              {a.current === i && <small>↑ 目前</small>}
            </div>
          ))}
        </div>
      );
    case "worktrees":
      return (
        <>
          <div className="v10-worktrees">
            {a.rows.map((r, i) => (
              <Computer key={i} label={r[0]}>
                <span>{r[1]}</span>
                <b>{r[2]}</b>
              </Computer>
            ))}
          </div>
          <div className="v10-shared">共用 repository 物件庫</div>
        </>
      );
    case "web":
      return (
        <div className="v10-pr">
          {a.steps.map((s, i) => (
            <div key={i}>
              <span className="v10-pr-step">{i + 1}</span>
              <b>{s[0]}</b>
              <span>{s[1]}</span>
            </div>
          ))}
        </div>
      );
    case "note":
      return (
        <div className="v10-note">
          <Icon name="book" />
          <span>{a.text}</span>
        </div>
      );
  }
}
export function SceneCard({
  scene,
  changed = false,
}: {
  scene: Scene;
  changed?: boolean;
}) {
  return (
    <div className={`v10-scene ${changed ? "changed" : ""}`}>
      <header>
        <div>
          <strong>{scene.title}</strong>
          <small>{scene.term}</small>
        </div>
        {changed && <span className="v10-change">已改變</span>}
      </header>
      <SceneBody scene={scene} />
    </div>
  );
}
export function BeforeAfter({
  item,
  only = false,
  highlight = false,
}: {
  item: Pick<Case, "before" | "after">;
  only?: boolean;
  highlight?: boolean;
}) {
  const rows = item.before
    .map((b, i) => ({
      b,
      a: item.after[i],
      i,
      changed: !sameScene(b, item.after[i]),
    }))
    .filter((r) => !only || r.changed);
  return (
    <div className="v10-compare-board">
      <div className="v10-compare-head">
        <div>
          ① 操作前 <small>BEFORE</small>
        </div>
        <div>
          ② 操作後 <small>AFTER</small>
        </div>
      </div>
      {rows.length ? (
        rows.map(({ b, a, i, changed }) => (
          <div
            key={i}
            className={`v10-compare-row ${changed ? "has-change" : "same"} ${highlight ? "revealed" : ""}`}
          >
            <SceneCard scene={b} />
            <div
              className="v10-arrow"
              aria-label={changed ? "有變化" : "保持不變"}
            >
              <span>{changed ? "→" : "="}</span>
            </div>
            <SceneCard scene={a} changed={changed} />
          </div>
        ))
      ) : (
        <p className="muted">
          這個操作沒有改變所展示的資料區域（例如純查詢或被拒絕的操作）。
        </p>
      )}
    </div>
  );
}
