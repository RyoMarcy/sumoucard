// =============================================
// 相撲ドラフトバトル  —  game.js  (4人ドラフト版)
// =============================================

// --- カードデータ（力+技 = 各ランク固定予算） ---
// 4人×3枚=12枚必要なので各プール14枚用意
// w = 得意技のダイス値（1〜6、WAZA_BY_DICEに対応）
const POOLS = {
    SEKIWAKE: [  // 予算5
        {k:"若", p:5, t:0, w:3}, {k:"貴", p:4, t:1, w:4}, {k:"山", p:3, t:2, w:3},
        {k:"海", p:2, t:3, w:6}, {k:"里", p:1, t:4, w:1}, {k:"丸", p:5, t:0, w:2},
        {k:"風", p:4, t:1, w:1}, {k:"新", p:3, t:2, w:5}, {k:"藤", p:2, t:3, w:4},
        {k:"峰", p:1, t:4, w:1}, {k:"輝", p:3, t:2, w:5}, {k:"翠", p:4, t:1, w:2},
        {k:"嵐", p:5, t:0, w:6}, {k:"浪", p:2, t:3, w:4},
        {k:"朝", p:4, t:1, w:3}, {k:"鉄", p:5, t:0, w:5}, {k:"龍", p:2, t:3, w:6},
        {k:"剣", p:3, t:2, w:4}, {k:"凜", p:1, t:4, w:1}
    ],
    OZEKI: [  // 予算9
        {k:"若", p:9, t:0, w:3}, {k:"琴", p:7, t:2, w:4}, {k:"大", p:8, t:1, w:2},
        {k:"龍", p:6, t:3, w:6}, {k:"翔", p:5, t:4, w:1}, {k:"豪", p:9, t:0, w:5},
        {k:"霧", p:5, t:4, w:1}, {k:"錦", p:7, t:2, w:4}, {k:"鷹", p:8, t:1, w:5},
        {k:"雄", p:6, t:3, w:3}, {k:"凰", p:9, t:0, w:2}, {k:"虎", p:7, t:2, w:6},
        {k:"武", p:8, t:1, w:2}, {k:"嶋", p:6, t:3, w:3},
        {k:"朝", p:8, t:1, w:3}, {k:"勝", p:6, t:3, w:5}, {k:"力", p:9, t:0, w:2},
        {k:"牙", p:7, t:2, w:5}, {k:"獅", p:5, t:4, w:4}
    ],
    YOKOZUNA: [  // 予算12
        {k:"若", p:12, t:0, w:3}, {k:"照", p:11, t:1, w:5}, {k:"鵬",  p:9, t:3, w:4},
        {k:"富士", p:10, t:2, w:3}, {k:"皇", p:9, t:3, w:6}, {k:"神", p:8, t:4, w:1},
        {k:"覇", p:12, t:0, w:2}, {k:"白", p:8, t:4, w:3}, {k:"天",  p:9, t:3, w:6},
        {k:"極", p:11, t:1, w:5}, {k:"剛", p:10, t:2, w:2}, {k:"聖", p:9, t:3, w:4},
        {k:"雲", p:12, t:0, w:5}, {k:"崇", p:8, t:4, w:1},
        {k:"朝", p:11, t:1, w:3}, {k:"竜", p:10, t:2, w:6}, {k:"磐", p:9, t:3, w:3},
        {k:"轟", p:12, t:0, w:5}, {k:"碧", p:8, t:4, w:4}
    ]
};

const RARE_CARDS = [
    {k:"雷", p:8, t:0, w:5, rare:true, desc:"天下無双の豪腕"},
    {k:"嵐", p:5, t:3, w:6, rare:true, desc:"舞うように技が冴える"},
    {k:"剛", p:7, t:1, w:2, rare:true, desc:"揺るぎなき鋼の体"},
    {k:"巌", p:6, t:2, w:3, rare:true, desc:"千鍛万錬の肉体"},
    {k:"炎", p:4, t:4, w:5, rare:true, desc:"魂の限り技を磨く"}
];

const COMBOS = [
    { keys: ["若", "貴", "山"], bonus: {p:8,  t:3}, name: "若貴黄金コンボ",  desc: "平成の大黄金時代！" },
    { keys: ["大", "龍", "翔"], bonus: {p:6,  t:6}, name: "大空翔ける龍",    desc: "天高く舞い上がる！" },
    { keys: ["神", "覇", "皇"], bonus: {p:10, t:8}, name: "神皇覇の三光",    desc: "天地を制する力！" },
    { keys: ["霧", "風", "海"], bonus: {p:4,  t:9}, name: "自然三兄弟",      desc: "大自然の技が宿る！" },
    { keys: ["雷", "嵐", "炎"], bonus: {p:15, t:6}, name: "天変地異コンボ",  desc: "伝説級の大技！" },
    { keys: ["白", "鵬", "照"], bonus: {p:12, t:6}, name: "三横綱揃い踏み", desc: "至高の番付！" }
];

