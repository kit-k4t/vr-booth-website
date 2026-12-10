function toggleMenu() {
    document.getElementById('navLinks').classList.toggle('active');
}

document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        document.getElementById('navLinks').classList.remove('active');
    });
});

const revealElements = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

function playInline(videoId, placeholder) {
    const video = document.getElementById(videoId);
    if (video) {
        document.querySelectorAll('video').forEach(otherVideo => {
            if (otherVideo !== video) otherVideo.pause();
        });

        placeholder.classList.add('hidden');
        video.setAttribute('controls', 'true');
        video.currentTime = 0;

        if (video.requestFullscreen) video.requestFullscreen();
        else if (video.webkitRequestFullscreen) video.webkitRequestFullscreen();
        else if (video.msRequestFullscreen) video.msRequestFullscreen();

        video.play().catch(err => console.log("Play error:", err));
    }
}

window.addEventListener('scroll', () => {
    const nav = document.querySelector('nav');

    if (window.scrollY > 50) {
        nav.style.background = 'rgba(4, 10, 24, 0.94)';
    } else {
        nav.style.background = 'rgba(4, 10, 24, 0.75)';
    }
});

const scrollProgress = document.getElementById('scrollProgress');

window.addEventListener('scroll', () => {
    if (!scrollProgress) return;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const pct = height > 0 ? (window.scrollY / height) * 100 : 0;
    scrollProgress.style.width = pct + '%';
}, { passive: true });

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();

        const target = document.querySelector(href);

        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

function updateNavPosition() {
    const announcement = document.querySelector('.announcement-bar');
    const nav = document.querySelector('nav');

    if (announcement && nav) {
        nav.style.top = `${announcement.getBoundingClientRect().height}px`;
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const announcement = document.querySelector('.announcement-bar');

    if (announcement) {
        updateNavPosition();

        const observer = new ResizeObserver(() => updateNavPosition());
        observer.observe(announcement);
    }
});

(function initCursor() {
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');

    if (!dot || !ring) return;
    if (window.matchMedia('(hover: none)').matches) return;

    let mouseX = -100, mouseY = -100;
    let ringX = -100, ringY = -100;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    });

    function animateRing() {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
        requestAnimationFrame(animateRing);
    }
    animateRing();

    document.querySelectorAll('a, button, .game-card, select, input, .video-placeholder').forEach(el => {
        el.addEventListener('mouseenter', () => ring.classList.add('hovering'));
        el.addEventListener('mouseleave', () => ring.classList.remove('hovering'));
    });
})();

