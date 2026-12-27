// 教材為宣告式資料；不含任意腳本或真實 Git 指令執行。
type Base = {
    title: string;
    term: string;
};
export type HistoryNode = [
    string,
    string,
    number,
    string
];
export type Scene = Base & ({
    kind: 'menu';
    price: string;
    theme: string;
    extra: string;
    name: string;
} | {
    kind: 'files' | 'stash' | 'refs' | 'worktrees';
    rows: string[][];
} | {
    kind: 'tree';
    rows: string[];
} | {
    kind: 'history';
    nodes: HistoryNode[];
    refs: Record<string, string>;
    head: string;
} | {
    kind: 'terminal';
    text: string;
} | {
    kind: 'diff';
    lines: string[];
} | {
    kind: 'network';
    local: string;
    tracking: string;
    remote: string;
} | {
    kind: 'bisect';
    values: string[];
    current: number;
} | {
    kind: 'web';
    steps: string[][];
} | {
    kind: 'note';
    text: string;
    icon: string;
});
export type Case = {
    cmd: string;
    goal: string;
    action: string;
    before: Scene[];
    after: Scene[];
    result: string;
    why: string;
    trap: string;
    question: string;
    options: string[];
    correct: number;
    setup: string;
    risk: string;
};
export type Lesson = {
    id: string;
    title: string;
    chapter: number;
    intro: string;
    definition: string;
    syntax: string;
    terms: string[][];
    cases: Case[];
    related: string;
    source: string;
};
export type Progress = {
    done: string[];
    wrong: string[];
    favorites: string[];
    last: string;
    lastCase: number;
    theme: 'light' | 'dark';
};