const TRAINING_EVENTS = [
    { weight:30, type:"normal", emoji:"💪", title:"通常稽古",
      bonus: (r) => r,     desc: (b) => `稽古を積んで力が <strong>+${b}</strong> 成長した！` },
    { weight:20, type:"good",   emoji:"🔥", title:"燃える稽古！",
      bonus: (r) => r + 2, desc: (b) => `気合十分！力が <strong>+${b}</strong>（ダイス+2）！` },
    { weight:15, type:"epic",   emoji:"⭐", title:"覚醒！",
      bonus: (r) => r + 4, desc: (b) => `突然の覚醒！力が <strong>+${b}</strong>（ダイス+4）！` },
    { weight:10, type:"good",   emoji:"🏆", title:"横綱と特訓！",
      bonus: (r) => r + 3, desc: (b) => `横綱直々の手ほどき！力が <strong>+${b}</strong>（ダイス+3）！` },
    { weight: 8, type:"epic",   emoji:"🎯", title:"ブチかまし会得！",
      bonus: (r) => r + 2, desc: (b) => `伝説のブチかまし！力が <strong>+${b}</strong>！技も+1！`, techBonus: 1 },
    { weight: 7, type:"bad",    emoji:"😴", title:"居眠り稽古",
      bonus: (r) => Math.max(1, r - 2), desc: (b) => `起きろ！居眠りでマイナス2。でも力+${b}` }
];

const WAZA_BY_DICE = {
    1: "叩き込み",     2: "押し出し", 3: "寄り切り",
    4: "上手投げ",    5: "突き倒し", 6: "吊り出し！！"
};

// 総当たりの対戦組み合わせ（インデックス）
const MATCH_PAIRS = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];

// --- ゲーム状態 ---
let gameState = {
    rank: 'SEKIWAKE',
    rankPool: [],   // 現在のランクのドラフトプール
    players: [
        { id:0, label:'あなた', isHuman:true,  team:[], selection:[] },
        { id:1, label:'CPU壱', isHuman:false, team:[], selection:[] },
        { id:2, label:'CPU弐', isHuman:false, team:[], selection:[] },
        { id:3, label:'CPU参', isHuman:false, team:[], selection:[] },
    ],
    wins: [0, 0, 0, 0],
    matchResults: []
};

// ==================== ユーティリティ ====================

function rollDice() { return Math.floor(Math.random() * 6) + 1; }
function rollMax(n) {
    let vals = Array.from({length: n}, () => rollDice());
    return Math.max(...vals);
}

function techToRerolls(tech) {
    if (tech >= 9) return 3;
    if (tech >= 6) return 2;
    if (tech >= 3) return 1;
    return 0;
}

function techPipsHTML(tech) {
    return `<div class="tech-pips"><span style="font-size:0.75rem;color:#666;margin-right:4px;">技:</span>${
        [1,2,3,4].map(i => `<span class="pip${tech >= i ? ' filled' : ''}"></span>`).join('')
    }</div>`;
}

function checkCombo(selection) {
    const keys = selection.map(c => c.k);
    return COMBOS.find(combo => combo.keys.every(k => keys.includes(k))) || null;
}

function pickTrainingEvent() {
    const total = TRAINING_EVENTS.reduce((s, e) => s + e.weight, 0);
    let rand = Math.random() * total;
    for (const ev of TRAINING_EVENTS) { rand -= ev.weight; if (rand <= 0) return ev; }
    return TRAINING_EVENTS[0];
}

const RANK_LABEL = { SEKIWAKE: "関脇", OZEKI: "大関", YOKOZUNA: "横綱" };

// ==================== 3Dダイス ====================

function create3DDiceHTML(small = false) {
    const dots = [[], [4], [0,8], [0,4,8], [0,2,6,8], [0,2,4,6,8], [0,2,3,5,6,8]];
    let html = `<div class="dice-3d${small ? ' small' : ''}">`;
    for (let f = 1; f <= 6; f++) {
        html += `<div class="face f${f}">`;
        for (let i = 0; i < 9; i++) {
            html += dots[f].includes(i)
                ? `<div class="dot ${f === 1 ? 'red' : ''}"></div>`
                : `<div></div>`;
        }
        html += `</div>`;
    }
    return html + `</div>`;
}

// ==================== 技ゲージ ====================

function updateTechGauge() {
    const totalTech = gameState.players[0].selection.reduce((s, c) => s + c.t, 0);
    const rerolls   = techToRerolls(totalTech);
    const filled    = Math.min(totalTech, 9);

    let dotsHTML = '';
    for (let i = 0; i < 9; i++) {
        if (i === 3 || i === 6) dotsHTML += `<span class="gauge-divider">｜</span>`;
        dotsHTML += `<span class="pip gauge-pip${i < filled ? ' filled' : ''}"></span>`;
    }

    const thresholdLabels = ['↩×1','↩×2','↩×3'].map((label, idx) => {
        const active = rerolls > idx;
        return `<span style="color:${active ? 'var(--sumo-blue)' : '#bbb'};font-weight:${active ? 'bold' : 'normal'}">${label}</span>`;
    }).join('');

    let statusText, statusClass;
    if (rerolls >= 3) { statusText = '↩×3 MAX！全ての技を極めた！'; statusClass = 'max'; }
    else {
        const nextThreshold = [3,6,9][rerolls];
        const remaining = nextThreshold - totalTech;
        if (rerolls === 0) { statusText = `あと${remaining}個で↩×1`; statusClass = ''; }
        else               { statusText = `↩×${rerolls} 解放！（あと${remaining}個で↩×${rerolls+1}）`; statusClass = 'active'; }
    }

    const gauge = document.getElementById('tech-gauge');
    if (gauge) gauge.innerHTML = `
        <div class="gauge-dots">${dotsHTML}</div>
        <div class="gauge-threshold-labels">${thresholdLabels}</div>
        <div class="gauge-status ${statusClass}">${statusText}</div>
    `;
}