(function initTilt() {
    if (window.matchMedia('(hover: none)').matches) return;

    document.querySelectorAll('[data-tilt]').forEach(card => {
        const maxTilt = 7;

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width;
            const py = (e.clientY - rect.top) / rect.height;

            const rx = (0.5 - py) * maxTilt * 2;
            const ry = (px - 0.5) * maxTilt * 2;

            card.style.transform =
                `translateY(-8px) rotateX(${rx}deg) rotateY(${ry}deg)`;

            // Glare position for the ::after radial highlight
            card.style.setProperty('--mx', `${px * 100}%`);
            card.style.setProperty('--my', `${py * 100}%`);
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
})();

(function initHeroScene() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07030f, 0.045);

    const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        100
    );
    camera.position.set(0, 0.4, 9);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const COL = {
        cyan: 0x00e5ff,
        violet: 0x8b5cf6,
        magenta: 0xff2fd6,
        ice: 0xd8b4fe
    };

    const grid = new THREE.GridHelper(70, 44, COL.cyan, 0x3b2a75);
    grid.material.transparent = true;
    grid.material.opacity = 0.16;
    grid.position.y = -3.6;
    scene.add(grid);
    const GRID_CELL = 70 / 44;

    const headset = new THREE.Group();

    const visor = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 1.3, 1.5),
        new THREE.MeshBasicMaterial({
            color: COL.cyan,
            wireframe: true,
            transparent: true,
            opacity: 0.38
        })
    );
    headset.add(visor);

    const faceplate = new THREE.Mesh(
        new THREE.PlaneGeometry(2.28, 1.18),
        new THREE.MeshBasicMaterial({
            color: COL.violet,
            wireframe: true,
            transparent: true,
            opacity: 0.16
        })
    );
    faceplate.position.z = 0.76;
    headset.add(faceplate);

    const lensMat = new THREE.MeshBasicMaterial({
        color: COL.magenta,
        transparent: true,
        opacity: 0.9
    });
    [-0.55, 0.55].forEach(x => {
        const lens = new THREE.Mesh(
            new THREE.TorusGeometry(0.38, 0.03, 8, 40),
            lensMat
        );
        lens.position.set(x, 0, 0.78);
        headset.add(lens);
    });

    const strap = new THREE.Mesh(
        new THREE.TorusGeometry(1.5, 0.045, 8, 80, Math.PI * 1.15),
        new THREE.MeshBasicMaterial({
            color: COL.violet,
            transparent: true,
            opacity: 0.5
        })
    );
    strap.position.set(0, 0.05, -0.55);
    strap.rotation.z = Math.PI / 2 - (Math.PI * 1.15) / 2;
    headset.add(strap);

    const sensorGeo = new THREE.OctahedronGeometry(0.09, 0);
    const sensors = [];
    [[-1.05, 0.55, 0.78], [1.05, 0.55, 0.78],
     [-1.05, -0.55, 0.78], [1.05, -0.55, 0.78]].forEach(p => {
        const s = new THREE.Mesh(sensorGeo, new THREE.MeshBasicMaterial({
            color: COL.magenta,
            wireframe: true,
            transparent: true,
            opacity: 0.8
        }));
        s.position.set(p[0], p[1], p[2]);
        headset.add(s);
        sensors.push(s);
    });

    scene.add(headset);

    const scanRing = new THREE.Mesh(
        new THREE.TorusGeometry(3.0, 0.012, 8, 120),
        new THREE.MeshBasicMaterial({
            color: COL.cyan,
            transparent: true,
            opacity: 0.28
        })
    );
    scanRing.rotation.x = Math.PI / 2.3;
    scene.add(scanRing);

    const scanRing2 = new THREE.Mesh(
        new THREE.TorusGeometry(3.55, 0.01, 8, 120),
        new THREE.MeshBasicMaterial({
            color: COL.violet,
            transparent: true,
            opacity: 0.16
        })
    );
    scanRing2.rotation.x = Math.PI / 1.7;
    scanRing2.rotation.y = 0.4;
    scene.add(scanRing2);

    const HUD_W = 512, HUD_H = 300;

    function header(ctx, label, module) {
        ctx.fillStyle = 'rgba(0,229,255,0.9)';
        ctx.font = 'bold 17px "Courier New", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(label, 18, 30);
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(216,180,254,0.75)';
        ctx.fillText(module, HUD_W - 18, 30);
        ctx.strokeStyle = 'rgba(0,229,255,0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(18, 42);
        ctx.lineTo(HUD_W - 18, 42);
        ctx.stroke();
    }

    const CY = '0,229,255', MG = '255,47,214', VI = '139,92,246', IC = '216,180,254', WH = '242,236,255';
    function txt(ctx, s, x, y, c, size, align, bold) {
        ctx.font = (bold ? 'bold ' : '') + size + 'px "Courier New", monospace';
        ctx.fillStyle = 'rgba(' + c + ',0.9)';
        ctx.textAlign = align || 'left';
        ctx.fillText(s, x, y);
    }

    const GAMES = [['BEAT SABER', 'RHYTHM'], ['FNAF SISTER LOC.', 'HORROR'], ['FNAF ULT. CUSTOM NIGHT', 'HORROR'],
        ['UNTIL YOU FALL', 'ROGUELITE'], ['SPACE PIRATE TRAINER', 'ARCADE'], ['PROPAGATION VR', 'SURVIVAL'], ['CRISIS BRIGADE 2', 'FPS']];
    function drawGames(ctx, t) {
        ctx.clearRect(0, 0, HUD_W, HUD_H);
        header(ctx, 'GAMES.LINEUP', 'MOD.01 // 07 TITLES');
        const on = Math.floor(t * 0.9) % GAMES.length;
        GAMES.forEach((g, i) => {
            const y = 74 + i * 30;
            if (i === on) { ctx.fillStyle = 'rgba(' + MG + ',0.22)'; ctx.fillRect(18, y - 19, HUD_W - 36, 26); }
            txt(ctx, String(i + 1).padStart(2, '0'), 28, y, i === on ? MG : CY, 15, 'left', true);
            txt(ctx, g[0], 64, y, WH, 15);
            txt(ctx, g[1], HUD_W - 28, y, IC, 12, 'right');
        });
    }

    const RATES = [['1 ROUND', 20], ['SPECIAL', 45], ['3 ROUNDS', 50], ['5 ROUNDS', 75], ['30 MIN', 90], ['1 HOUR', 150]];
    function drawPricing(ctx, t) {
        ctx.clearRect(0, 0, HUD_W, HUD_H);
        header(ctx, 'PRICING.RATES', 'MOD.02 // SESSIONS');
        const on = Math.floor(t * 0.8) % RATES.length;
        RATES.forEach((r, i) => {
            const y = 78 + i * 36, w = r[1] / 150 * 240;
            txt(ctx, r[0], 28, y, CY, 14);
            ctx.fillStyle = 'rgba(' + (i === on ? MG : VI) + ',0.75)';
            ctx.fillRect(130, y - 13, w, 15);
            txt(ctx, '\u20B1' + r[1], 138 + w, y, WH, 15, 'left', true);
        });
    }

    let board = null;
    function drawBoard(ctx, t) {
        ctx.clearRect(0, 0, HUD_W, HUD_H);
        header(ctx, 'LEADERBOARD', 'MOD.03 // BEAT SABER');
        board = board || [...document.querySelectorAll('.beat-saber-leaderboard tbody tr')]
            .map(tr => [tr.children[1].textContent.trim(), tr.children[2].textContent.trim()]);
        if (!board.length) return;
        const num = v => parseInt(v.replace(/,/g, ''), 10), max = num(board[0][1]);
        board.forEach((r, i) => {
            const y = 84 + i * 43;
            txt(ctx, '#' + (i + 1), 28, y, i === 0 ? '255,215,0' : CY, 18, 'left', true);
            txt(ctx, r[0].toUpperCase(), 72, y, WH, 16);
            txt(ctx, r[1], HUD_W - 28, y, MG, 16, 'right', true);
            ctx.fillStyle = 'rgba(' + VI + ',0.3)';
            ctx.fillRect(72, y + 8, HUD_W - 100, 5);
            ctx.fillStyle = 'rgba(' + (i === 0 ? MG : CY) + ',0.85)';
            ctx.fillRect(72, y + 8, (HUD_W - 100) * num(r[1]) / max * (0.97 + Math.sin(t * 3 + i) * 0.03), 5);
        });
    }

    function drawQueueBox(ctx, t) {
        ctx.clearRect(0, 0, HUD_W, HUD_H);
        header(ctx, 'QUEUE.LIVE', 'MOD.04 // BOOTH.OS');
        const rows = queueCache.length ? queueCache.map(r => [r.name, r.game]) : [['NOBODY YET', 'BE THE FIRST IN LINE']];
        txt(ctx, 'NOW PLAYING', 28, 70, MG, 13, 'left', true);
        rows.slice(0, 4).forEach((r, i) => {
            const y = 104 + i * 40;
            txt(ctx, i === 0 ? '>>' : String(i).padStart(2, '0'), 28, y, i === 0 ? MG : CY, 18, 'left', true);
            txt(ctx, String(r[0]).toUpperCase().slice(0, 16), 66, y, WH, 18, 'left', true);
            txt(ctx, String(r[1]).toUpperCase().slice(0, 30), 66, y + 18, '154,143,192', 12);
        });
        txt(ctx, Math.max(0, queueCache.length - 1) + ' WAITING // JOIN THE LINE', 28, 268, IC, 13);
    }

    function drawAbout(ctx, t) {
        ctx.clearRect(0, 0, HUD_W, HUD_H);
        header(ctx, 'BOOTH.LOCATION', 'MOD.05 // ABOUT');
        const cx = 400, cy = 165, a = t * 1.4;
        ctx.strokeStyle = 'rgba(' + CY + ',0.3)';
        [30, 60, 90].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });
        ctx.strokeStyle = 'rgba(' + CY + ',0.9)';
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90); ctx.stroke();
        ctx.fillStyle = 'rgba(' + MG + ',0.9)';
        ctx.beginPath(); ctx.arc(cx + 28, cy - 22, 5 + (t * 8) % 8, 0, Math.PI * 2); ctx.globalAlpha = 0.3; ctx.fill();
        ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(cx + 28, cy - 22, 5, 0, Math.PI * 2); ctx.fill();
        txt(ctx, 'CHERC BUILDING', 28, 100, WH, 19, 'left', true);
        txt(ctx, 'MAIN CAMPUS - NEW SITE', 28, 124, CY, 13);
        txt(ctx, 'STUDENT-RUN WITH ISATECH', 28, 168, IC, 13);
        txt(ctx, 'SEPT 9-11 // 8AM-5PM', 28, 204, MG, 15, 'left', true);
        txt(ctx, 'VISITORS WELCOME', 28, 268, IC, 13);
    }

    const MARQUEE_W = 1024, MARQUEE_H = 72;
    function drawMarquee(ctx, t) {
        ctx.clearRect(0, 0, MARQUEE_W, MARQUEE_H);
        const msg = 'U-WEEK VR BOOTH >> PLAY >> EXPLORE >> EXPERIENCE >> P20 PER ROUND >> 30-MIN UNLIMITED P90 >> LEADERBOARD CHALLENGE LIVE >> SEPT 9-11 - 8AM TO 5PM >> ';
        ctx.font = 'bold 28px "Courier New", monospace';
        ctx.textBaseline = 'middle';
        const w = ctx.measureText(msg).width;
        let x = -(t * 90 % w);
        ctx.fillStyle = 'rgba(0,229,255,0.85)';
        for (; x < MARQUEE_W; x += w) {
            ctx.fillText(msg, x, MARQUEE_H / 2);
        }
    }

    const panels = [];

    function makePanel(opts) {
        const w = opts.w || 2.3;
        const h = opts.h || 1.35;
        const cw = opts.cw || HUD_W;
        const ch = opts.ch || HUD_H;

        const g = new THREE.Group();

        const edge = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h)),
            new THREE.LineBasicMaterial({
                color: opts.color || COL.cyan,
                transparent: true,
                opacity: 0.65
            })
        );
        g.add(edge);

        const depth = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, 1.4)),
            new THREE.LineBasicMaterial({ color: opts.color || COL.cyan, transparent: true, opacity: 0.25 })
        );
        depth.position.z = -0.7;
        g.add(depth);

        const cv = document.createElement('canvas');
        cv.width = cw; cv.height = ch;
        const ctx = cv.getContext('2d');

        const tex = new THREE.CanvasTexture(cv);
        tex.minFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;

        const screen = new THREE.Mesh(
            new THREE.PlaneGeometry(w * 0.95, h * 0.92),
            new THREE.MeshBasicMaterial({
                map: tex,
                transparent: true,
                opacity: 0.9,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                side: THREE.DoubleSide
            })
        );
        screen.position.z = 0.012;
        g.add(screen);

        g.position.copy(opts.pos);
        g.rotation.y = opts.rotY || 0;

        const panel = {
            g, ctx, tex, screen, edge, k: opts.k,
            draw: opts.draw,
            phase: Math.random() * Math.PI * 2,
            baseY: opts.pos.y,
            baseRotY: opts.rotY || 0
        };

        scene.add(g);
        panels.push(panel);
        return panel;
    }

    const IDS = ['games', 'pricing', 'leaderboard', 'queue', 'about'];
    [   [-3.9, 1.95, -1.6, 0.55, COL.cyan, drawGames],
        [0, 3.05, -3.4, 0, COL.violet, drawPricing],
        [3.9, 1.75, -1.9, -0.55, COL.magenta, drawBoard],
        [3.8, -1.85, -1.3, -0.5, COL.cyan, drawQueueBox],
        [-3.7, -1.75, -0.9, 0.5, COL.violet, drawAbout]
    ].forEach((b, k) => makePanel({
        k, pos: new THREE.Vector3(b[0], b[1], b[2]), rotY: b[3], color: b[4], draw: b[5]
    }));

    makePanel({ 
        w: 9.4, h: 0.55,
        cw: MARQUEE_W, ch: MARQUEE_H,
        pos: new THREE.Vector3(0, -2.95, -2.2),
        color: COL.violet,
        k: -9,
        draw: drawMarquee
    });

    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 350 : 850;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const palette = [
        new THREE.Color(0x00e5ff),
        new THREE.Color(0x8b5cf6),
        new THREE.Color(0xff2fd6),
        new THREE.Color(0xd8b4fe)
    ];

    for (let i = 0; i < particleCount; i++) {
        const r = 6 + Math.random() * 18;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);

        positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);

        const c = palette[Math.floor(Math.random() * palette.length)];
        colors[i * 3]     = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particles = new THREE.Points(
        particleGeo,
        new THREE.PointsMaterial({
            size: 0.055,
            vertexColors: true,
            transparent: true,
            opacity: 0.85,
            depthWrite: false
        })
    );
    scene.add(particles);

    const shards = [];
    const shardGeo = new THREE.OctahedronGeometry(0.18, 0);
    for (let i = 0; i < (isMobile ? 4 : 9); i++) {
        const shard = new THREE.Mesh(
            shardGeo,
            new THREE.MeshBasicMaterial({
                color: i % 2 ? COL.magenta : COL.cyan,
                wireframe: true,
                transparent: true,
                opacity: 0.5
            })
        );
        const angle = (i / 9) * Math.PI * 2;
        const radius = 4.2 + Math.random() * 3;
        shard.position.set(
            Math.cos(angle) * radius,
            (Math.random() - 0.5) * 6,
            Math.sin(angle) * radius * 0.6 - 2
        );
        shard.userData = {
            speed: 0.3 + Math.random() * 0.6,
            offset: Math.random() * Math.PI * 2
        };
        scene.add(shard);
        shards.push(shard);
    }

    let mouseX = 0, mouseY = 0;
    let targetX = 0, targetY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    let heroVisible = true;
    const heroSection = document.querySelector('.hero');

    if ('IntersectionObserver' in window && heroSection) {
        new IntersectionObserver((entries) => {
            heroVisible = entries[0].isIntersecting;
        }, { threshold: 0.02 }).observe(heroSection);
    }

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const heroStop = { pos: new THREE.Vector3(), look: new THREE.Vector3(0, 0.3, 0) };
    const stops = [heroStop].concat(panels.filter(p => p.k >= 0).map(p => ({
        pos: p.g.position.clone().add(
            new THREE.Vector3(Math.sin(p.baseRotY), 0, Math.cos(p.baseRotY)).multiplyScalar(1.9)),
        look: p.g.position.clone()
    })));
    const secs = IDS.map(id => document.getElementById(id));
    const camLook = new THREE.Vector3();
    let cp = 0;

    function scrollStage() {
        return secs.reduce((sum, s) => sum + Math.min(1, Math.max(0,
            1 - (s.offsetTop - window.scrollY) / window.innerHeight)), 0);
    }

    const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
    function boxAt(ev) {
        pt.set(ev.clientX / window.innerWidth * 2 - 1, -(ev.clientY / window.innerHeight) * 2 + 1);
        ray.setFromCamera(pt, camera);
        const hit = ray.intersectObjects(panels.filter(p => p.k >= 0).map(p => p.screen))[0];
        return hit ? panels.findIndex(p => p.screen === hit.object) : -1;
    }
    canvas.addEventListener('click', ev => {
        const k = boxAt(ev);
        if (k >= 0) secs[k].scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    canvas.addEventListener('mousemove', ev => {
        canvas.style.cursor = boxAt(ev) >= 0 ? 'pointer' : '';
    });

    const clock = new THREE.Clock();
    let frame = 0;

    function animate() {
        requestAnimationFrame(animate);

        const t = clock.getElapsedTime();
        frame++;

        targetX += (mouseX - targetX) * 0.04;
        targetY += (mouseY - targetY) * 0.04;

        cp += (scrollStage() - cp) * 0.08;
        const i = Math.min(Math.floor(cp), 4), f = cp - i, e = f * f * (3 - 2 * f);
        heroStop.pos.set(0, 0.4, 9 * Math.min(1.8, Math.max(1, 0.95 / camera.aspect)));
        camera.position.lerpVectors(stops[i].pos, stops[i + 1].pos, e);
        camera.position.x += targetX * 0.6;
        camera.position.y -= targetY * 0.4;
        camLook.lerpVectors(stops[i].look, stops[i + 1].look, e);
        camera.lookAt(camLook);

        headset.rotation.y = Math.sin(t * 0.35) * 0.28 + targetX * 0.25;
        headset.rotation.x = Math.sin(t * 0.5) * 0.05 - targetY * 0.15;
        headset.position.y = Math.sin(t * 0.8) * 0.15;

        sensors.forEach(s => {
            s.rotation.x = t * 1.2;
            s.rotation.y = t * 0.9;
        });

        scanRing.rotation.z = t * 0.25;
        scanRing2.rotation.z = -t * 0.18;

        grid.position.z = (t * 0.9) % GRID_CELL;

        particles.rotation.y = t * 0.02;
        particles.rotation.x = Math.sin(t * 0.05) * 0.05;

        shards.forEach(shard => {
            shard.position.y += Math.sin(t * shard.userData.speed + shard.userData.offset) * 0.003;
            shard.rotation.x = t * shard.userData.speed;
            shard.rotation.y = t * shard.userData.speed * 0.7;
        });

        if (frame % 3 === 0) {
            panels.forEach(p => {
                p.draw(p.ctx, t);
                p.tex.needsUpdate = true;
            });
        }

        panels.forEach(p => {
            p.g.position.y = p.baseY + Math.sin(t * 0.7 + p.phase) * 0.1;
            p.g.rotation.y = p.baseRotY + Math.sin(t * 0.5 + p.phase) * 0.03;
            p.g.rotation.x = Math.sin(t * 0.4 + p.phase) * 0.02;
            const focus = Math.max(0, 1 - Math.abs(cp - (p.k + 1)));
            p.screen.material.opacity = (0.86 + Math.sin(t * 6 + p.phase) * 0.08) * (1 - 0.75 * focus);
            p.edge.material.opacity = 0.65 + 0.35 * focus;
        });

        renderer.render(scene, camera);
    }

    animate();
})();

