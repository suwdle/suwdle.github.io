// 히어로: 작은 Q-learning 그리드월드
(function () {
    const canvas = document.getElementById('gridworld');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const status = document.getElementById('episode');
    const W = 8, H = 6, START = 40, GOAL = 7, MAX = 40;
    const WALLS = [10, 13, 18, 26, 29, 37];
    const MOVES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    let q, state, episode, timer;

    const best = s => Math.max(...q[s]);

    function step() {
        const top = best(state);
        const choices = [0, 1, 2, 3].filter(a => q[state][a] === top);
        const a = Math.random() < 0.1
            ? Math.floor(Math.random() * 4)
            : choices[Math.floor(Math.random() * choices.length)];
        const x = state % W + MOVES[a][0];
        const y = Math.floor(state / W) + MOVES[a][1];
        let next = y * W + x;
        if (x < 0 || x >= W || y < 0 || y >= H || WALLS.includes(next)) next = state;
        const target = next === GOAL ? 1 : -0.02 + 0.95 * best(next);
        q[state][a] += 0.6 * (target - q[state][a]);
        state = next;
        if (state === GOAL) { state = START; episode++; }
    }

    function draw() {
        ctx.clearRect(0, 0, 480, 360);
        for (let s = 0; s < W * H; s++) {
            const v = Math.max(0, best(s));
            ctx.fillStyle = WALLS.includes(s) ? '#0e1330' : `rgba(122,142,255,${0.12 + v * 0.7})`;
            if (s === GOAL) ctx.fillStyle = '#ffc857';
            ctx.fillRect(s % W * 60 + 3, Math.floor(s / W) * 60 + 3, 54, 54);
        }
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(state % W * 60 + 30, Math.floor(state / W) * 60 + 30, 14, 0, Math.PI * 2);
        ctx.fill();
        status.textContent = `Episode ${Math.min(episode, MAX)} / ${MAX}`;
    }

    function run() {
        clearTimeout(timer);
        q = Array.from({ length: W * H }, () => [0, 0, 0, 0]);
        state = START;
        episode = 0;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            while (episode < MAX) step();
        }
        (function tick() {
            for (let i = 0; i < 4 && episode < MAX; i++) step();
            draw();
            if (episode < MAX) timer = setTimeout(tick, 50);
        })();
    }

    document.getElementById('replay').addEventListener('click', run);
    run();
})();