// ==================== ドラフト ====================

function init() {
    initRankDraft();
}

function initRankDraft() {
    gameState.rankPool   = [...POOLS[gameState.rank]].sort(() => 0.5 - Math.random());
    gameState.shownKanji = new Set(); // このランク中に一度でも表示した漢字
    gameState.players.forEach(p => p.selection = []);
    renderDraft();
}

function renderDraft() {
    const human = gameState.players[0];
    const round = human.selection.length + 1;

    document.getElementById('instruction').innerHTML =
        `【${RANK_LABEL[gameState.rank]}】第${round}指名　1枚選べ！<br>` +
        `<small style="color:#888">4人同時ドラフト中</small>`;

    const kanjis = human.selection.map(c => c.k);
    document.getElementById('current-name-display').innerText =
        kanjis.join(' ') + ' _'.repeat(3 - kanjis.length);

    // 一度も表示していない漢字だけを候補にする
    let freshPool = gameState.rankPool.filter(c => !gameState.shownKanji.has(c.k));
    let displayPool = freshPool.slice(0, 4);

    // 足りない場合は元プールの未表示カードで補充
    if (displayPool.length < 4) {
        const extras = [...POOLS[gameState.rank]]
            .filter(c => !gameState.shownKanji.has(c.k) && !displayPool.includes(c))
            .sort(() => 0.5 - Math.random());
        while (displayPool.length < 4 && extras.length > 0) displayPool.push(extras.pop());
    }

    // 15%でレアカード混入（未表示のものだけ）
    if (Math.random() < 0.15) {
        const freshRares = RARE_CARDS.filter(r => !gameState.shownKanji.has(r.k));
        if (freshRares.length > 0) {
            const rare = freshRares[Math.floor(Math.random() * freshRares.length)];
            displayPool = [...displayPool];
            displayPool[Math.floor(Math.random() * displayPool.length)] = rare;
        }
    }

    // 今回表示する漢字を記録
    displayPool.forEach(c => gameState.shownKanji.add(c.k));

    const container = document.getElementById('card-pool');
    container.innerHTML = '';
    displayPool.forEach(card => {
        const div = document.createElement('div');
        div.className = 'card' + (card.rare ? ' rare' : '');
        div.innerHTML = `
            ${card.rare ? `<div class="rare-label">★ RARE</div>` : ''}
            <div class="kanji">${card.k}</div>
            <div class="stats">力:${card.p}</div>
            ${techPipsHTML(card.t)}
            <div class="waza-label">得意：<span class="waza-name">${WAZA_BY_DICE[card.w]}</span></div>
            ${card.desc ? `<div class="combo-banner">${card.desc}</div>` : ''}
        `;
        div.onclick = () => selectCard(card, displayPool);
        container.appendChild(div);
    });

    updateDraftStatus();
    updateTechGauge();
}

// 全プレイヤーのドラフト状況をサイドバーに表示
function updateDraftStatus() {
    let html = `<strong>【${RANK_LABEL[gameState.rank]}ドラフト】</strong>`;
    gameState.players.forEach(p => {
        const cards = p.selection.length ? p.selection.map(c => c.k).join(' ') : '―';
        html += `
        <div class="rikishi-box">
            <span>${p.isHuman ? '👤' : '🤖'} <strong>${p.label}</strong></span>
            <span>${cards}</span>
        </div>`;
    });
    document.getElementById('player-team').innerHTML = html;
}

function selectCard(card, displayPool) {
    const human = gameState.players[0];
    human.selection.push(card);

    // プールから選んだカードを除去
    const poolIdx = gameState.rankPool.findIndex(c => c === card);
    if (poolIdx !== -1) gameState.rankPool.splice(poolIdx, 1);
    // 表示されていた残り3枚もプールから除去（次のラウンドで重複しないよう）
    displayPool.forEach(c => {
        if (c !== card && !c.rare) {
            const i = gameState.rankPool.findIndex(x => x === c);
            if (i !== -1) gameState.rankPool.splice(i, 1);
        }
    });

    // CPUが各1枚ずつ自動ドラフト
    const cpuPicks = [];
    for (let i = 1; i <= 3; i++) {
        if (gameState.rankPool.length > 0) {
            const idx = Math.floor(Math.random() * gameState.rankPool.length);
            const picked = gameState.rankPool.splice(idx, 1)[0];
            gameState.players[i].selection.push(picked);
            cpuPicks.push(`${gameState.players[i].label}:「${picked.k}」`);
        } else {
            // プール枯渇時はランダム補完
            const pool = POOLS[gameState.rank];
            const fallback = pool[Math.floor(Math.random() * pool.length)];
            gameState.players[i].selection.push(fallback);
            cpuPicks.push(`${gameState.players[i].label}:「${fallback.k}」`);
        }
    }

    // CPUの選択をカードエリアに一時表示
    const container = document.getElementById('card-pool');
    container.innerHTML = `
        <div style="font-size:0.8rem;color:#777;padding:8px;text-align:center;background:rgba(255,255,255,0.7);border-radius:6px;">
            ${cpuPicks.join('　')}
        </div>`;

    if (human.selection.length === 3) {
        updateTechGauge();
        setTimeout(() => showOrderScreen(), 800);
    } else {
        setTimeout(() => renderDraft(), 800);
    }
}