function setLeaderboardLabels() {
    document.querySelectorAll('.leaderboard-table').forEach(table => {
        const ths = [...table.querySelectorAll('thead th')];

        table.querySelectorAll('tbody tr').forEach(tr => {
            tr.querySelectorAll('td').forEach((td, i) => {
                if (!ths[i]) return;

                td.setAttribute(
                    'data-label',
                    ths[i].textContent.trim()
                );

                if (
                    !td.querySelector('.rank-badge') &&
                    !td.querySelector('.val')
                ) {
                    const span = document.createElement('span');
                    span.className = 'val';

                    while (td.firstChild) {
                        span.appendChild(td.firstChild);
                    }

                    td.appendChild(span);
                }
            });
        });
    });
}

setLeaderboardLabels();

let supabaseClient = null;

try {
    supabaseClient = window.supabase.createClient(
        'https://nbryhdguniflsntyobac.supabase.co',
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5icnloZGd1bmlmbHNudHlvYmFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg5NzczOTksImV4cCI6MjEwNDU1MzM5OX0.5nhTK57SAvizDCgCOO1JEAk04CUR3bxIr-50UolRf-U'
    );
} catch (err) {
    console.error('Supabase failed to initialize:', err);
}

const LONG_GAMES = [
    "FNAF Sister Location VR",
    "Until You Fall",
    "Propagation VR"
];