// ==================== 四股名の並べ替え ====================

function showOrderScreen() {
    const human = gameState.players[0];
    const cards = [...human.selection];
    let ordered = [];

    document.getElementById('instruction').innerHTML =
        `四股名の順番を決めよ！<br><small style="color:#888">カードをタップして順番に並べる</small>`;

    function render() {
        const preview = ordered.map(c => c.k).join('') + '　'.repeat(3 - ordered.length);
        document.getElementById('current-name-display').innerText = preview;

        const container = document.getElementById('card-pool');
        container.innerHTML = '';

        if (ordered.length === 3) {
            // 確定画面
            const confirmBtn = document.createElement('button');
            confirmBtn.innerHTML = `「${ordered.map(c => c.k).join('')}」で決定！`;
            confirmBtn.onclick = () => {
                human.selection = ordered;
                completeHumanRikishi();
            };
            container.appendChild(confirmBtn);

            const resetBtn = document.createElement('button');
            resetBtn.className = 'danger-btn';
            resetBtn.style.marginTop = '8px';
            resetBtn.innerText = '並べ直す';
            resetBtn.onclick = () => { ordered = []; render(); };
            container.appendChild(resetBtn);
            return;
        }

        // カードタイル表示（3枚）
        cards.forEach(card => {
            const isOrdered = ordered.includes(card);
            const orderIdx  = ordered.indexOf(card);
            const div = document.createElement('div');
            div.className = 'card' + (card.rare ? ' rare' : '') + (isOrdered ? ' ordered' : '');
            div.innerHTML = `
                ${isOrdered ? `<div class="order-badge">${orderIdx + 1}</div>` : ''}
                ${card.rare ? `<div class="rare-label">★ RARE</div>` : ''}
                <div class="kanji">${card.k}</div>
                <div class="stats">力:${card.p}</div>
                ${techPipsHTML(card.t)}
            `;
            div.onclick = () => {
                if (isOrdered) {
                    // タップで取り消し
                    ordered = ordered.filter(c => c !== card);
                } else {
                    ordered.push(card);
                }
                render();
            };
            container.appendChild(div);
        });
    }

    render();
}

// ==================== 力士完成 ====================

function completeHumanRikishi() {
    const human = gameState.players[0];
    const sel   = human.selection;
    const name  = sel.map(c => c.k).join('');
    let power   = sel.reduce((s, c) => s + c.p, 0);
    let tech    = sel.reduce((s, c) => s + c.t, 0);
    const combo = checkCombo(sel);
    const tokui = new Set(sel.map(c => c.w)); // 得意技セット
    const rikishi = { name, power, tech, rank: gameState.rank, selection: sel, combo, tokui };
    human.team.push(rikishi);
    showTrainingModal(rikishi);
}