let queueCache = [];

async function refreshQueue() {
    if (!supabaseClient) return;

    const { data, error } = await supabaseClient
        .from('queue')
        .select('*')
        .order('created_at', { ascending: true })
        .order('id', { ascending: true });

    if (error) {
        console.error(error);
        return;
    }

    queueCache = data || [];
    renderQueue();
}

if (supabaseClient) {
    supabaseClient
        .channel('queue-live')
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'queue'
            },
            refreshQueue
        )
        .subscribe();
}

function renderQueue() {
    const q = queueCache;

    const npEl = document.getElementById('npName');
    const listEl = document.getElementById('queueList');
    const emptyEl = document.getElementById('queueEmpty');
    const countEl = document.getElementById('queueCount');

    if (q.length === 0) {
        npEl.textContent = 'Nobody yet';
        listEl.innerHTML = '';
        emptyEl.style.display = 'block';
        countEl.textContent = '0 waiting';
        return;
    }

    const now = q[0];

    npEl.textContent =
        `${now.name} — ${now.game} (${now.pass_label})`;

    listEl.innerHTML = '';

    q.slice(1).forEach((item, idx) => {
        const li = document.createElement('li');

        li.className = 'queue-item';

        li.innerHTML = `
            <span class="queue-num">${idx + 1}</span>

            <div class="queue-info">
                <div class="queue-name">
                    ${escapeHtml(item.name)}
                </div>

                <div class="queue-meta">
                    ${escapeHtml(item.game)} &bull; ${escapeHtml(item.pass_label)}
                </div>
            </div>

            <button
                class="queue-remove staff-only"
                data-id="${item.id}"
                title="Remove"
            >
                &times;
            </button>
        `;

        listEl.appendChild(li);
    });

    emptyEl.style.display = 'none';
    countEl.textContent = `${q.length - 1} waiting`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function addToQueue(name, game, pass) {
    if (!supabaseClient) return;

    const pass_label =
        pass === '1round-special'
            ? '1 round \u2014 special'
            : pass === '30min'
                ? '30 min'
                : pass === '1hour'
                    ? '1 Hour'
                    : pass === 'rounds-20'
                        ? 'Rounds (20)'
                        : pass === 'rounds-50'
                            ? 'Rounds (50)'
                            : 'Rounds (75)';

    const { error } = await supabaseClient
        .from('queue')
        .insert({
            name,
            game,
            pass,
            pass_label
        });

    if (error) {
        console.error(error);
    }
}

async function removeFromQueue(id) {
    if (!supabaseClient) return;

    await supabaseClient
        .from('queue')
        .delete()
        .eq('id', id);
}

async function completeAndCallNext() {
    if (!supabaseClient || queueCache.length === 0) return;

    await supabaseClient
        .from('queue')
        .delete()
        .eq('id', queueCache[0].id);
}

const staffBtn = document.getElementById('staffBtn');
const staffLogin = document.getElementById('staffLogin');
const staffLogout = document.getElementById('staffLogout');

staffBtn?.addEventListener('click', () => {
    staffLogin.style.display =
        staffLogin.style.display === 'none'
            ? 'flex'
            : 'none';
});

document.getElementById('staffLoginBtn')?.addEventListener(
    'click',
    async () => {
        if (!supabaseClient) return;

        const email =
            document.getElementById('staffEmail').value.trim();

        const password =
            document.getElementById('staffPassword').value;

        const { error } =
            await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

        if (error) {
            alert('Login failed: ' + error.message);
        }
    }
);

staffLogout?.addEventListener('click', async () => {
    if (!supabaseClient) return;

    await supabaseClient.auth.signOut();
});

if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange(
        (event, session) => {
            const isStaff = !!session;

            document.body.classList.toggle(
                'staff',
                isStaff
            );

            if (staffBtn) {
                staffBtn.style.display =
                    isStaff ? 'none' : '';
            }

            if (staffLogout) {
                staffLogout.style.display =
                    isStaff ? '' : 'none';
            }

            if (isStaff && staffLogin) {
                staffLogin.style.display = 'none';
            }
        }
    );
}