function completeCpuRikishi(player) {
    // 3枚未満なら補完
    while (player.selection.length < 3) {
        const pool = POOLS[gameState.rank];
        player.selection.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    const sel   = player.selection;
    const name  = sel.map(c => c.k).join('');
    let power   = sel.reduce((s, c) => s + c.p, 0);
    let tech    = sel.reduce((s, c) => s + c.t, 0);
    const combo = checkCombo(sel);
    if (combo) { power += combo.bonus.p; tech += combo.bonus.t; }
    const diceCount = gameState.rank === 'SEKIWAKE' ? 1 : gameState.rank === 'OZEKI' ? 2 : 3;
    power += rollMax(diceCount);
    const tokui = new Set(sel.map(c => c.w));
    player.team.push({ name, power, tech, rank: gameState.rank, combo, tokui });
}

// ==================== 稽古モーダル ====================

function perform3DRoll(diceArea, count, callback) {
    diceArea.innerHTML = Array(count).fill(0).map(() => create3DDiceHTML()).join('');
    const dices = Array.from(diceArea.querySelectorAll('.dice-3d'));
    dices.forEach(d => d.classList.add('rolling'));

    setTimeout(() => {
        let best = 0, bestIdx = 0;
        const vals = [];
        dices.forEach((d, i) => {
            d.classList.remove('rolling');
            const val = rollDice();
            d.className = `dice-3d show-${val}`;
            vals.push(val);
            if (val > best) { best = val; bestIdx = i; }
        });
        dices[bestIdx].classList.add('rerolled');

        if (count > 1) {
            // 全目を一瞬見せてから、最大以外をフェードアウト
            setTimeout(() => {
                dices.forEach((d, i) => { if (i !== bestIdx) d.classList.add('fade-out'); });
                setTimeout(() => callback(best, vals), 420);
            }, 600);
        } else {
            callback(best, vals);
        }
    }, 1500);
}

function showTrainingModal(rikishi) {
    const diceCount = gameState.rank === 'SEKIWAKE' ? 1 : gameState.rank === 'OZEKI' ? 2 : 3;
    const modal = document.getElementById('modal');
    modal.classList.remove('hidden');
    document.getElementById('modal-title').innerText = "稽古タイム！";
    document.getElementById('modal-subtitle').innerText = rikishi.name;

    let extraInfo = rikishi.combo
        ? `<div class="event-banner combo">🌟 ${rikishi.combo.name}！<br><small>${rikishi.combo.desc}</small></div>`
        : '';
    const diceRuleLabel = diceCount === 1
        ? '1個振ってその目を力に加算'
        : `${diceCount}個振って「一番良い目」を力に加算`;
    document.getElementById('modal-result-text').innerHTML =
        extraInfo + `<div style="font-size:0.85rem;color:#666">🎲 ${diceRuleLabel}</div>`;

    const diceArea = document.getElementById('dice-area');
    diceArea.innerHTML = Array(diceCount).fill(0).map(() => create3DDiceHTML()).join('');

    const actionBtn = document.getElementById('modal-action-btn');
    actionBtn.classList.remove('hidden');
    actionBtn.onclick = () => {
        actionBtn.classList.add('hidden');
        const event = pickTrainingEvent();
        const resultEl = document.getElementById('modal-result-text');
        resultEl.innerHTML = `<div class="event-banner ${event.type}">${event.emoji} <strong>${event.title}</strong></div>`;

        perform3DRoll(diceArea, diceCount, (roll, allVals) => {
            const bonus = event.bonus(roll);
            rikishi.power += bonus;
            const rollNote = allVals.length > 1
                ? `（${allVals.join('・')} → 最大 <strong>${roll}</strong> 採用）`
                : `（目：${roll}）`;
            resultEl.innerHTML += `<div>${rollNote}　${event.desc(bonus)}</div>`;

            if (event.techBonus) {
                rikishi.tech += event.techBonus;
                resultEl.innerHTML += `<div class="event-banner good">振り直し権が増えた！↩×${techToRerolls(rikishi.tech)}</div>`;
            }
            if (rikishi.combo) {
                rikishi.power += rikishi.combo.bonus.p;
                rikishi.tech  += rikishi.combo.bonus.t;
                resultEl.innerHTML += `<div class="event-banner combo">✨ コンボ！力+${rikishi.combo.bonus.p} / ↩×${techToRerolls(rikishi.tech)}</div>`;
            }

            const rerolls  = techToRerolls(rikishi.tech);
            const modifier = Math.floor(rikishi.power / 5);
            resultEl.innerHTML += `
                <div style="margin-top:8px;padding:6px;background:#f5f5f5;border-radius:5px;font-size:0.85rem;">
                    最終　力:<strong>${rikishi.power}</strong>（バトル修正+${modifier}）
                    　/ ${rerolls > 0 ? `↩振り直し×${rerolls}` : '振り直しなし'}
                </div>`;
            document.getElementById('modal-close-btn').classList.remove('hidden');
        });
    };
}

function closeModal() {
    document.getElementById('modal').classList.add('hidden');
    document.getElementById('modal-close-btn').classList.add('hidden');

    // CPU全員の力士を完成させる
    for (let i = 1; i <= 3; i++) completeCpuRikishi(gameState.players[i]);

    updateTeamDisplay();

    if      (gameState.rank === 'SEKIWAKE') { gameState.rank = 'OZEKI';    initRankDraft(); }
    else if (gameState.rank === 'OZEKI')    { gameState.rank = 'YOKOZUNA'; initRankDraft(); }
    else                                    { startTournament(); }
}

function updateTeamDisplay() {
    let html = '<strong>【自部屋：番付表】</strong>';
    gameState.players[0].team.forEach(r => {
        const rerolls = techToRerolls(r.tech);
        const mod = Math.floor(r.power / 5);
        html += `
        <div class="rikishi-box">
            <span>
                <span style="font-size:0.72rem;color:#888;">${RANK_LABEL[r.rank]}</span>
                <span class="rikishi-name" style="font-size:1.15rem;margin-left:4px;">${r.name}</span>
                ${r.combo ? `<span class="waza-badge" style="background:var(--sumo-gold)">★コンボ</span>` : ''}
            </span>
            <span style="font-size:0.82rem;color:#666;">力:${r.power}(+${mod})${rerolls > 0 ? ` / ↩×${rerolls}` : ''}</span>
        </div>`;
    });
    document.getElementById('player-team').innerHTML = html;
}

// ==================== トーナメント（総当たり戦） ====================

function startTournament() {
    document.getElementById('header').innerText = "千秋楽 本場所";
    gameState.wins = [0, 0, 0, 0];
    // 4×4の対戦結果マトリックス（null=未対戦, 'win', 'loss'）
    gameState.matrix = Array.from({length: 4}, () => Array(4).fill(null));
    renderStandings(0);
}

function renderStandings(nextMatchIdx) {
    const area = document.getElementById('action-area');
    const ps   = gameState.players;

    // ○×マトリックス表
    let html = `<div class="team-status" style="margin-bottom:10px;">
        <strong>【総当たり戦 結果表】</strong>
        <table class="result-table">
            <thead><tr>
                <th></th>
                ${ps.map(p => `<th>${p.label}</th>`).join('')}
                <th>勝</th>
            </tr></thead>
            <tbody>`;

    ps.forEach(p => {
        const names = p.team.map(r => `<span class="rikishi-name" style="font-size:0.85rem;letter-spacing:2px;">${r.name}</span>`).join(' ');
        html += `<tr><th>${p.isHuman ? '👤' : '🤖'} ${p.label}<br><span style="font-weight:normal;">${names}</span></th>`;
        ps.forEach(q => {
            if (p.id === q.id) {
                html += `<td class="self-cell">―</td>`;
            } else {
                const r = gameState.matrix[p.id][q.id];
                if      (r === 'win')  html += `<td class="win-cell">○</td>`;
                else if (r === 'loss') html += `<td class="loss-cell">×</td>`;
                else                  html += `<td class="pending-cell">・</td>`;
            }
        });
        const w = gameState.wins[p.id];
        html += `<td class="wins-col">${w > 0 ? w + '勝' : '―'}</td></tr>`;
    });

    html += `</tbody></table></div>`;

    if (nextMatchIdx < MATCH_PAIRS.length) {
        const [ai, bi] = MATCH_PAIRS[nextMatchIdx];
        const pa = ps[ai], pb = ps[bi];
        const isHumanMatch = ai === 0 || bi === 0;

        html += `<div class="event-banner combo" style="font-size:0.85rem;margin-bottom:10px;">
            第${nextMatchIdx + 1}戦（全6戦）：${pa.label} vs ${pb.label}
        </div>`;
        html += isHumanMatch
            ? `<button onclick="startInteractiveMatch(${nextMatchIdx})">試合開始！</button>`
            : `<button class="roll-btn" onclick="playCpuMatch(${nextMatchIdx})">CPU戦を観る</button>`;
    } else {
        const winner = [...ps].sort((a, b) => gameState.wins[b.id] - gameState.wins[a.id])[0];
        html += `
            <div style="text-align:center;padding:15px 10px;font-size:1.3rem;font-weight:bold;
                color:${winner.id === 0 ? 'var(--sumo-blue)' : 'var(--sumo-red)'}">
                ${winner.id === 0 ? '🏆 あなたの優勝！' : `🎉 ${winner.label} の優勝！`}
            </div>
            <button class="danger-btn" onclick="location.reload()">もう一度遊ぶ</button>`;
    }

    area.innerHTML = html;
}

// --- CPU同士の試合（自動解決） ---
function playCpuMatch(matchIdx) {
    const [ai, bi] = MATCH_PAIRS[matchIdx];
    const pa = gameState.players[ai];
    const pb = gameState.players[bi];
    const area = document.getElementById('action-area');

    let html = `<h3 style="text-align:center">${pa.label} vs ${pb.label}</h3>
        <div style="font-size:0.8rem;color:#888;text-align:center;margin-bottom:8px;">3力士の勝負（2勝先取）</div>`;

    let winsA = 0, winsB = 0;
    for (let i = 0; i < 3; i++) {
        const rA = pa.team[i], rB = pb.team[i];
        const res = simulate3d6(rA, rB);
        const rankLabel = ['関脇','大関','横綱'][i];
        if (res.aWins) winsA++; else winsB++;
        html += `<div class="battle-log-step">
            <strong>${rankLabel}</strong>：${rA.name} <strong>${res.aTotal}</strong>
            vs <strong>${res.bTotal}</strong> ${rB.name}
            　→ ${res.aWins ? `<span style="color:var(--sumo-blue)">${pa.label}</span>` : `<span style="color:var(--sumo-red)">${pb.label}</span>`}
        </div>`;
    }

    const winner = winsA >= 2 ? pa : pb;
    const loser  = winsA >= 2 ? pb : pa;
    const ws     = winsA >= 2 ? winsA : winsB;
    const ls     = winsA >= 2 ? winsB : winsA;
    gameState.wins[winner.id]++;
    gameState.matrix[winner.id][loser.id] = 'win';
    gameState.matrix[loser.id][winner.id] = 'loss';

    html += `<div style="text-align:center;padding:10px;font-weight:bold;color:var(--sumo-blue)">
        ${winner.label} ${ws}勝${ls}敗 勝利！
    </div>
    <button style="margin-top:10px" onclick="renderStandings(${matchIdx + 1})">
        ${matchIdx + 1 < MATCH_PAIRS.length ? '次の試合へ' : '結果を見る'}
    </button>`;

    area.innerHTML = html;
}

// --- 3d6バトルのシミュレーション ---
const TOKUI_BONUS = 2; // 得意技発動ボーナス

function simulate3d6(rA, rB) {
    const modA = Math.floor(rA.power / 5), rerollsA = techToRerolls(rA.tech);
    const modB = Math.floor(rB.power / 5), rerollsB = techToRerolls(rB.tech);
    const roll3 = () => [rollDice(), rollDice(), rollDice()];
    const applyRerolls = (vals, n) => {
        const v = [...vals];
        const order = v.map((x, i) => ({x, i})).sort((a, b) => a.x - b.x);
        for (let r = 0; r < n; r++) {
            const nv = rollDice();
            if (nv > order[r].x) { v[order[r].i] = nv; order[r].x = nv; }
        }
        return v;
    };
    const vA = applyRerolls(roll3(), rerollsA);
    const vB = applyRerolls(roll3(), rerollsB);
    const tokA = rA.tokui && rA.tokui.has(Math.max(...vA)) ? TOKUI_BONUS : 0;
    const tokB = rB.tokui && rB.tokui.has(Math.max(...vB)) ? TOKUI_BONUS : 0;
    const aTotal = vA.reduce((s, x) => s + x, 0) + modA + tokA;
    const bTotal = vB.reduce((s, x) => s + x, 0) + modB + tokB;
    return { aWins: aTotal >= bTotal, aTotal, bTotal, vA, vB, modA, modB, tokA, tokB };
}

// --- 人間参加の試合（インタラクティブ・3番勝負） ---
function startInteractiveMatch(matchIdx) {
    const [ai, bi] = MATCH_PAIRS[matchIdx];
    const pa = gameState.players[ai];
    const pb = gameState.players[bi];
    // 人間が ai or bi どちらか
    const humanIsA = pa.isHuman;

    const area = document.getElementById('action-area');
    area.innerHTML = `
        <div class="match-score-board">
            <div style="font-size:0.75rem;letter-spacing:3px;opacity:0.7;margin-bottom:4px;">— 本場所 —</div>
            <div>${pa.label} &nbsp;<span class="score-num" id="score-a">0</span>
                 – <span class="score-num" id="score-b">0</span>&nbsp; ${pb.label}</div>
        </div>
        <div id="bout-log"></div>`;

    playBout(matchIdx, pa, pb, 0, 0, 0);
}

function playBout(matchIdx, pa, pb, boutIdx, winsA, winsB) {
    const area   = document.getElementById('action-area');
    const log    = document.getElementById('bout-log');
    const rA     = pa.team[boutIdx];
    const rB     = pb.team[boutIdx];
    const modA   = Math.floor(rA.power / 5);
    const modB   = Math.floor(rB.power / 5);
    const rrA    = techToRerolls(rA.tech);
    const rrB    = techToRerolls(rB.tech);
    const rankLabel = ['関脇','大関','横綱'][boutIdx];

    // 一番の情報
    const boutHeader = document.createElement('div');
    boutHeader.className = 'battle-log-step';
    boutHeader.innerHTML = `
        <div style="text-align:center;font-size:0.72rem;color:#aaa;letter-spacing:3px;margin-bottom:6px;">─── ${rankLabel}戦 ───</div>
        <div style="display:flex;justify-content:center;align-items:center;gap:10px;margin-bottom:6px;">
            <div style="text-align:center;">
                <span class="bout-rikishi-name">${rA.name}</span>
                <span class="bout-player-label">${pa.label}</span>
            </div>
            <span style="color:#ccc;font-size:1rem;">vs</span>
            <div style="text-align:center;">
                <span class="bout-rikishi-name">${rB.name}</span>
                <span class="bout-player-label">${pb.label}</span>
            </div>
        </div>
        <div style="font-size:0.75rem;color:#aaa;text-align:center;">
            修正+${modA}${rrA > 0 ? ` ↩×${rrA}` : ''}　vs　修正+${modB}${rrB > 0 ? ` ↩×${rrB}` : ''}
        </div>`;
    log.appendChild(boutHeader);

    // 土俵際ボタン
    const rollBtn = document.createElement('button');
    rollBtn.className = 'roll-btn';
    rollBtn.innerText = '⚡ はっけよい、のこった！';
    area.appendChild(rollBtn);
    rollBtn.scrollIntoView({ behavior: 'smooth' });

    rollBtn.onclick = () => {
        rollBtn.remove();

        // ダイス表示エリア
        const diceDiv = document.createElement('div');
        diceDiv.className = 'dice-battle-row';
        diceDiv.innerHTML =
            `<div class="dice-side" id="pdice${boutIdx}">${Array(3).fill(0).map(() => create3DDiceHTML(true)).join('')}</div>` +
            `<div style="font-size:1.2rem;font-weight:bold;">VS</div>` +
            `<div class="dice-side" id="cdice${boutIdx}">${Array(3).fill(0).map(() => create3DDiceHTML(true)).join('')}</div>`;
        log.appendChild(diceDiv);

        const pDices = Array.from(diceDiv.querySelectorAll(`#pdice${boutIdx} .dice-3d`));
        const cDices = Array.from(diceDiv.querySelectorAll(`#cdice${boutIdx} .dice-3d`));
        [...pDices, ...cDices].forEach(d => d.classList.add('rolling'));

        setTimeout(() => {
            // 初回ロール
            let vA = pDices.map(d => { d.classList.remove('rolling'); const v = rollDice(); d.className = `dice-3d small show-${v}`; return v; });
            let vB = cDices.map(d => { d.classList.remove('rolling'); const v = rollDice(); d.className = `dice-3d small show-${v}`; return v; });

            // 振り直し（振り直したインデックスも記録）
            const applyRerolls = (vals, diceEls, n) => {
                const rerolled = new Set();
                if (n <= 0) return rerolled;
                const order = vals.map((v, i) => ({v, i})).sort((a, b) => a.v - b.v);
                for (let r = 0; r < n; r++) {
                    const {v: old, i: idx} = order[r];
                    const nv = rollDice();
                    if (nv > old) {
                        vals[idx] = nv;
                        diceEls[idx].className = `dice-3d small show-${nv}`;
                        diceEls[idx].classList.add('rerolled');
                        rerolled.add(idx);
                    }
                }
                return rerolled;
            };

            const rerolledA = applyRerolls(vA, pDices, rrA);
            const rerolledB = applyRerolls(vB, cDices, rrB);

            const sumA  = vA.reduce((s, x) => s + x, 0);
            const sumB  = vB.reduce((s, x) => s + x, 0);
            const tokA  = rA.tokui && rA.tokui.has(Math.max(...vA)) ? TOKUI_BONUS : 0;
            const tokB  = rB.tokui && rB.tokui.has(Math.max(...vB)) ? TOKUI_BONUS : 0;
            const totA  = sumA + modA + tokA;
            const totB  = sumB + modB + tokB;
            const boutWinA = totA >= totB;

            // ダイスチップHTML生成
            const chipsHTML = (vals, rerolled) => vals.map((v, i) =>
                `<div class="die-chip${rerolled.has(i) ? ' rerolled-chip' : ''}">${v}</div>`
            ).join('');

            const resultDiv = document.createElement('div');
            resultDiv.className = 'battle-log-step';
            resultDiv.innerHTML = `
                <div style="font-size:0.78rem;color:#888;text-align:center;margin-bottom:4px;">
                    ── ${rankLabel}戦 ──
                </div>
                <div class="bout-result-row">
                    <div class="bout-side-block ${boutWinA ? 'winner-block' : ''}">
                        <div class="bout-side-label"><span class="bout-rikishi-name">${rA.name}</span><br><span class="bout-player-label">${pa.label}</span></div>
                        <div class="die-chips">${chipsHTML(vA, rerolledA)}</div>
                        <div class="bout-sub">計${sumA}${modA > 0 ? `<span class="mod-badge">+${modA}</span>` : ''}${tokA > 0 ? `<span class="bonus-chip">得意+${tokA}</span>` : ''}</div>
                        <div class="bout-total ${boutWinA ? 'win' : 'lose'}">${totA}</div>
                    </div>
                    <div class="bout-vs">VS</div>
                    <div class="bout-side-block ${boutWinA ? '' : 'winner-block'}">
                        <div class="bout-side-label"><span class="bout-rikishi-name">${rB.name}</span><br><span class="bout-player-label">${pb.label}</span></div>
                        <div class="die-chips">${chipsHTML(vB, rerolledB)}</div>
                        <div class="bout-sub">計${sumB}${modB > 0 ? `<span class="mod-badge">+${modB}</span>` : ''}${tokB > 0 ? `<span class="bonus-chip">得意+${tokB}</span>` : ''}</div>
                        <div class="bout-total ${boutWinA ? 'lose' : 'win'}">${totB}</div>
                    </div>
                </div>
                <div style="text-align:center;margin-top:4px;">
                    <span class="waza-flash">${WAZA_BY_DICE[Math.max(...vA)]}</span>
                </div>`;
            log.appendChild(resultDiv);

            const newWinsA = winsA + (boutWinA ? 1 : 0);
            const newWinsB = winsB + (boutWinA ? 0 : 1);

            // スコア更新
            document.getElementById('score-a').textContent = newWinsA;
            document.getElementById('score-b').textContent = newWinsB;

            // 次の一番or試合終了
            const nextBtn = document.createElement('button');
            nextBtn.style.marginTop = '10px';

            if (boutIdx < 2) {
                nextBtn.innerText = `次の一番へ（${['大関','横綱'][boutIdx]}戦）`;
                nextBtn.onclick = () => {
                    nextBtn.remove();
                    playBout(matchIdx, pa, pb, boutIdx + 1, newWinsA, newWinsB);
                };
            } else {
                // 3番勝負終了
                const winnerP = newWinsA >= 2 ? pa : pb;
                const loserP  = newWinsA >= 2 ? pb : pa;
                const ws      = Math.max(newWinsA, newWinsB);
                const ls      = Math.min(newWinsA, newWinsB);
                gameState.wins[winnerP.id]++;
                gameState.matrix[winnerP.id][loserP.id] = 'win';
                gameState.matrix[loserP.id][winnerP.id] = 'loss';

                const finalDiv = document.createElement('div');
                finalDiv.innerHTML = `
                    <div style="text-align:center;padding:12px;font-size:1.2rem;font-weight:bold;
                        color:${winnerP.isHuman ? 'var(--sumo-blue)' : 'var(--sumo-red)'}">
                        ${winnerP.isHuman ? '🎉' : '😤'} ${winnerP.label} ${ws}勝${ls}敗 勝利！
                    </div>`;
                log.appendChild(finalDiv);

                nextBtn.innerText = matchIdx + 1 < MATCH_PAIRS.length ? '次の試合へ' : '最終結果を見る';
                nextBtn.onclick = () => renderStandings(matchIdx + 1);
            }
            area.appendChild(nextBtn);
            nextBtn.scrollIntoView({ behavior: 'smooth' });

        }, 1500);
    };
}

init();