document.getElementById('completeBtn')
    ?.addEventListener(
        'click',
        completeAndCallNext
    );

const queueForm = document.getElementById('queueForm');
const passSelect = document.getElementById('queuePass');
const gameSelect = document.getElementById('queueGame');
const passHint = document.getElementById('passHint');

function checkPassGame() {
    const isLong =
        LONG_GAMES.includes(gameSelect.value);

    if (
        isLong &&
        passSelect.value === 'rounds'
    ) {
        passHint.textContent =
            'This game requires a special or timed pass.';

        return false;
    }

    passHint.textContent = '';
    return true;
}

if (passSelect && gameSelect) {
    passSelect.addEventListener(
        'change',
        checkPassGame
    );

    gameSelect.addEventListener(
        'change',
        checkPassGame
    );
}

if (queueForm) {
    queueForm.addEventListener(
        'submit',
        async (e) => {
            e.preventDefault();

            if (!checkPassGame()) return;

            const name =
                document
                    .getElementById('queueName')
                    .value
                    .trim();

            if (!name) return;

            await addToQueue(
                name,
                gameSelect.value,
                passSelect.value
            );

            queueForm.reset();
            checkPassGame();
        }
    );
}

document.getElementById('queueList')
    ?.addEventListener('click', (e) => {
        const btn =
            e.target.closest('.queue-remove');

        if (btn) {
            removeFromQueue(btn.dataset.id);
        }
    });

refreshQueue();
