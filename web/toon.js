export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
const SH_SKIN = [
    0.96,
    0.86,
    0.84
];
const SH_CLOTH = [
    0.64,
    0.66,
    0.74
];
const SH_FELT = [
    0.62,
    0.62,
    0.7
];
const rad = (d)=>d * Math.PI / 180;
const clamp = (x, a, b)=>Math.max(a, Math.min(b, x));
export const mul = (c, m)=>{
    const n = parseInt(c.slice(1), 16);
    const ch = (v, k)=>Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
    return `#${ch(n >> 16 & 255, m[0])}${ch(n >> 8 & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c, k)=>mul(c, [
        k,
        k,
        k
    ]);
export const mix = (a, b, t)=>{
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    const ch = (s)=>Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t).toString(16).padStart(2, "0");
    return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const rnd = (seed, k)=>{
    const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
};
const rotPts = (pts, a, cx, cy)=>pts.map(([x, y])=>[
            cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
            cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)
        ]);
const rotAbout = (q, a, c)=>rotPts([
        q
    ], a, c[0], c[1])[0];
const lerp2 = (a, b, t)=>[
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t
    ];
const curve = (a, k, b, n = 10)=>{
    const c = [
        2 * k[0] - (a[0] + b[0]) / 2,
        2 * k[1] - (a[1] + b[1]) / 2
    ], out = [];
    for(let i = 0; i <= n; i++){
        const t = i / n, s = 1 - t;
        out.push([
            s * s * a[0] + 2 * s * t * c[0] + t * t * b[0],
            s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]
        ]);
    }
    return out;
};
export const RIFLEMAN = {
    jacket: "#357650",
    pants: "#3d4440",
    boots: INK,
    hat: "shako",
    belt: "#f1efe6",
    buttons: "#d9dde0",
    rifle: true
};
export const OFFICER = {
    ...RIFLEMAN,
    hat: "shako_tall",
    buttons: "#e8c45a",
    sash: "#c0353a",
    sword: true,
    moustache: "#4a3020",
    rifle: false,
    belt: null,
    build: "stout"
};
export const KID = {
    jacket: "#f08a2c",
    pants: "#3b5b9a",
    boots: "#f4f1ea",
    hat: "cap",
    cap: "#e2453c",
    build: "kid"
};
export const PARENT = {
    jacket: "#7b5ac9",
    pants: "#3b3f52",
    boots: "#5a3b2a",
    hat: "hair",
    hair: "#5a3b2a"
};
export const SKINS = [
    SKIN,
    "#f5c9a0",
    "#ecd0b6",
    "#c99067"
];
export const soldier = (v = 0, extra = {})=>{
    const o = {
        ...RIFLEMAN,
        skin: SKINS[v % 4]
    };
    if (v % 4 === 1) o.moustache = "#4a3426";
    if (v % 4 === 3) o.moustache = "#2a201a";
    return {
        ...o,
        ...extra
    };
};
export const townsfolk = (v = 0)=>{
    const coats = [
        "#3f6fb5",
        "#8c3b4a",
        "#5d7a3a",
        "#b5653f",
        "#2f5f6a",
        "#7b5ac9"
    ];
    const o = {
        jacket: coats[v % 6],
        pants: "#3b3f52",
        boots: "#4a3426",
        skin: SKINS[v % 4]
    };
    return v % 2 ? {
        ...o,
        hat: "bonnet",
        dress: [
            "#d9a441",
            "#c25a7a",
            "#5a8fc2"
        ][v % 3]
    } : {
        ...o,
        hat: "tophat"
    };
};
export class Pen {
    g;
    ol = 12;
    rot = null;
    constructor(g){
        this.g = g;
    }
    P(x, y) {
        if (!this.rot) return [
            x,
            y
        ];
        const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
        return [
            cx + (x - cx) * c - (y - cy) * s + dx,
            cy + (x - cx) * s + (y - cy) * c + dy
        ];
    }
    path(pts, close) {
        const g = this.g;
        g.beginPath();
        pts.forEach((p, i)=>{
            const [x, y] = this.P(p[0], p[1]);
            if (i) g.lineTo(x, y);
            else g.moveTo(x, y);
        });
        if (close) g.closePath();
    }
    poly(pts, fill, ol) {
        const g = this.g, w = ol ?? this.ol;
        this.path(pts, true);
        if (fill) {
            g.fillStyle = fill;
            g.fill();
        }
        if (w) {
            g.lineWidth = w;
            g.strokeStyle = INK;
            g.lineJoin = "round";
            g.stroke();
        }
    }
    ell(cx, cy, rx, ry, fill, ol, a0 = 0, a1 = 360, rot = 0) {
        this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
    }
    line(pts, fill, w, ink = true) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        if (ink) {
            this.path(pts, false);
            g.strokeStyle = INK;
            g.lineWidth = w + 2 * this.ol * 0.9;
            g.stroke();
        }
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    stroke(pts, w, fill = INK) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    arc(cx, cy, rx, ry, a0, a1, w, fill = INK) {
        const pts = [];
        for(let i = 0; i <= 24; i++)pts.push([
            cx + rx * Math.cos(rad(a0 + (a1 - a0) * i / 24)),
            cy + ry * Math.sin(rad(a0 + (a1 - a0) * i / 24))
        ]);
        this.stroke(pts, w, fill);
    }
    dot(cx, cy, r, fill = INK) {
        const [x, y] = this.P(cx, cy);
        this.g.beginPath();
        this.g.arc(x, y, r, 0, Math.PI * 2);
        this.g.fillStyle = fill;
        this.g.fill();
    }
    clip(pts, fn) {
        const g = this.g;
        g.save();
        this.path(pts, true);
        g.clip();
        fn();
        g.restore();
    }
    shadedFill(pts, base, shadow, light, R, shift = 0.45, r0 = 1.05, r1 = 1.25) {
        const g = this.g, n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
        const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
        gr.addColorStop(0, base);
        gr.addColorStop(r0 / r1, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    gradFill(pts, base, shadow, light, flat = 0.22) {
        const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
        let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
            const d = x * dx + y * dy;
            lo = Math.min(lo, d);
            hi = Math.max(hi, d);
        }
        const dc = cx * dx + cy * dy;
        const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
        const gr = g.createLinearGradient(ax, ay, bx, by);
        gr.addColorStop(0, base);
        gr.addColorStop(flat, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    inkRing(pts, w0, thick, k = 0.45, col = INK) {
        const n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const out = [], inn = [];
        pts.forEach((q, i)=>{
            const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
            let nx = b[1] - a[1], ny = a[0] - b[0];
            const l = Math.hypot(nx, ny) || 1;
            nx /= l;
            ny /= l;
            const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
            out.push([
                q[0] + nx * h,
                q[1] + ny * h
            ]);
            inn.push([
                q[0] - nx * h,
                q[1] - ny * h
            ]);
        });
        const g = this.g;
        const trace = (r)=>{
            r.forEach(([x0, y0], i)=>{
                const [x, y] = this.P(x0, y0);
                if (i) g.lineTo(x, y);
                else g.moveTo(x, y);
            });
            g.closePath();
        };
        g.beginPath();
        trace(out);
        trace(inn.reverse());
        g.fillStyle = col;
        g.fill("evenodd");
    }
    band(pts, fill, w, rim, cap = "butt") {
        const g = this.g;
        g.lineCap = cap;
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = INK;
        g.lineWidth = w + 2 * rim;
        g.stroke();
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
        g.lineCap = "round";
    }
}
const ellPts = (cx, cy, rx, ry, a0 = 0, a1 = 360, rot = 0, n = 48)=>{
    const r = rad(rot), pts = [];
    for(let i = 0; i <= n; i++){
        const a = rad(a0 + (a1 - a0) * i / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
        pts.push([
            cx + x * Math.cos(r) - y * Math.sin(r),
            cy + x * Math.sin(r) + y * Math.cos(r)
        ]);
    }
    return pts;
};
const rrect = (x0, y0, x1, y1, r, n = 8)=>{
    const pts = [];
    for (const [cx, cy, a] of [
        [
            x1 - r,
            y0 + r,
            -90
        ],
        [
            x1 - r,
            y1 - r,
            0
        ],
        [
            x0 + r,
            y1 - r,
            90
        ],
        [
            x0 + r,
            y0 + r,
            180
        ]
    ])for(let i = 0; i <= n; i++)pts.push([
        cx + r * Math.cos(rad(a + 90 * i / n)),
        cy + r * Math.sin(rad(a + 90 * i / n))
    ]);
    return pts;
};
const taper = (p, a, b, wa, wb, col = INK)=>{
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    p.poly([
        [
            a[0] + nx * wa / 2,
            a[1] + ny * wa / 2
        ],
        [
            b[0] + nx * wb / 2,
            b[1] + ny * wb / 2
        ],
        [
            b[0] - nx * wb / 2,
            b[1] - ny * wb / 2
        ],
        [
            a[0] - nx * wa / 2,
            a[1] - ny * wa / 2
        ]
    ], col, 0);
    p.dot(a[0], a[1], wa / 2, col);
    p.dot(b[0], b[1], wb / 2, col);
};
export const blobPts = (cx, cy, B, n = 72)=>{
    const ph = [
        rnd(B.seed, 11),
        rnd(B.seed, 12),
        rnd(B.seed, 13)
    ].map((v)=>v * Math.PI * 2);
    const pts = [];
    for(let i = 0; i < n; i++){
        const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
        let X = Math.sign(c) * Math.abs(c) ** e;
        const Y = Math.sign(s) * Math.abs(s) ** e;
        X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
        const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
        const x = B.a * X * r, y = B.b * Y * r;
        pts.push([
            cx + x * Math.cos(B.rot) - y * Math.sin(B.rot),
            cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)
        ]);
    }
    return pts;
};
export const headBlob = (seed, a = 118, facing = 0)=>({
        a,
        b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
        nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5),
        nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
        egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
        asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
        rot: rad(8 * (rnd(seed, 7) - 0.5)),
        noise: 0.008,
        seed
    });
export const thickAngle = (light)=>Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);
const FACE = {
    neutral: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "dash"
    },
    stern: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            3,
            -2
        ],
        mouth: "frown"
    },
    grin: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -3,
            -3
        ],
        mouth: "grin"
    },
    laugh: {
        eye: [
            "squeeze",
            "squeeze"
        ],
        brow: [
            -4,
            -4
        ],
        mouth: "laugh"
    },
    whistle: {
        eye: [
            "dash",
            "dash"
        ],
        brow: [
            -2,
            -4
        ],
        mouth: "o"
    },
    nervous: {
        eye: [
            "small",
            "small"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    shock: {
        eye: [
            "shock",
            "shock"
        ],
        brow: [
            -7,
            -6
        ],
        mouth: "O"
    },
    relief: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "smileWide"
    },
    relief_open: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "grin"
    },
    dazed: {
        eye: [
            "spiral",
            "spiral"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    pained: {
        eye: [
            "squeeze",
            "lid"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "teeth"
    },
    smile: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smirk"
    },
    smile_closed: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smile"
    },
    lick: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "lick"
    }
};
const halfLid = (k)=>k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k;
const eyeKind = (k, lid)=>lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b)=>b === true ? 1 : Number(b) || 0;
const eye = (p, kind, x, ey, u, side, look, skin)=>{
    const lx = x + look * 3 * u, lw = 3.8 * u;
    switch(kind){
        case "dot":
            p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0);
            break;
        case "small":
            p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0);
            break;
        case "lid":
            p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey - u
                ],
                [
                    x + 9 * u,
                    ey - u
                ]
            ], lw);
            break;
        case "slit":
            p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey
                ],
                [
                    x + 9 * u,
                    ey
                ]
            ], lw);
            break;
        case "happy":
            p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw);
            break;
        case "dash":
            p.stroke([
                [
                    x - 8.5 * u,
                    ey
                ],
                [
                    x + 8.5 * u,
                    ey
                ]
            ], lw);
            break;
        case "squeeze":
            p.stroke([
                [
                    x + 6 * u * side,
                    ey - 5 * u
                ],
                [
                    x - 6 * u * side,
                    ey
                ],
                [
                    x + 6 * u * side,
                    ey + 5 * u
                ]
            ], lw);
            break;
        case "shock":
        case "shockHalf":
            p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u);
            p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
            if (kind === "shockHalf") {
                p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360);
                p.stroke([
                    [
                        x - 11 * u,
                        ey
                    ],
                    [
                        x + 11 * u,
                        ey
                    ]
                ], 2.6 * u);
            }
            break;
        default:
            {
                const s = [];
                for(let t = 1; t < 15; t++)s.push([
                    x + Math.cos(t * 0.9) * t * 0.55 * u,
                    ey + Math.sin(t * 0.9) * t * 0.55 * u
                ]);
                p.stroke(s, 2.4 * u);
            }
    }
};
const dmouth = (p, mx, y, rx, ry, u, tongue = false)=>{
    p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
    p.clip([
        [
            mx - rx,
            y
        ],
        [
            mx + rx,
            y
        ],
        [
            mx + rx,
            y + 3 * u
        ],
        [
            mx - rx,
            y + 3 * u
        ]
    ], ()=>p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
    if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
    p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};
const mouth = (p, kind, mx, my, u, k = 1)=>{
    const mw = 4 * u;
    switch(kind){
        case "dash":
            p.stroke([
                [
                    mx - 5.5 * u * k,
                    my
                ],
                [
                    mx + 5.5 * u * k,
                    my - 0.8 * u
                ]
            ], mw);
            break;
        case "frown":
            p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw);
            break;
        case "smirk":
            p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw);
            break;
        case "smile":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            break;
        case "smileWide":
            p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw);
            break;
        case "grin":
            dmouth(p, mx, my - u, 12 * u * k, 8 * u, u);
            break;
        case "laugh":
            dmouth(p, mx, my, 16 * u * k, 11 * u, u, true);
            break;
        case "o":
            p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u);
            break;
        case "O":
            p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u);
            break;
        case "wave":
            {
                const s = [];
                for(let i = 0; i <= 12; i++)s.push([
                    mx - 9 * u * k + i * 1.5 * u * k,
                    my + 1.5 * u * Math.sin(i * 1.3)
                ]);
                p.stroke(s, 3 * u);
                break;
            }
        case "teeth":
            p.poly([
                [
                    mx - 12 * u * k,
                    my - 4 * u
                ],
                [
                    mx + 12 * u * k,
                    my - 4 * u
                ],
                [
                    mx + 11 * u * k,
                    my + 4 * u
                ],
                [
                    mx - 11 * u * k,
                    my + 4 * u
                ]
            ], WHITE, 3 * u);
            for (const j of [
                -1,
                0,
                1
            ])p.stroke([
                [
                    mx + j * 6 * u * k,
                    my - 4 * u
                ],
                [
                    mx + j * 6 * u * k,
                    my + 4 * u
                ]
            ], 1.5 * u);
            break;
        case "lick":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u);
            break;
    }
};
const faceFront = (p, cx, cy, W, expr, facing, look, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
    const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
    for (const side of [
        -1,
        1
    ]){
        const x = fx + side * ex;
        const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
        eye(p, kind, x, ey, u, side, look, skin);
        const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
        if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
        else taper(p, [
            x - side * 8.5 * u,
            by + dI * u
        ], [
            x + side * 8.5 * u,
            by + dO * u
        ], 5 * u, 2.5 * u);
    }
    const mx = cx + 8 * u * facing, my = cy + 20 * u;
    mouth(p, F.mouth, mx, my, u);
    if (moustache) for (const s of [
        -1,
        1
    ])taper(p, [
        mx + s * 1.5 * u,
        cy + 12.5 * u
    ], [
        mx + s * (stout ? 19 : 15) * u,
        cy + (stout ? 10.5 : 15) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const faceSide = (p, hx, hy, W, expr, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
    const kind = eyeKind(F.eye[1], lid);
    eye(p, kind, ex, ey, u, 1, 0.6, skin);
    const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
    if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [
        ex + 8 * u,
        by + dI * u
    ], [
        ex - 7 * u,
        by - u + dO * u
    ], 5 * u, 2.5 * u);
    p.stroke([
        [
            hx + 44 * u,
            hy + 4 * u
        ],
        [
            hx + 47.5 * u,
            hy + 9 * u
        ],
        [
            hx + 43 * u,
            hy + 10 * u
        ]
    ], 3 * u);
    mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
    if (moustache) taper(p, [
        hx + 41 * u,
        hy + 13.5 * u
    ], [
        hx + 25 * u,
        hy + (stout ? 11.5 : 16) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
const hatBehind = (p, o, H, cx, hc, light, thick, ow, side)=>{
    if (o.hat !== "bonnet") return;
    const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, {
        ...H,
        a: H.a * 1.17,
        b: H.b * 1.13,
        asym: 0,
        egg: 0.04,
        seed: H.seed + 3
    });
    p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
    p.inkRing(bb, ow * 0.85, thick);
};
const hatOn = (p, o, hp, H, cx, hc, light, seed, facing, side)=>{
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
    const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5));
    const R = (pts)=>rotPts(pts, a, cx, hc);
    const sag = (yb, wb)=>{
        const base = [];
        for(let i = 0; i <= 12; i++){
            const t = i / 12;
            base.push([
                cx + wb * (2 * t - 1),
                yb + 3 * u * (1 - (2 * t - 1) ** 2)
            ]);
        }
        return base;
    };
    if (o.hat === "shako" || o.hat === "shako_tall") {
        const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
        if (tall) p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 5 * u,
                    yb - ht + 0.07 * HH
                ],
                [
                    cx + wt + 5 * u,
                    yb - ht + 0.07 * HH
                ]
            ]), "#e8c45a", 0.06 * HH, 1.5 * u));
        p.poly(body, null, ow);
        const deg = a * 180 / Math.PI;
        if (side) {
            p.poly(R([
                [
                    cx + 36 * u,
                    yb - 1 * u
                ],
                [
                    cx + 60 * u,
                    yb + 8 * u
                ],
                [
                    cx + 34 * u,
                    yb + 6 * u
                ]
            ]), "#16171b", 2.5 * u);
            const [tx, ty] = R([
                [
                    cx + 24 * u,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        } else {
            const [px, py] = R([
                [
                    cx + 3 * u * facing,
                    yb + 3 * u
                ]
            ])[0];
            p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg);
            const [bx, by] = R([
                [
                    cx,
                    yb - 0.45 * ht
                ]
            ])[0];
            p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg);
            p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
            const [tx, ty] = R([
                [
                    cx,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        }
    } else if (o.hat === "cap" || o.hat === "hair") {
        const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
        const keep = (x, y)=>y < cut || side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b;
        const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i)=>keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
        const arc = [
            ...hp.slice(startIdx),
            ...hp.slice(0, startIdx)
        ].filter(([x, y])=>keep(x, y)).map(([x, y])=>[
                cx + (x - cx) * 1.03,
                hc + (y - hc) * 1.03
            ]);
        if (arc.length < 3) return;
        if (o.hat === "hair") {
            const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
            for(let i = 1; i < 6; i++)arc.push([
                x0 + (x1 - x0) * i / 6,
                y0 + (y1 - y0) * i / 6 + (i % 2 ? 4 * u : 0)
            ]);
        }
        const col = o.hat === "cap" ? o.cap : o.hair;
        p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
        p.poly(arc, null, ow);
        if (o.hat === "hair") {
            const s = side ? -1 : facing || 1;
            p.stroke([
                [
                    cx + s * 10 * u,
                    cut - 30 * u
                ],
                [
                    cx + s * 2 * u,
                    cut - 12 * u
                ]
            ], 1.2 * u);
        }
        if (o.hat === "cap") {
            const deg = a * 180 / Math.PI;
            if (side) p.poly(R([
                [
                    cx + 40 * u,
                    cut - 2 * u
                ],
                [
                    cx + 74 * u,
                    cut + 4 * u
                ],
                [
                    cx + 40 * u,
                    cut + 6 * u
                ]
            ]), shade(col, 0.8), ow);
            else {
                const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([
                    [
                        cx + s * 4 * u,
                        cut + 1.5 * u
                    ]
                ])[0];
                p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
            }
        }
    } else if (o.hat === "tophat") {
        const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
        p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 4 * u,
                    yb - 0.13 * HH
                ],
                [
                    cx + wt + 4 * u,
                    yb - 0.13 * HH
                ]
            ]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
        p.poly(body, null, ow);
        const [bx, by] = R([
            [
                cx,
                yb + 1 * u
            ]
        ])[0];
        p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, a * 180 / Math.PI);
    } else if (o.hat === "bonnet") {
        const [bx, by] = R([
            [
                cx + (side ? 6 * u : 0),
                crown + 0.16 * HH
            ]
        ])[0];
        p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
        p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
        const cy = hc + H.b * 0.98;
        p.stroke([
            [
                cx - 14 * u,
                cy - 4 * u
            ],
            [
                cx,
                cy + 2 * u
            ],
            [
                cx + 14 * u,
                cy - 4 * u
            ]
        ], 2 * u, BONNET_BRIM);
    }
};
const BUILD = {
    adult: {
        a: 128,
        torso: 1.1,
        legs: 1.25,
        tw: 0.8
    },
    stout: {
        a: 128,
        torso: 1.15,
        legs: 1.2,
        tw: 0.92
    },
    kid: {
        a: 112,
        torso: 0.85,
        legs: 1.0,
        tw: 0.72
    }
};
const footStroke = (p, a, b, w, col)=>{
    if (col !== INK) p.stroke([
        a,
        b
    ], w + 3, INK);
    p.stroke([
        a,
        b
    ], w, col);
};
export const bodyFront = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave, light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
    const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
    const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
    const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
    const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
    const thick = thickAngle(light), ow = 5 * u;
    const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
    const legW = 5.8 * u, footW = 7.5 * u;
    p.rot = null;
    if (mode === "sit") {
        for (const side of [
            -1,
            1
        ]){
            const h = [
                300 + side * 15 * u,
                hipY
            ], k = [
                300 + side * 36 * u,
                hipY + 0.2 * HH
            ], f = [
                300 + side * 44 * u,
                sole - 8 * u
            ];
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, [
                f[0] - side * 2 * u,
                f[1]
            ], [
                f[0] + side * 12 * u,
                f[1] - 5 * u
            ], footW, footCol);
        }
    } else if (mode === "fall") {
        const legs = [
            [
                [
                    300 - 15 * u,
                    hipY
                ],
                [
                    300 - 46 * u,
                    hipY + 0.5 * HH
                ],
                [
                    300 - 70 * u,
                    hipY + 0.72 * HH
                ]
            ],
            [
                [
                    300 + 15 * u,
                    hipY
                ],
                [
                    300 + 50 * u,
                    hipY + 0.45 * HH
                ],
                [
                    300 + 76 * u,
                    hipY + 0.22 * HH
                ]
            ]
        ];
        legs.forEach(([h, k, f], i)=>{
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, f, [
                f[0] + (i ? 14 : -14) * u,
                f[1] + (i ? -6 : 4) * u
            ], footW, footCol);
        });
    } else if (o.dress) {
        for (const side of [
            -1,
            1
        ]){
            const fx = 300 + side * 12 * u, fy = sole - 4 * u;
            p.stroke([
                [
                    fx,
                    sole - 0.4 * HH
                ],
                [
                    fx + side * u,
                    fy
                ]
            ], legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 12 * u,
                fy + u
            ], footW, footCol);
        }
    } else {
        const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
        for (const [side, ph] of [
            [
                -1,
                0
            ],
            [
                1,
                0.5
            ]
        ]){
            const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
            const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
            const k = [
                (hx + fx) / 2 + side * (1.5 * u + up * 0.16),
                (hipY + fy) / 2 - up * 0.08
            ];
            p.stroke(curve([
                hx,
                hipY
            ], k, [
                fx,
                fy
            ]), legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 13 * u,
                fy + 0.5 * u
            ], footW, footCol);
        }
    }
    const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
    const A = tilt + sway;
    p.rot = A ? [
        rad(A),
        300,
        hipY
    ] : null;
    const dress = !!o.dress && mode !== "sit" && mode !== "fall";
    const T = {
        a: Bd.tw / 2 * W / 1.06,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.6,
        egg: o.build === "stout" ? 0.17 : 0.12,
        asym: 0.04 * facing,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const sh = (side)=>[
            tcx + side * 0.85 * T.a,
            chin + 0.12 * HH
        ];
    const hang = (side, fwd)=>{
        const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
        const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
        return [
            S,
            [
                ex,
                S[1] + 0.48 * HH
            ],
            [
                hx,
                chin + 1.04 * HH - Math.abs(fwd) * 9 * u
            ]
        ];
    };
    const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
    const R0 = [
        300 + 47 * u,
        torsoBot + 0.12 * HH
    ], R1 = [
        300 + 64 * u,
        crown - 0.32 * HH
    ];
    const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
    const arms = [];
    if (mode === "sit") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.1 * T.a + 6 * u),
                sh(side)[1] + 0.4 * HH
            ],
            [
                tcx + side * (1.2 * T.a + 10 * u),
                torsoBot + 0.04 * HH
            ]
        ],
        front: false
    });
    else if (mode === "fall") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.15 * T.a + 12 * u),
                sh(side)[1] - 0.25 * HH
            ],
            [
                tcx + side * (1.3 * T.a + 24 * u),
                sh(side)[1] - 0.68 * HH
            ]
        ],
        front: false
    });
    else {
        arms.push({
            pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw),
            front: false
        });
        if (rifle) {
            const G = lerp2(R0, R1, 0.1);
            arms.push({
                pts: [
                    sh(1),
                    [
                        tcx + 1.12 * T.a + 5 * u,
                        sh(1)[1] + 0.45 * HH
                    ],
                    G
                ],
                front: false
            });
        } else if (wave !== undefined) {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.1 * T.a + 10 * u + 3 * u * wave,
                        S[1] - 0.22 * HH
                    ],
                    [
                        tcx + 1.18 * T.a + 16 * u + 12 * u * wave,
                        S[1] - 0.6 * HH
                    ]
                ],
                front: false
            });
        } else if (prop === "icecream") {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.05 * T.a + 4 * u,
                        S[1] + 0.45 * HH
                    ],
                    [
                        tcx + 0.5 * T.a,
                        S[1] + 0.4 * HH
                    ]
                ],
                front: true
            });
        } else if (Array.isArray(prop)) {
            const S = sh(1), k = clamp(prop[1], 0, 1);
            const E = lerp2([
                tcx + 1.1 * T.a + 10 * u,
                S[1] - 0.15 * HH
            ], [
                tcx + 1.2 * T.a + 10 * u,
                S[1] + 0.3 * HH
            ], k);
            const Hd = lerp2([
                tcx + 1.15 * T.a + 14 * u,
                S[1] - 0.55 * HH
            ], [
                tcx + 1.45 * T.a + 22 * u,
                S[1] + 0.35 * HH
            ], k);
            arms.push({
                pts: [
                    S,
                    E,
                    Hd
                ],
                front: true
            });
        } else arms.push({
            pts: hang(1, sw),
            front: false
        });
    }
    const drawArm = (a)=>{
        p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
        p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u);
    };
    if (rifle) {
        p.band([
            R0,
            R1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(R0, R1, 0.6),
            R1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    if (o.sword && mode !== "sit") {
        const s0 = [
            tcx - 0.75 * T.a,
            torsoBot - 0.2 * HH
        ];
        p.band([
            s0,
            [
                s0[0] - Math.sin(rad(25)) * 0.8 * HH,
                s0[1] + Math.cos(rad(25)) * 0.8 * HH
            ]
        ], "#c9ccd2", 3 * u, 1.2 * u, "round");
    }
    for (const a of arms)if (!a.front) drawArm(a);
    if (dress) {
        const D = {
            a: 0.5 * W * 0.98,
            b: 0.5 * (sole - 0.35 * HH - (chin - 0.2 * HH)),
            nTop: 2.0,
            nBot: 3.0,
            egg: 0.35,
            asym: 0.03 * facing,
            rot: 0,
            noise: 0.006,
            seed: seed + 9
        };
        const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
        p.gradFill(dp, o.dress, mul(o.dress, SH_CLOTH), light);
        p.inkRing(dp, ow, thick);
        const Sw = {
            a: 0.37 * W,
            b: 0.3 * HH,
            nTop: 2.2,
            nBot: 2.4,
            egg: 0.1,
            asym: 0,
            rot: 0,
            noise: 0.006,
            seed: seed + 8
        };
        const sp = blobPts(300, chin + 0.12 * HH, Sw);
        p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.inkRing(sp, ow * 0.9, thick);
    } else {
        p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.clip(tp, ()=>{
            if (o.belt) {
                for (const s of [
                    -1,
                    1
                ])p.band([
                    [
                        tcx - s * 0.75 * T.a,
                        chin - 0.05 * HH
                    ],
                    [
                        tcx + s * 0.8 * T.a,
                        torsoBot - 0.1 * HH
                    ]
                ], o.belt, 5.5 * u, 1.8 * u);
                const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
                p.poly([
                    [
                        xc - 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc + 3.5 * u
                    ],
                    [
                        xc - 3.5 * u,
                        yc + 3.5 * u
                    ]
                ], "#d9dde0", 1.5 * u);
            }
            if (o.sash) p.band([
                [
                    tcx - 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ],
                [
                    tcx + 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ]
            ], o.sash, 0.13 * HH, 1.8 * u);
            for(let i = 0; i < 4; i++){
                const y = chin + 0.12 * HH + i * 0.2 * HH;
                if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
                p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK);
                p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
            }
        });
        if (o.sash) {
            const s = facing || 1;
            p.poly([
                [
                    tcx + s * 0.55 * T.a,
                    torsoBot - 0.3 * HH
                ],
                [
                    tcx + s * 0.75 * T.a,
                    torsoBot + 0.05 * HH
                ],
                [
                    tcx + s * 0.45 * T.a,
                    torsoBot + 0.02 * HH
                ]
            ], o.sash, 1.6 * u);
        }
        p.inkRing(tp, ow, thick);
    }
    for (const a of arms)if (a.front) {
        drawArm(a);
        const [hx, hy] = a.pts[2];
        if (prop === "icecream") {
            p.poly([
                [
                    hx - 8 * u,
                    hy - 12 * u
                ],
                [
                    hx + 8 * u,
                    hy - 12 * u
                ],
                [
                    hx,
                    hy + 7 * u
                ]
            ], "#e0a35a", 1.8 * u);
            p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        } else if (Array.isArray(prop)) {
            const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
            const Rh = (pts)=>rotPts(pts, ang, hx, hy);
            p.band(Rh([
                [
                    hx,
                    hy + 12 * u
                ],
                [
                    hx,
                    hy - 44 * u
                ]
            ]), "#8a5a34", 5 * u, 1.5 * u, "round");
            p.poly(Rh([
                [
                    hx - 12 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 42 * u
                ],
                [
                    hx - 12 * u,
                    hy - 42 * u
                ]
            ]), "#7d848c", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        }
    }
    if (prop === "shako") {
        const [hx, hy] = arms[0].pts[2];
        p.poly([
            [
                hx - 14 * u,
                hy + 3 * u
            ],
            [
                hx + 14 * u,
                hy + 3 * u
            ],
            [
                hx + 16 * u,
                hy + 30 * u
            ],
            [
                hx - 16 * u,
                hy + 30 * u
            ]
        ], "#3a3d47", 2.2 * u);
        p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
        p.dot(hx, hy, 5.5 * u);
    }
    const Ah = A + headTilt, [cpx, cpy] = rotAbout([
        300,
        chin
    ], rad(A), [
        300,
        hipY
    ]);
    p.rot = Ah ? [
        rad(Ah),
        300,
        chin,
        cpx - 300,
        cpy - chin
    ] : null;
    hatBehind(p, o, H, 300, hc, light, thick, ow, false);
    const hp = blobPts(300, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
const ik = (hip, ank, l1, l2)=>{
    const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
    const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
    return [
        hip[0] + l1 * Math.cos(k),
        hip[1] + l1 * Math.sin(k)
    ];
};
const SWING_HIP = 733;
export const bodySide = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = {
        ...headBlob(seed, Bd.a, 1),
        asym: 0.12,
        rot: rad(3 + 3 * (rnd(seed, 7) - 0.5))
    };
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
    const thick = thickAngle(light), ow = 5 * u;
    const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
    const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
    const legs = [];
    let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
    if (mode === "march") {
        const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
        const st = (ph)=>{
            const c = ((phase + ph) % 1 + 1) % 1;
            if (c < 0.5) {
                const s = c / 0.5;
                return {
                    x: S / 2 - S * s,
                    h: 0,
                    stance: true,
                    s
                };
            }
            const s = (c - 0.5) / 0.5;
            return {
                x: -S / 2 + S * s - S / Math.PI * Math.sin(2 * Math.PI * s),
                h: liftH * Math.sin(Math.PI * s),
                stance: false,
                s
            };
        };
        const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
        const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
        hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
        for (const [L, near] of [
            [
                fL,
                false
            ],
            [
                nL,
                true
            ]
        ])legs.push({
            ank: [
                300 + L.x,
                ankY - L.h
            ],
            pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)),
            near
        });
        lean = 4 + 3 * Math.cos(2 * two * phase);
        nearFwd = nL.x / (S / 2);
    } else if (mode === "push") {
        hipY = ankY - 0.87 * legLen;
        legs.push({
            ank: [
                300 - 0.5 * legLen,
                ankY
            ],
            pitch: rad(-8),
            near: false
        }, {
            ank: [
                300 + 0.32 * legLen,
                ankY
            ],
            pitch: 0,
            near: true
        });
        lean = 14 * pose;
    } else if (mode === "swing") {
        hipY = SWING_HIP;
        const a = rad(60 * pose);
        for (const [dx, near] of [
            [
                -6,
                false
            ],
            [
                0,
                true
            ]
        ]){
            const knee = [
                300 + l1 * 0.98 + dx * u,
                hipY + 6 * u
            ];
            legs.push({
                ank: [
                    knee[0] + l2 * Math.sin(a),
                    knee[1] + l2 * Math.cos(a)
                ],
                pitch: -a * 0.5,
                near
            });
        }
    } else {
        legs.push({
            ank: [
                300 - 4 * u,
                ankY
            ],
            pitch: 0,
            near: false
        }, {
            ank: [
                300 + 4 * u,
                ankY
            ],
            pitch: 0,
            near: true
        });
    }
    const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip = [
        300,
        hipY
    ];
    p.rot = null;
    for (const L of legs){
        const knee = mode === "swing" ? [
            300 + l1 * 0.98 + (L.near ? 0 : -6 * u),
            hipY + 6 * u
        ] : ik(hip, L.ank, l1, l2);
        const hp0 = [
            300 + (L.near ? 0 : -5 * u),
            hipY
        ];
        p.stroke([
            hp0,
            knee,
            L.ank
        ], 5.8 * u, L.near ? nearCol : farCol);
        const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
        footStroke(p, [
            L.ank[0] - 3 * u * c,
            L.ank[1] - 3 * u * s
        ], [
            L.ank[0] + 13 * u * c,
            L.ank[1] + 13 * u * s + 0.5 * u
        ], 7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
    }
    p.rot = lean ? [
        rad(lean),
        300,
        hipY
    ] : null;
    const T = {
        a: (o.build === "stout" ? 0.36 : 0.31) * W,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.5,
        egg: 0.1,
        asym: 0.06,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
    const S = [
        tcx + 0.05 * T.a,
        chin + 0.14 * HH
    ], aLen = 0.95 * HH;
    const swingArm = (ang)=>{
        const e = [
            S[0] + Math.sin(ang) * aLen * 0.5,
            S[1] + Math.cos(ang) * aLen * 0.5
        ], a2 = ang + rad(16) * Math.sign(ang || 1);
        return [
            S,
            e,
            [
                e[0] + Math.sin(a2) * aLen * 0.5,
                e[1] + Math.cos(a2) * aLen * 0.5
            ]
        ];
    };
    const rifle = !!o.rifle && (mode === "march" || mode === "stand");
    const B0 = [
        tcx + 0.72 * T.a,
        chin + 0.58 * HH
    ], B1 = [
        tcx - 0.95 * T.a - 22 * u,
        crown - 0.4 * HH
    ];
    let near, far;
    if (mode === "swing") {
        near = [
            S,
            [
                S[0] + 12 * u,
                S[1] - 0.16 * HH
            ],
            [
                300 + 6 * u,
                chin - 0.3 * HH
            ]
        ];
        far = [
            S,
            [
                S[0] + 8 * u,
                S[1] - 0.18 * HH
            ],
            [
                300 + 2 * u,
                chin - 0.36 * HH
            ]
        ];
    } else if (mode === "push") {
        const reach = 0.55 * HH + 0.45 * HH * pose;
        let hN = [
            S[0] + reach,
            S[1] + 0.06 * HH
        ];
        if (opts.hand) {
            const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
            const tg = [
                300 + dx * Math.cos(th) - dy * Math.sin(th),
                hipY + dx * Math.sin(th) + dy * Math.cos(th)
            ];
            hN = [
                hN[0] + (tg[0] - hN[0]) * pose,
                hN[1] + (tg[1] - hN[1]) * pose
            ];
        }
        near = [
            S,
            [
                (S[0] + hN[0]) / 2,
                (S[1] + hN[1]) / 2 + 0.06 * HH
            ],
            hN
        ];
        far = [
            S,
            [
                (S[0] + hN[0]) / 2 - 4 * u,
                (S[1] + hN[1]) / 2 - 0.02 * HH
            ],
            [
                hN[0] - 6 * u,
                hN[1] - 0.08 * HH
            ]
        ];
    } else if (rifle) {
        near = [
            S,
            [
                S[0] - 4 * u,
                S[1] + 0.42 * HH
            ],
            B0
        ];
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0);
    } else {
        near = swingArm(rad(-30) * nearFwd);
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : null;
    }
    if (far) {
        p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm);
        p.dot(far[2][0], far[2][1], 5.5 * u);
    }
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, ()=>{
        if (o.belt) p.band([
            [
                tcx - 0.65 * T.a,
                chin - 0.05 * HH
            ],
            [
                tcx + 0.75 * T.a,
                torsoBot - 0.1 * HH
            ]
        ], o.belt, 5.5 * u, 1.8 * u);
        if (o.sash) p.band([
            [
                tcx - 1.3 * T.a,
                torsoBot - 0.32 * HH
            ],
            [
                tcx + 1.3 * T.a,
                torsoBot - 0.32 * HH
            ]
        ], o.sash, 0.13 * HH, 1.8 * u);
        if (!o.dress) for(let i = 0; i < 3; i++){
            const y = chin + 0.16 * HH + i * 0.24 * HH;
            p.dot(tcx + 0.8 * T.a, y, 3 * u, INK);
            p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
        }
    });
    p.inkRing(tp, ow, thick);
    if (rifle) {
        p.band([
            B0,
            B1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(B0, B1, 0.6),
            B1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol);
    p.dot(near[2][0], near[2][1], 5.5 * u);
    const hx = 300 + 4 * u;
    hatBehind(p, o, H, hx, hc, light, thick, ow, true);
    const hp = blobPts(hx, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
export const swingKid = (p, o, kick, expr, light = DEF_LIGHT, blink = 0)=>{
    const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
    const seat = rope + 18, x0 = 150, x1 = 550;
    p.line([
        [
            350,
            20
        ],
        [
            x0 + 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
    p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
    const g = p.g;
    g.save();
    g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
    g.scale(k, k);
    bodySide(new Pen(g), o, {
        expr,
        mode: "swing",
        pose: kick,
        light,
        seed: 5,
        blink
    });
    g.restore();
    p.line([
        [
            350,
            20
        ],
        [
            x1 - 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
};
export const fxNote = (p, kind, col = "#1f2a44")=>{
    p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
    p.stroke([
        [
            110,
            190
        ],
        [
            110,
            40
        ]
    ], 14);
    if (kind === 0) p.poly([
        [
            110,
            40
        ],
        [
            170,
            70
        ],
        [
            170,
            110
        ],
        [
            110,
            82
        ]
    ], col, 8);
    else {
        p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
        p.stroke([
            [
                186,
                160
            ],
            [
                186,
                20
            ]
        ], 14);
        p.poly([
            [
                110,
                40
            ],
            [
                186,
                20
            ],
            [
                186,
                50
            ],
            [
                110,
                70
            ]
        ], col, 8);
    }
};
export const fxBurst = (p, t, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230)=>{
    const c = 250, e = 1 - (1 - t) ** 3;
    for(let i = 0; i < rays; i++){
        const a = rad(i * 360 / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
        p.poly([
            [
                c + r0 * 0.5 * Math.cos(a + 0.18),
                c + r0 * 0.5 * Math.sin(a + 0.18)
            ],
            [
                c + ra * Math.cos(a),
                c + ra * Math.sin(a)
            ],
            [
                c + r0 * 0.5 * Math.cos(a - 0.18),
                c + r0 * 0.5 * Math.sin(a - 0.18)
            ]
        ], col, Math.max(3, 8 * (1 - t)));
    }
    if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};
export const fxSplash = (p, t)=>{
    const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
    const blue = "#bfe8ff", deep = "#6cc0f0";
    if (rise > 0.02) {
        const pts = [];
        for(let i = 0; i < 19; i++){
            const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
            pts.push([
                c - 330 + 660 * i / 18,
                size - 120 - h
            ]);
        }
        p.poly([
            ...pts,
            [
                c + 330,
                size - 90
            ],
            [
                c - 330,
                size - 90
            ]
        ], blue, 10);
        p.ell(c, size - 100, 360, 46, deep, 10);
    }
    for(let i = 0; i < 8; i++){
        const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
        if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
    }
};
export const fxPuff = (p, t)=>{
    for(let i = 0; i < 5; i++){
        const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
        p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
    }
};
export const fxStars = (p, t)=>{
    for(let i = 0; i < 4; i++){
        const a = t * Math.PI * 2 + i * Math.PI / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts = [];
        for(let k = 0; k < 10; k++){
            const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90);
            pts.push([
                x + r * Math.cos(b),
                y + r * Math.sin(b)
            ]);
        }
        p.poly(pts, "#ffd84a", 6);
    }
};
export const fxCreak = (p, t)=>{
    const j = 6 * Math.sin(t * 40);
    for (const a of [
        -30,
        0,
        30
    ]){
        const b = rad(a - 90);
        p.stroke([
            [
                150 + 70 * Math.cos(b) + j,
                230 + 70 * Math.sin(b)
            ],
            [
                150 + 100 * Math.cos(b) + 10 + j,
                230 + 100 * Math.sin(b)
            ],
            [
                150 + 130 * Math.cos(b) + j,
                230 + 130 * Math.sin(b)
            ]
        ], 10);
    }
};
export const fxRing = (p, t)=>{
    const g = p.g;
    for(let k = 0; k < 3; k++){
        const u = t - k * 0.22;
        if (u <= 0 || u >= 1) continue;
        g.beginPath();
        g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
        g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa";
        g.lineWidth = 9 * (1 - u) + 3;
        g.stroke();
    }
};
export const fxSign = (p)=>{
    const g = p.g, RED = "#d42f2f";
    p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
    p.poly(rrect(14, 14, 686, 506, 40), null, 14);
    p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
    g.beginPath();
    g.moveTo(112, 470);
    g.quadraticCurveTo(350, 300, 588, 470);
    g.strokeStyle = INK;
    g.lineWidth = 16;
    g.lineCap = "round";
    g.stroke();
    for (const x of [
        88,
        612
    ])p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
    for (const x of [
        150,
        278,
        406,
        534
    ]){
        p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);
        p.stroke([
            [
                x - 8,
                210
            ],
            [
                x + 34,
                262
            ],
            [
                x + 46,
                338
            ]
        ], 15, INK);
        p.stroke([
            [
                x + 6,
                210
            ],
            [
                x - 12,
                274
            ],
            [
                x - 36,
                336
            ]
        ], 15, INK);
        p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);
        p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
    }
    for (const [a, b] of [
        [
            [
                96,
                70
            ],
            [
                604,
                452
            ]
        ],
        [
            [
                604,
                70
            ],
            [
                96,
                452
            ]
        ]
    ]){
        p.stroke([
            a,
            b
        ], 58, "#ffffff");
        p.stroke([
            a,
            b
        ], 42, RED);
    }
};
export const fxCloud = (p, seed)=>{
    const blobs = [
        [
            150,
            190,
            80
        ],
        [
            250,
            150,
            105
        ],
        [
            360,
            160,
            95
        ],
        [
            450,
            195,
            70
        ],
        [
            300,
            210,
            90
        ]
    ];
    for (const [x, y, r] of blobs)p.ell(x + seed * 37 % 20 - 10, y, r, r * 0.8, "#ffffff", 0);
    p.ell(300, 235, 230, 40, "#ffffff", 0);
};
export const fxShadow = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 256);
    g.save();
    g.filter = "blur(9px)";
    const lg = g.createLinearGradient(0, 205, 0, 22);
    lg.addColorStop(0, mix(col, WHITE, 0.08));
    lg.addColorStop(0.55, mix(col, WHITE, 0.3));
    lg.addColorStop(1, mix(col, WHITE, 0.85));
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(40, 205);
    g.bezierCurveTo(36, 120, 46, 50, 64, 30);
    g.bezierCurveTo(82, 50, 92, 120, 88, 205);
    g.closePath();
    g.fill();
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
};
export const fxContact = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.32,
            0.02
        ],
        [
            0.5,
            0.22
        ],
        [
            0.66,
            0.58
        ],
        [
            0.82,
            0.88
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
export const fxPlank = (p)=>{
    p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
    p.line([
        [
            40,
            46
        ],
        [
            150,
            44
        ],
        [
            270,
            50
        ]
    ], "#7d5234", 4);
    p.line([
        [
            60,
            62
        ],
        [
            200,
            64
        ],
        [
            284,
            60
        ]
    ], "#7d5234", 4);
    p.dot(36, 54, 5, INK);
    p.dot(284, 54, 5, INK);
};
export const fxDrum = (p)=>{
    p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
    p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
    p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
    p.line([
        [
            52,
            88
        ],
        [
            82,
            172
        ],
        [
            112,
            88
        ],
        [
            142,
            172
        ],
        [
            172,
            88
        ],
        [
            202,
            172
        ]
    ], INK, 6);
    p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};
export const fxBlob = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.5,
            0.04
        ],
        [
            0.64,
            0.18
        ],
        [
            0.76,
            0.42
        ],
        [
            0.87,
            0.72
        ],
        [
            0.95,
            0.92
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
// Yawn: eyes squeezed shut, mouth wide open. Used on every contagious-yawn beat.
FACE.yawn = { eye: ["dash", "dash"], brow: [-2, -2], mouth: "O" };
// Worried: wide eyes, inner brows raised, small open mouth. Procrastinate hook / fear beats.
FACE.worried = { eye: ["shock", "shock"], brow: [-4, 1], mouth: "o" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  // --- Heart-race cast (our own designs) ---
  hero: { tunic: "#2f4a6b", skin: SKIN, hair: "#2b211c" },
  // --- Discount-buys (#7) cast (our own designs) ---
  shopper: { tunic: "#2f7f6b", skin: SKIN, hair: "#2b211c" }, // teal hoodie, the everyday shopper (hero)
  // --- Sky-blue (#8) cast (our own designs) ---
  watcher: { tunic: "#3f7fb8", skin: SKIN, hair: "#2b211c", cap: "#e8a13a" }, // blue tee + yellow cap, the curious sky-watcher (hero)
  // --- Dream (#10) cast (our own designs) ---
  sleeper: { tunic: "#8a7ab8", skin: SKIN, hair: "#2b211c", cap: "#c8b8e8" }, // purple pajamas + lavender nightcap, the dreamer (hero)
  clerk: { tunic: "#c25a3a", skin: "#f5c9a0", cap: "#2f4a6b", apron: "#d8c9a6" }, // store clerk
  // --- Rich-feel-poor (#6) cast (our own designs) ---
  rich: { tunic: "#23283a", skin: SKIN, hair: "#1e1714" }, // black suit, the rich hero
  gold: { tunic: "#8a6a1a", skin: "#f5c9a0", hair: "#2b211c" }, // gold suit, the richest neighbour
  ancestor: { tunic: "#8a6a4a", skin: "#c99067", hair: "#1e1714", beard: "#3a2a1a" },
  // --- Yawn cast (our own designs) ---
  friend: { tunic: "#c25a7a", skin: "#f5c9a0", hair: "#5a3b2a", dress: "#c25a7a" },
  stranger: { tunic: "#4a5a6b", skin: "#ecd0b6", cap: "#7a6a4a", apron: "#d8c9a6" },
  scientist: { tunic: "#e8e8e8", skin: "#f5c9a0", hair: "#8a8078", beard: "#8a8078" },
  // --- Paris 1925 cast (kept from the template; unused here) ---
  lustig: { tunic: "#2b2b33", skin: SKIN, hair: "#1e1714", moustache: "#1e1714", tophat: true },
  dealer: { tunic: "#5a5148", skin: "#f5c9a0", hair: "#8a8078", moustache: "#6a5a4a", stout: true },
  dealer2: { tunic: "#3f5a4a", skin: "#f5c9a0", hair: "#2b211c", moustache: "#2b211c" },
  dealer3: { tunic: "#6b3a3a", skin: "#ecd0b6", hair: "#5a3b2a" },
  worker: { tunic: "#4a5a6b", skin: "#f5c9a0", cap: "#7a6a4a", apron: "#d8c9a6" },
  worker2: { tunic: "#6b4a3a", skin: "#ecd0b6", cap: "#3f4a3a", apron: "#c9b896" },
  police: { tunic: "#2a3242", skin: "#f5c9a0", cap: "#1e2430", moustache: "#3a2a1a" },
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 128, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.25, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.tophat) hatOn(p, { hat: "tophat", jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 128, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };
/** sealed letter (envelope with red wax seal) */
export const fxLetter = (p) => {
  p.poly([[180, 380], [420, 380], [420, 600], [180, 600]], "#f2e8cf", 10);
  p.stroke([[180, 380], [300, 490], [420, 380]], 8, "#c9b896");
  p.stroke([[180, 600], [300, 490], [420, 600]], 6, "#c9b896");
  p.ell(300, 490, 26, 26, "#a32e2e", 6);
  p.ell(300, 490, 14, 14, "#c94a4a", 0);
};
/** stack of cash with a band */
export const fxMoney = (p) => {
  for (let i = 0; i < 3; i++) p.poly([[190, 420 + i * 26], [410, 420 + i * 26], [410, 446 + i * 26], [190, 446 + i * 26]], i % 2 ? "#7fb069" : "#8fc47e", 8);
  p.band([[300, 400], [300, 510]], "#c9a24a", 26, 4);
  p.ell(300, 465, 30, 30, "#e8d27a", 6);
};
/** signed contract with wax seal */
export const fxContract = (p) => {
  p.poly([[170, 330], [430, 330], [430, 660], [170, 660]], "#f7f1de", 10);
  for (let i = 0; i < 5; i++) p.stroke([[200, 380 + i * 46], [400, 380 + i * 46]], 6, "#8a8078");
  p.stroke([[200, 610], [330, 610]], 7, "#2b2b33");
  p.ell(385, 600, 24, 24, "#a32e2e", 6);
};
/** "FOR SALE" placard — text drawn with the raw canvas context so it reads correctly */
export const fxSaleSign = (p) => {
  p.poly([[140, 380], [460, 380], [460, 620], [140, 620]], "#f2e8cf", 12);
  p.poly([[140, 380], [460, 380], [460, 620], [140, 620]], null, 8);
  const g = p.g; g.save(); g.font = "900 64px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 10; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("FOR SALE", 300, 470); g.fillStyle = "#a32e2e"; g.fillText("FOR SALE", 300, 470);
  g.font = "900 40px Arial Black, Arial"; g.strokeText("1 TOWER", 300, 550); g.fillStyle = "#2b2b33"; g.fillText("1 TOWER", 300, 550);
  g.restore();
  p.stroke([[300, 620], [300, 700]], 12, "#5a3b2a");
};

export const headCenter = (seed = 3) => { const H = headBlob(seed, 128, 0), HH = 2 * H.b; return 975 - 1.25 * HH - 1.08 * HH - H.b; };

// ---------------- Heart-race FX cards (our own designs) ----------------
/** pulsing red heart (card scale is animated by the shot, this just draws it) */
export const fxHeart = (p) => {
  const g = p.g; g.save();
  g.translate(300, 500); g.scale(1, 0.92);
  const path = () => { g.beginPath(); g.moveTo(0, 90); g.bezierCurveTo(-150, -20, -110, -160, 0, -70); g.bezierCurveTo(110, -160, 150, -20, 0, 90); g.closePath(); };
  path(); g.fillStyle = "#c0302c"; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(-55, -70, 34, 22, -0.5, 0, Math.PI * 2); g.fillStyle = "#ffffff44"; g.fill();
  g.restore();
};
/** row of seated audience heads/shoulders (seed 0/1 = two variants) */
export const fxAudience = (p, seed = 0) => {
  const cols = ["#3a3f4a", "#4a3a2a", "#2a3a4a", "#5a2a2a", "#3a4a3a"];
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 120, y = 700 + ((i + seed) % 2) * 30, skin = ["#f5c9a0", "#c99067", "#ecd0b6"][ (i + seed) % 3];
    p.ell(x, y + 120, 62, 78, cols[(i + seed) % 5], 8);
    p.ell(x, y, 42, 50, skin, 8);
    p.ell(x, y - 28, 46, 26, ["#2b211c", "#5a3b2a", "#8a8078"][(i + seed) % 3], 0);
  }
};
/** labelled brain diagram board: brain sketch + AMYGDALA arrow + ALARM label. Text drawn raw so it reads correctly. */
export const fxBrainDiagram = (p) => {
  p.poly([[120, 300], [480, 300], [480, 700], [120, 700]], "#f7f1de", 12);
  p.poly([[120, 300], [480, 300], [480, 700], [120, 700]], null, 8);
  // brain blob
  const g = p.g; g.save();
  g.beginPath(); g.ellipse(300, 460, 110, 80, 0, 0, Math.PI * 2); g.fillStyle = "#e88aa0"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = "#a34a62"; g.lineWidth = 7;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(250 + i * 50, 440 + (i % 2) * 30, 30, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); }
  // alarm dot + arrow
  g.beginPath(); g.arc(330, 500, 16, 0, Math.PI * 2); g.fillStyle = "#c0302c"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = "#c0302c"; g.lineWidth = 8; g.beginPath(); g.moveTo(330, 516); g.lineTo(330, 580); g.lineTo(318, 566); g.moveTo(330, 580); g.lineTo(342, 566); g.stroke();
  g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("AMYGDALA", 300, 350); g.fillStyle = "#2b2b33"; g.fillText("AMYGDALA", 300, 350);
  g.font = "900 34px Arial Black, Arial";
  g.strokeText("THE ALARM", 300, 640); g.fillStyle = "#a32e2e"; g.fillText("THE ALARM", 300, 640);
  g.restore();
};
/** glowing signal dot (a bright yellow-white orb with halo) */
export const fxSignal = (p) => {
  p.ell(300, 500, 60, 60, "#ffe98a", 0);
  p.ell(300, 500, 34, 34, "#fffbe0", 0);
  p.ell(300, 500, 80, 80, "#ffe98a55", 0);
};
/** red blood cell disc (biconcave look via darker centre) */
export const fxBloodCell = (p) => {
  p.ell(300, 500, 90, 60, "#c0302c", 10);
  p.ell(300, 500, 42, 26, "#8f1d1d", 0);
};
/** red adrenaline droplet */
export const fxDrop = (p) => {
  const g = p.g; g.save(); g.translate(300, 500);
  g.beginPath(); g.moveTo(0, -70); g.quadraticCurveTo(55, 10, 45, 45); g.quadraticCurveTo(30, 80, 0, 80); g.quadraticCurveTo(-30, 80, -45, 45); g.quadraticCurveTo(-55, 10, 0, -70);
  g.fillStyle = "#d2372f"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore();
};
/** side-profile lion: tawny body, big mane, head, tail. Faces LEFT. */
export const fxLion = (p) => {
  const g = p.g; g.save();
  // tail: curves down from the rear with a dark tuft
  p.stroke([[185, 640], [120, 690], [95, 780]], 16, "#d9a441");
  p.ell(92, 800, 26, 32, "#8a5a34", 6);
  // back leg (bent) + front leg (bent)
  p.stroke([[240, 700], [228, 820], [222, 930]], 34, "#d9a441");
  p.stroke([[420, 700], [432, 820], [438, 930]], 34, "#d9a441");
  // body
  p.ell(330, 650, 150, 92, "#d9a441", 10);
  // mane (big circle behind the head)
  p.ell(450, 520, 130, 135, "#8a4a22", 10);
  p.ell(450, 520, 108, 112, "#a86a32", 0);
  // head
  p.ell(440, 520, 82, 76, "#d9a441", 10);
  // muzzle + nose
  p.ell(372, 545, 42, 30, "#e8c27a", 6);
  p.ell(350, 528, 14, 10, "#2b211c", 0);
  // eye
  p.ell(420, 495, 10, 12, "#241726", 0);
  // ear
  p.ell(500, 440, 26, 22, "#d9a441", 8);
  // mouth line
  g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.moveTo(352, 560); g.quadraticCurveTo(380, 575, 410, 560); g.stroke();
  g.restore();
};
/** soft breath waves (three pale blue arcs) */
export const fxBreath = (p) => {
  const g = p.g; g.save(); g.globalAlpha = 0.75; g.strokeStyle = "#bcd8ff"; g.lineWidth = 10; g.lineCap = "round";
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(200, 420 + i * 70); g.quadraticCurveTo(300, 380 + i * 70, 400, 420 + i * 70); g.stroke(); }
  g.restore();
};

// ---------------- Yawn FX cards (our own designs) ----------------
/** Lab chart board: "ABOUT HALF OF ADULTS YAWN" + a 50% bar. Text drawn raw so it reads correctly. */
export const fxChart = (p) => {
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  const g = p.g; g.save();
  g.font = "900 52px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("ABOUT HALF", 300, 270); g.fillStyle = "#2b2b33"; g.fillText("ABOUT HALF", 300, 270);
  g.strokeText("OF ADULTS", 300, 335); g.fillText("OF ADULTS", 300, 335);
  g.strokeText("YAWN", 300, 400); g.fillStyle = "#a32e2e"; g.fillText("YAWN", 300, 400);
  // 50% bar: half filled red, half outline
  g.fillStyle = "#c0302c"; g.fillRect(120, 470, 180, 60);
  g.strokeStyle = "#241726"; g.lineWidth = 7; g.strokeRect(120, 470, 360, 60);
  g.font = "900 72px Arial Black, Arial";
  g.strokeText("50%", 300, 610); g.fillStyle = "#2b2b33"; g.fillText("50%", 300, 610);
  g.font = "900 42px Arial Black, Arial";
  g.strokeText("CATCH IT", 300, 700); g.fillStyle = "#a32e2e"; g.fillText("CATCH IT", 300, 700);
  g.restore();
};
/** Lab screen showing a yawning face (the video the hero watches). */
export const fxYawnScreen = (p) => {
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#1e2430", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  const g = p.g; g.save();
  // big round face, eyes squeezed shut, mouth wide open
  g.beginPath(); g.ellipse(300, 500, 150, 165, 0, 0, Math.PI * 2); g.fillStyle = "#f5c9a0"; g.fill(); g.lineWidth = 10; g.strokeStyle = "#241726"; g.stroke();
  g.strokeStyle = "#241726"; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(215, 450); g.quadraticCurveTo(240, 435, 265, 450); g.stroke();
  g.beginPath(); g.moveTo(335, 450); g.quadraticCurveTo(360, 435, 385, 450); g.stroke();
  g.beginPath(); g.ellipse(300, 560, 48, 62, 0, 0, Math.PI * 2); g.fillStyle = "#5a1e28"; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(300, 582, 23, 20, 0, 0, Math.PI * 2); g.fillStyle = "#c96a7a"; g.fill();
  // play triangle in the corner
  g.beginPath(); g.moveTo(470, 210); g.lineTo(470, 280); g.lineTo(525, 245); g.closePath(); g.fillStyle = "#ffffff"; g.fill();
  g.restore();
};
/** expanding sound-wave arcs (t 0..1 = growth). */
export const fxSound = (p, t = 0.5) => {
  const g = p.g; g.save(); g.strokeStyle = "#2b6cb0"; g.lineWidth = 10; g.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const r = 40 + i * 55 + t * 30;
    g.globalAlpha = Math.max(0, 0.9 - i * 0.25);
    g.beginPath(); g.arc(300, 500, r, -Math.PI * 0.45, Math.PI * 0.45); g.stroke();
  }
  g.restore();
};
/** open book with the title YAWNING on the left page. */
export const fxBook = (p) => {
  const g = p.g; g.save();
  // pages
  p.poly([[90, 400], [300, 340], [510, 400], [510, 640], [300, 580], [90, 640]], "#f7f1de", 10);
  p.stroke([[300, 340], [300, 580]], 6, "#c9b896");
  g.font = "900 54px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("YAWN-", 195, 460); g.fillStyle = "#2b2b33"; g.fillText("YAWN-", 195, 460);
  g.strokeText("ING", 195, 520); g.fillText("ING", 195, 520);
  // fake text lines on the right page
  g.strokeStyle = "#8a8078"; g.lineWidth = 6;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(340, 440 + i * 34); g.lineTo(470, 440 + i * 34); g.stroke(); }
  g.restore();
};
/** big green checkmark card. */
export const fxCheck = (p) => {
  p.ell(300, 500, 110, 110, "#3f8a4a", 10);
  const g = p.g; g.save(); g.strokeStyle = "#ffffff"; g.lineWidth = 22; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(235, 500); g.lineTo(285, 555); g.lineTo(375, 445); g.stroke(); g.restore();
};
/** brain-scan printout: brain outline + glowing red spot, label "INFERIOR FRONTAL GYRUS". glow 0..1. */
export const fxScan = (p, glow = 0.3) => {
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  const g = p.g; g.save();
  g.beginPath(); g.ellipse(300, 480, 155, 115, 0, 0, Math.PI * 2); g.fillStyle = "#3a3f4a"; g.fill(); g.lineWidth = 9; g.strokeStyle = "#241726"; g.stroke();
  g.strokeStyle = "#6a7078"; g.lineWidth = 7;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(235 + i * 65, 455 + (i % 2) * 40, 36, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); }
  // glowing spot (front-left of the brain = inferior frontal gyrus)
  g.globalAlpha = 0.55 + 0.45 * glow;
  g.beginPath(); g.arc(215, 545, 46 + 12 * glow, 0, Math.PI * 2); g.fillStyle = "#ff5040"; g.fill();
  g.beginPath(); g.arc(215, 545, 22, 0, Math.PI * 2); g.fillStyle = "#ffe98a"; g.fill();
  g.globalAlpha = 1;
  g.font = "900 38px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("INFERIOR FRONTAL", 300, 250); g.fillStyle = "#2b2b33"; g.fillText("INFERIOR FRONTAL", 300, 250);
  g.strokeText("GYRUS", 300, 300); g.fillText("GYRUS", 300, 300);
  g.font = "900 40px Arial Black, Arial";
  g.strokeText("LIGHTS UP", 300, 720); g.fillStyle = "#a32e2e"; g.fillText("LIGHTS UP", 300, 720);
  g.restore();
};
/** mirror-neuron diagram: two mirrored stick figures with arrows between them. */
export const fxMirrorDiagram = (p) => {
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  const g = p.g; g.save();
  const fig = (cx, flip) => {
    g.beginPath(); g.arc(cx, 450, 44, 0, Math.PI * 2); g.fillStyle = "#f5c9a0"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#241726"; g.stroke();
    g.strokeStyle = "#241726"; g.lineWidth = 9; g.lineCap = "round";
    g.beginPath(); g.moveTo(cx, 494); g.lineTo(cx, 600); g.stroke();
    g.beginPath(); g.moveTo(cx, 525); g.lineTo(cx + flip * 52, 485); g.stroke();
    g.beginPath(); g.moveTo(cx, 600); g.lineTo(cx - 28, 680); g.moveTo(cx, 600); g.lineTo(cx + 28, 680); g.stroke();
  };
  fig(185, 1); fig(415, -1);
  // double arrow between them
  g.strokeStyle = "#c0302c"; g.lineWidth = 9;
  g.beginPath(); g.moveTo(250, 510); g.lineTo(350, 510); g.lineTo(335, 496); g.moveTo(350, 510); g.lineTo(335, 524); g.stroke();
  g.beginPath(); g.moveTo(350, 560); g.lineTo(250, 560); g.lineTo(265, 546); g.moveTo(250, 560); g.lineTo(265, 574); g.stroke();
  g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("MIRROR", 300, 260); g.fillStyle = "#2b2b33"; g.fillText("MIRROR", 300, 260);
  g.strokeText("NEURONS", 300, 315); g.fillText("NEURONS", 300, 315);
  g.font = "900 34px Arial Black, Arial";
  g.strokeText("SEE IT = DO IT", 300, 740); g.fillStyle = "#a32e2e"; g.fillText("SEE IT = DO IT", 300, 740);
  g.restore();
};
/** big red question mark card. */
export const fxQuestion = (p) => {
  const g = p.g; g.save();
  g.font = "900 300px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 18; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("?", 300, 500); g.fillStyle = "#c0302c"; g.fillText("?", 300, 500);
  g.restore();
};
/** mixed-evidence chart: two bars, one lit, one dim, with a "?" */
export const fxMixed = (p) => {
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], "#f7f1de", 12);
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], null, 8);
  const g = p.g; g.save();
  g.fillStyle = "#3f8a4a"; g.fillRect(150, 420, 100, 220);
  g.fillStyle = "#b8b0a0"; g.fillRect(320, 520, 100, 120);
  g.strokeStyle = "#241726"; g.lineWidth = 7; g.strokeRect(150, 420, 100, 220); g.strokeRect(320, 520, 100, 120);
  g.font = "900 48px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("MIXED", 300, 300); g.fillStyle = "#2b2b33"; g.fillText("MIXED", 300, 300);
  g.font = "900 40px Arial Black, Arial";
  g.strokeText("EVIDENCE", 300, 710); g.fillStyle = "#a32e2e"; g.fillText("EVIDENCE", 300, 710);
  g.restore();
};
/** two syncing arrows (payoff): glow 0..1 fades them in. */
export const fxSync = (p, glow = 1) => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, Math.min(1, glow));
  g.strokeStyle = "#ffe98a"; g.lineWidth = 12; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(200, 460); g.quadraticCurveTo(300, 400, 400, 460); g.stroke();
  g.beginPath(); g.moveTo(400, 460); g.lineTo(370, 450); g.moveTo(400, 460); g.lineTo(380, 485); g.stroke();
  g.beginPath(); g.moveTo(400, 540); g.quadraticCurveTo(300, 600, 200, 540); g.stroke();
  g.beginPath(); g.moveTo(200, 540); g.lineTo(230, 530); g.moveTo(200, 540); g.lineTo(220, 565); g.stroke();
  g.restore();
};

/** --- Procrastinate FX (laptop screen rect: design x 55..545, y 375..686; anchor (2.8, 0.55, -2.65), s=0.5) --- */
/** laptop screen: empty report document, "0 words", red deadline note. */
export const fxLaptopReport = (p) => {
  p.poly([[55, 375], [545, 375], [545, 686], [55, 686]], "#1e2430", 10);
  p.poly([[55, 375], [545, 375], [545, 686], [55, 686]], null, 6);
  const g = p.g; g.save();
  g.font = "900 52px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("REPORT", 300, 445); g.fillStyle = "#ffffff"; g.fillText("REPORT", 300, 445);
  g.font = "900 64px Arial Black, Arial";
  g.strokeText("0 words", 300, 530); g.fillStyle = "#ff5040"; g.fillText("0 words", 300, 530);
  // blinking cursor + deadline note
  g.fillStyle = "#ffffff"; g.fillRect(255, 585, 8, 44);
  g.font = "900 30px Arial Black, Arial";
  g.strokeText("DUE TOMORROW", 300, 650); g.fillStyle = "#ff5040"; g.fillText("DUE TOMORROW", 300, 650);
  g.restore();
};
/** laptop screen: the tiny first step. */
export const fxLaptopPrompt = (p) => {
  p.poly([[55, 375], [545, 375], [545, 686], [55, 686]], "#1e2430", 10);
  p.poly([[55, 375], [545, 375], [545, 686], [55, 686]], null, 6);
  const g = p.g; g.save();
  g.font = "900 52px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("WRITE ONE", 300, 445); g.fillStyle = "#ffffff"; g.fillText("WRITE ONE", 300, 445);
  g.strokeText("SENTENCE", 300, 510); g.fillStyle = "#ffe98a"; g.fillText("SENTENCE", 300, 510);
  g.fillStyle = "#ffffff"; g.fillRect(180, 575, 240, 8);
  g.font = "900 30px Arial Black, Arial";
  g.strokeText("THAT IS IT.", 300, 640); g.fillStyle = "#3f8a4a"; g.fillText("THAT IS IT.", 300, 640);
  g.restore();
};
/** laptop screen: the one sentence, typed. */
export const fxLaptopTyped = (p) => {
  p.poly([[55, 375], [545, 375], [545, 686], [55, 686]], "#1e2430", 10);
  p.poly([[55, 375], [545, 375], [545, 686], [55, 686]], null, 6);
  const g = p.g; g.save();
  g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("The report is...", 300, 450); g.fillStyle = "#ffffff"; g.fillText("The report is...", 300, 450);
  // fake typed lines below
  g.strokeStyle = "#8a8078"; g.lineWidth = 6;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(120, 530 + i * 34); g.lineTo(480, 530 + i * 34); g.stroke(); }
  g.fillStyle = "#ffffff"; g.fillRect(470, 510, 8, 44);
  g.restore();
};
/** alarm bell with AMYGDALA label, ringing arcs (k 0..1 = ring strength). Bell drawn at design (300, 500). */
export const fxAlarm = (p, k = 0.7) => {
  const g = p.g; g.save();
  // ringing arcs
  g.strokeStyle = "#ffe98a"; g.lineWidth = 10; g.lineCap = "round";
  g.globalAlpha = 0.3 + 0.6 * k;
  g.beginPath(); g.arc(300, 500, 150 + 20 * k, -Math.PI * 0.4, Math.PI * 0.4); g.stroke();
  g.beginPath(); g.arc(300, 500, 190 + 20 * k, -Math.PI * 0.35, Math.PI * 0.35); g.stroke();
  g.globalAlpha = 1;
  // bell dome + skirt + clapper
  g.beginPath(); g.moveTo(215, 560); g.quadraticCurveTo(215, 430, 300, 420); g.quadraticCurveTo(385, 430, 385, 560); g.closePath();
  g.fillStyle = "#d9a845"; g.fill(); g.lineWidth = 10; g.strokeStyle = "#241726"; g.stroke();
  g.beginPath(); g.moveTo(200, 560); g.lineTo(400, 560); g.lineTo(415, 590); g.lineTo(185, 590); g.closePath();
  g.fillStyle = "#b88a2e"; g.fill(); g.stroke();
  g.beginPath(); g.arc(300, 610, 16, 0, Math.PI * 2); g.fillStyle = "#241726"; g.fill();
  // handle loop
  g.beginPath(); g.arc(300, 415, 22, Math.PI, 0); g.strokeStyle = "#241726"; g.lineWidth = 10; g.stroke();
  // label
  g.font = "900 52px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("AMYGDALA", 300, 690); g.fillStyle = "#ff5040"; g.fillText("AMYGDALA", 300, 690);
  g.restore();
};
/** present-bias chart: NOW bar tall red, LATER bar short grey. Fills the card like fxChart. */
export const fxBias = (p) => {
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  const g = p.g; g.save();
  g.font = "900 52px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("PRESENT", 300, 260); g.fillStyle = "#2b2b33"; g.fillText("PRESENT", 300, 260);
  g.strokeText("BIAS", 300, 325); g.fillStyle = "#a32e2e"; g.fillText("BIAS", 300, 325);
  // NOW bar (tall, red) vs LATER bar (short, grey)
  g.fillStyle = "#c0302c"; g.fillRect(150, 400, 110, 260);
  g.fillStyle = "#b8b0a0"; g.fillRect(340, 560, 110, 100);
  g.strokeStyle = "#241726"; g.lineWidth = 7; g.strokeRect(150, 400, 110, 260); g.strokeRect(340, 560, 110, 100);
  g.font = "900 40px Arial Black, Arial";
  g.strokeText("NOW", 205, 700); g.fillStyle = "#a32e2e"; g.fillText("NOW", 205, 700);
  g.strokeText("LATER", 395, 700); g.fillStyle = "#2b2b33"; g.fillText("LATER", 395, 700);
  g.font = "900 38px Arial Black, Arial";
  g.strokeText("NOW WINS", 300, 780); g.fillStyle = "#a32e2e"; g.fillText("NOW WINS", 300, 780);
  g.restore();
};
/** mousetrap on the coffee table (drawn at the card bottom: design y 640..880). snap = bar closed. */
export const fxTrap = (p, snap = false) => {
  const g = p.g; g.save();
  g.font = "900 52px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("TRAP", 300, 640); g.fillStyle = "#a32e2e"; g.fillText("TRAP", 300, 640);
  // wooden base
  p.poly([[80, 700], [520, 700], [520, 880], [80, 880]], "#7a5434", 8);
  p.stroke([[110, 730], [490, 730]], 4, "#5a3b22");
  // cheese
  p.poly([[350, 665], [415, 700], [350, 720]], "#ffd94a", 6);
  p.ell(378, 695, 6, 6, "#c9a227", 0); p.ell(398, 710, 5, 5, "#c9a227", 0);
  // snap bar: open = cocked up at an angle, snapped = flat across the base
  g.strokeStyle = "#241726"; g.lineWidth = 12; g.lineCap = "round";
  if (snap) {
    g.beginPath(); g.moveTo(100, 790); g.lineTo(500, 790); g.stroke();
    g.beginPath(); g.moveTo(100, 790); g.lineTo(100, 830); g.moveTo(500, 790); g.lineTo(500, 830); g.stroke();
  } else {
    g.beginPath(); g.moveTo(100, 790); g.lineTo(300, 700); g.lineTo(500, 760); g.stroke();
  }
  g.restore();
};
/** phone in hand with a scrolling feed (f shifts the feed lines). Drawn at design (300, 650). */
export const fxPhone = (p, f = 0) => {
  const g = p.g; g.save();
  const off = (f % 30) * 1.5;
  // phone body
  p.poly([[230, 560], [370, 560], [370, 800], [230, 800]], "#1e2430", 10);
  p.poly([[230, 560], [370, 560], [370, 800], [230, 800]], null, 6);
  // screen
  p.poly([[242, 580], [358, 580], [358, 780], [242, 780]], "#dceaf4", 4);
  // feed lines, scrolling
  g.strokeStyle = "#8a9ab0"; g.lineWidth = 8;
  for (let i = 0; i < 4; i++) {
    const y = 610 + i * 42 + off;
    if (y > 770) continue;
    g.beginPath(); g.moveTo(258, y); g.lineTo(342, y); g.stroke();
  }
  // thumb at the bottom edge
  p.ell(330, 790, 14, 10, "#f5c9a0", 4);
  g.restore();
};
/** worry cloud above the hero's head, k 0..1 = size/presence. Drawn at design (300, 500). */
export const fxWorry = (p, k = 1) => {
  const g = p.g; g.save();
  g.translate(300, 500); g.scale(k, k); g.translate(-300, -500);
  g.globalAlpha = Math.min(1, k + 0.2);
  p.ell(300, 500, 150, 80, "#6a6a80", 10);
  p.ell(210, 530, 90, 60, "#6a6a80", 10);
  p.ell(390, 530, 90, 60, "#6a6a80", 10);
  p.ell(300, 450, 100, 60, "#7a7a92", 8);
  // rain drops
  g.strokeStyle = "#5a6a9a"; g.lineWidth = 8; g.lineCap = "round";
  for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(300 + i * 60, 600); g.lineTo(300 + i * 60, 640); g.stroke(); }
  g.restore();
};
/** calendar page: TOMORROW circled in red. Drawn centred at design (300, 600). */
export const fxCalendar = (p) => {
  const g = p.g; g.save();
  p.poly([[180, 460], [420, 460], [420, 760], [180, 760]], "#f7f1de", 10);
  p.poly([[180, 460], [420, 460], [420, 760], [180, 760]], null, 6);
  // top bar + rings
  p.poly([[180, 460], [420, 460], [420, 520], [180, 520]], "#c0302c", 6);
  g.strokeStyle = "#241726"; g.lineWidth = 8; g.lineCap = "round";
  g.beginPath(); g.moveTo(240, 450); g.lineTo(240, 480); g.moveTo(360, 450); g.lineTo(360, 480); g.stroke();
  g.font = "900 40px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("TOMORROW", 300, 580); g.fillStyle = "#2b2b33"; g.fillText("TOMORROW", 300, 580);
  // circled date
  g.strokeStyle = "#c0302c"; g.lineWidth = 9;
  g.beginPath(); g.arc(300, 660, 42, 0, Math.PI * 2); g.stroke();
  g.font = "900 56px Arial Black, Arial";
  g.strokeText("15", 300, 660); g.fillStyle = "#a32e2e"; g.fillText("15", 300, 660);
  g.font = "900 30px Arial Black, Arial";
  g.strokeText("DEADLINE", 300, 725); g.fillStyle = "#a32e2e"; g.fillText("DEADLINE", 300, 725);
  g.restore();
};

// ---------------- Salary (#5) FX cards ----------------
/** phone showing the raise: "PAY RISE" + big green "x2". Drawn at design (300, 650). */
export const fxPayRise = (p) => {
  const g = p.g; g.save();
  p.poly([[230, 540], [370, 540], [370, 800], [230, 800]], "#1e2430", 10);
  p.poly([[230, 540], [370, 540], [370, 800], [230, 800]], null, 6);
  p.poly([[242, 560], [358, 560], [358, 780], [242, 780]], "#dceaf4", 4);
  g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("PAY RISE", 300, 610); g.fillStyle = "#2b2b33"; g.fillText("PAY RISE", 300, 610);
  g.font = "900 92px Arial Black, Arial";
  g.strokeText("x2", 300, 700); g.fillStyle = "#3f8a4a"; g.fillText("x2", 300, 700);
  g.restore();
};
/** phone showing the bank app: "BALANCE" + "SAME AS BEFORE". Drawn at design (300, 650). */
export const fxBankApp = (p) => {
  const g = p.g; g.save();
  p.poly([[230, 540], [370, 540], [370, 800], [230, 800]], "#1e2430", 10);
  p.poly([[230, 540], [370, 540], [370, 800], [230, 800]], null, 6);
  p.poly([[242, 560], [358, 560], [358, 780], [242, 780]], "#dceaf4", 4);
  g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("BALANCE", 300, 610); g.fillStyle = "#2b2b33"; g.fillText("BALANCE", 300, 610);
  g.font = "900 40px Arial Black, Arial";
  g.strokeText("SAME AS", 300, 680); g.fillStyle = "#a32e2e"; g.fillText("SAME AS", 300, 680);
  g.strokeText("BEFORE", 300, 730); g.fillStyle = "#a32e2e"; g.fillText("BEFORE", 300, 730);
  g.restore();
};
/** wooden sign: "HEDONIC TREADMILL". Drawn centred at design (300, 500). */
export const fxTreadLabel = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 400], [510, 400], [510, 620], [90, 620]], "#7a5434", 12);
  p.poly([[90, 400], [510, 400], [510, 620], [90, 620]], null, 8);
  g.font = "900 56px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("HEDONIC", 300, 470); g.fillStyle = "#ffe98a"; g.fillText("HEDONIC", 300, 470);
  g.strokeText("TREADMILL", 300, 545); g.fillStyle = "#ffffff"; g.fillText("TREADMILL", 300, 545);
  g.restore();
};
/** price tag with two lines of text. Drawn at design (300, 500). */
export const fxPriceTag = (p, line1, line2) => {
  const g = p.g; g.save();
  p.poly([[110, 380], [490, 380], [490, 620], [110, 620]], "#f2e8cf", 12);
  p.poly([[110, 380], [490, 380], [490, 620], [110, 620]], null, 8);
  p.ell(140, 500, 14, 14, "#c0302c", 6);
  g.font = "900 52px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText(line1, 300, 465); g.fillStyle = "#2b2b33"; g.fillText(line1, 300, 465);
  g.font = "900 44px Arial Black, Arial";
  g.strokeText(line2, 300, 545); g.fillStyle = "#a32e2e"; g.fillText(line2, 300, 545);
  g.restore();
};
/** lifestyle-creep chart: INCOME bar fixed tall, SPENDING bar grows (k 0..1) to meet it. */
export const fxCreepChart = (p, k = 1) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  g.font = "900 46px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("LIFESTYLE", 300, 250); g.fillStyle = "#2b2b33"; g.fillText("LIFESTYLE", 300, 250);
  g.strokeText("CREEP", 300, 310); g.fillStyle = "#a32e2e"; g.fillText("CREEP", 300, 310);
  // INCOME bar (tall, green) vs SPENDING bar (grows with k, red)
  g.fillStyle = "#3f8a4a"; g.fillRect(150, 380, 110, 280);
  const sh = 40 + 240 * k;
  g.fillStyle = "#c0302c"; g.fillRect(340, 660 - sh, 110, sh);
  g.strokeStyle = "#241726"; g.lineWidth = 7; g.strokeRect(150, 380, 110, 280); g.strokeRect(340, 660 - sh, 110, sh);
  g.font = "900 36px Arial Black, Arial";
  g.strokeText("INCOME", 205, 700); g.fillStyle = "#3f8a4a"; g.fillText("INCOME", 205, 700);
  g.strokeText("SPENDING", 395, 700); g.fillStyle = "#a32e2e"; g.fillText("SPENDING", 395, 700);
  g.font = "900 38px Arial Black, Arial";
  g.strokeText("IT CATCHES UP", 300, 780); g.fillStyle = "#a32e2e"; g.fillText("IT CATCHES UP", 300, 780);
  g.restore();
};
/** "YOU vs YOU" chart: 1 YEAR AGO short bar vs NOW tall bar, THE GAP highlighted. */
export const fxGapChart = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  g.font = "900 52px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("YOU vs YOU", 300, 260); g.fillStyle = "#2b2b33"; g.fillText("YOU vs YOU", 300, 260);
  // 1 YEAR AGO bar (short, grey) vs NOW bar (tall, green); gap arrow between tops
  g.fillStyle = "#b8b0a0"; g.fillRect(150, 540, 110, 120);
  g.fillStyle = "#3f8a4a"; g.fillRect(340, 400, 110, 260);
  g.strokeStyle = "#241726"; g.lineWidth = 7; g.strokeRect(150, 540, 110, 120); g.strokeRect(340, 400, 110, 260);
  g.font = "900 34px Arial Black, Arial";
  g.strokeText("1 YEAR AGO", 205, 700); g.fillStyle = "#2b2b33"; g.fillText("1 YEAR AGO", 205, 700);
  g.strokeText("NOW", 395, 700); g.fillStyle = "#3f8a4a"; g.fillText("NOW", 395, 700);
  g.strokeStyle = "#e8c25a"; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(280, 500); g.lineTo(320, 500); g.stroke();
  g.font = "900 44px Arial Black, Arial";
  g.strokeText("THE GAP", 300, 780); g.fillStyle = "#a32e2e"; g.fillText("THE GAP", 300, 780);
  g.restore();
};
/** rising expectations arrow (k 0..1 = height). Yellow on dark blue so it reads in the brain room. Drawn at design (300, 500). */
export const fxExpect = (p, k = 0.5) => {
  const g = p.g; g.save();
  const top = 640 - 260 * k;
  g.strokeStyle = "#ffe98a"; g.lineWidth = 16; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(300, 660); g.lineTo(300, top + 40); g.lineTo(260, top + 90); g.moveTo(300, top + 40); g.lineTo(340, top + 90); g.stroke();
  g.font = "900 46px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("EXPECTATIONS", 300, 730); g.fillStyle = "#ffe98a"; g.fillText("EXPECTATIONS", 300, 730);
  g.restore();
};
/** social feed phone: two avatar posts with hearts. Drawn at design (300, 650). */
export const fxFeed = (p, f = 0) => {
  const g = p.g; g.save();
  const off = (f % 30) * 1.2;
  p.poly([[230, 540], [370, 540], [370, 800], [230, 800]], "#1e2430", 10);
  p.poly([[230, 540], [370, 540], [370, 800], [230, 800]], null, 6);
  p.poly([[242, 560], [358, 560], [358, 780], [242, 780]], "#dceaf4", 4);
  for (let i = 0; i < 2; i++) {
    const y = 610 + i * 90 + off;
    if (y > 760) continue;
    p.ell(268, y, 16, 16, i ? "#c25a7a" : "#4f7fb8", 5);
    g.strokeStyle = "#8a9ab0"; g.lineWidth = 7;
    g.beginPath(); g.moveTo(292, y - 6); g.lineTo(345, y - 6); g.stroke();
    g.beginPath(); g.moveTo(292, y + 8); g.lineTo(330, y + 8); g.stroke();
    p.ell(345, y + 22, 7, 7, "#c0302c", 3);
  }
  g.restore();
};
/** gold coins drifting away (k 0..1 = drift). Drawn around design (300, 500). */
export const fxCoins = (p, k = 0.5) => {
  const g = p.g; g.save();
  for (let i = 0; i < 3; i++) {
    const x = 220 + i * 80 + k * (i - 1) * 60, y = 460 + (i % 2) * 70 - k * 40;
    p.ell(x, y, 34, 34, "#e8c25a", 7);
    g.font = "900 40px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#8a6a1a"; g.fillText("$", x, y + 2);
  }
  g.restore();
};

// ---------------- Rich-feel-poor (#6) FX cards ----------------
/** gold bank card: "BALANCE" + "$1,000,000" + "SEVEN FIGURES". Drawn at design (300, 650). */
export const fxBalance = (p) => {
  const g = p.g; g.save();
  p.poly([[110, 530], [490, 530], [490, 780], [110, 780]], "#e8c25a", 12);
  p.poly([[110, 530], [490, 530], [490, 780], [110, 780]], null, 8);
  p.poly([[130, 550], [250, 550], [250, 585], [130, 585]], "#c9a227", 4); // chip
  g.font = "900 36px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("BALANCE", 300, 620); g.fillStyle = "#2b2b33"; g.fillText("BALANCE", 300, 620);
  g.font = "900 46px Arial Black, Arial";
  g.strokeText("$1,000,000", 300, 680); g.fillStyle = "#2b2b33"; g.fillText("$1,000,000", 300, 680);
  g.font = "900 30px Arial Black, Arial";
  g.strokeText("SEVEN FIGURES", 300, 740); g.fillStyle = "#8a6a1a"; g.fillText("SEVEN FIGURES", 300, 740);
  g.restore();
};
/** open wallet, empty inside: "EMPTY" + "NOT HERE". Drawn at design (300, 500). */
export const fxWallet = (p) => {
  const g = p.g; g.save();
  p.poly([[150, 420], [450, 420], [450, 600], [150, 600]], "#7a4a2a", 12);
  p.poly([[150, 420], [450, 420], [450, 600], [150, 600]], null, 8);
  p.poly([[170, 440], [430, 440], [430, 580], [170, 580]], "#d8c9a6", 4);
  p.poly([[170, 440], [430, 440], [430, 500], [170, 500]], "#b8a888", 4);
  g.font = "900 52px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("EMPTY", 300, 650); g.fillStyle = "#a32e2e"; g.fillText("EMPTY", 300, 650);
  g.font = "900 36px Arial Black, Arial";
  g.strokeText("NOT HERE", 300, 705); g.fillStyle = "#2b2b33"; g.fillText("NOT HERE", 300, 705);
  g.restore();
};
/** wooden sign: big "1974" + "EASTERLIN". Drawn centred at design (300, 500). */
export const fxYearSign = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 380], [510, 380], [510, 640], [90, 640]], "#7a5434", 12);
  p.poly([[90, 380], [510, 380], [510, 640], [90, 640]], null, 8);
  g.font = "900 110px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 10; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("1974", 300, 470); g.fillStyle = "#ffe98a"; g.fillText("1974", 300, 470);
  g.font = "900 44px Arial Black, Arial";
  g.strokeText("EASTERLIN", 300, 570); g.fillStyle = "#ffffff"; g.fillText("EASTERLIN", 300, 570);
  g.restore();
};
/** "HAPPINESS vs INCOME" line chart: green income line rises (k), blue happiness line stays flat. */
export const fxParadoxChart = (p, k = 1) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("HAPPINESS vs", 300, 250); g.fillStyle = "#2b2b33"; g.fillText("HAPPINESS vs", 300, 250);
  g.strokeText("INCOME", 300, 305); g.fillStyle = "#a32e2e"; g.fillText("INCOME", 300, 305);
  // axes
  g.strokeStyle = "#2b2b33"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.moveTo(120, 360); g.lineTo(120, 700); g.lineTo(480, 700); g.stroke();
  const x1 = 120 + 360 * k;
  // income line (green, rising)
  g.strokeStyle = "#3f8a4a"; g.lineWidth = 11; g.lineJoin = "round";
  g.beginPath(); g.moveTo(120, 680); g.lineTo(x1, 680 - 260 * k); g.stroke();
  // happiness line (blue, flat)
  g.strokeStyle = "#4f7fb8"; g.lineWidth = 11;
  g.beginPath(); g.moveTo(120, 610); g.lineTo(x1, 610); g.stroke();
  g.font = "900 34px Arial Black, Arial";
  g.strokeText("INCOME", 380, 380); g.fillStyle = "#3f8a4a"; g.fillText("INCOME", 380, 380);
  g.strokeText("HAPPINESS", 350, 585); g.fillStyle = "#4f7fb8"; g.fillText("HAPPINESS", 350, 585);
  g.font = "900 36px Arial Black, Arial";
  g.strokeText("FLAT. DESPITE MORE.", 300, 775); g.fillStyle = "#a32e2e"; g.fillText("FLAT. DESPITE MORE.", 300, 775);
  g.restore();
};
/** two bars: "MORE MONEY" tall green (grows with k) vs "SAME HAPPINESS" short blue. */
export const fxMoneyBars = (p, k = 1) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  g.font = "900 46px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("MORE MONEY.", 300, 250); g.fillStyle = "#2b2b33"; g.fillText("MORE MONEY.", 300, 250);
  g.strokeText("SAME HAPPINESS.", 300, 310); g.fillStyle = "#4f7fb8"; g.fillText("SAME HAPPINESS.", 300, 310);
  g.fillStyle = "#3f8a4a"; const mh = 40 + 240 * k; g.fillRect(150, 660 - mh, 110, mh);
  g.fillStyle = "#4f7fb8"; g.fillRect(340, 580, 110, 80);
  g.strokeStyle = "#241726"; g.lineWidth = 7; g.strokeRect(150, 660 - mh, 110, mh); g.strokeRect(340, 580, 110, 80);
  g.font = "900 32px Arial Black, Arial";
  g.strokeText("MONEY", 205, 700); g.fillStyle = "#3f8a4a"; g.fillText("MONEY", 205, 700);
  g.strokeText("HAPPY", 395, 700); g.fillStyle = "#4f7fb8"; g.fillText("HAPPY", 395, 700);
  g.restore();
};
/** wooden sign: "EASTERLIN" / "PARADOX". Drawn centred at design (300, 500). */
export const fxParadoxSign = (p) => {
  const g = p.g; g.save();
  p.poly([[80, 400], [520, 400], [520, 620], [80, 620]], "#7a5434", 12);
  p.poly([[80, 400], [520, 400], [520, 620], [80, 620]], null, 8);
  g.font = "900 52px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("EASTERLIN", 300, 465); g.fillStyle = "#ffe98a"; g.fillText("EASTERLIN", 300, 465);
  g.strokeText("PARADOX", 300, 545); g.fillStyle = "#ffffff"; g.fillText("PARADOX", 300, 545);
  g.restore();
};
/** thought bubble with two lines of text. Drawn centred at design (300, 450). */
export const fxThought = (p, line1, line2) => {
  const g = p.g; g.save();
  p.ell(300, 440, 210, 120, "#ffffff", 8);
  p.ell(190, 600, 26, 26, "#ffffff", 6);
  p.ell(150, 660, 16, 16, "#ffffff", 6);
  g.font = "900 42px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText(line1, 300, 415); g.fillStyle = "#2b2b33"; g.fillText(line1, 300, 415);
  g.strokeText(line2, 300, 475); g.fillStyle = "#a32e2e"; g.fillText(line2, 300, 475);
  g.restore();
};
/** wooden sign: "SOCIAL" / "COMPARISON". Drawn centred at design (300, 500). */
export const fxSocialSign = (p) => {
  const g = p.g; g.save();
  p.poly([[80, 400], [520, 400], [520, 620], [80, 620]], "#7a5434", 12);
  p.poly([[80, 400], [520, 400], [520, 620], [80, 620]], null, 8);
  g.font = "900 56px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("SOCIAL", 300, 465); g.fillStyle = "#ffe98a"; g.fillText("SOCIAL", 300, 465);
  g.font = "900 48px Arial Black, Arial";
  g.strokeText("COMPARISON", 300, 545); g.fillStyle = "#ffffff"; g.fillText("COMPARISON", 300, 545);
  g.restore();
};
/** plateau chart: happiness curve rises then flattens at the dashed $75,000 line.
 * k 0..1 draws the curve; hi20 highlights the flat part for the unhappiest 20%. */
export const fxPlateauChart = (p, k = 1, hi20 = 0) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  g.font = "900 42px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("HAPPINESS vs INCOME", 300, 250); g.fillStyle = "#2b2b33"; g.fillText("HAPPINESS vs INCOME", 300, 250);
  // axes
  g.strokeStyle = "#2b2b33"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.moveTo(120, 360); g.lineTo(120, 700); g.lineTo(480, 700); g.stroke();
  // dashed $75,000 line at x=300
  g.strokeStyle = "#a32e2e"; g.lineWidth = 6; g.setLineDash([14, 10]);
  g.beginPath(); g.moveTo(300, 380); g.lineTo(300, 700); g.stroke(); g.setLineDash([]);
  // curve: rises to x=300, then flat (drawn up to k)
  const x1 = 120 + 360 * k;
  g.strokeStyle = "#3f8a4a"; g.lineWidth = 11; g.lineJoin = "round"; g.lineCap = "round";
  g.beginPath(); g.moveTo(120, 680);
  if (x1 <= 300) { const t = (x1 - 120) / 180; g.lineTo(x1, 680 - 220 * t * t); }
  else { g.lineTo(300, 460); g.lineTo(x1, 460); }
  g.stroke();
  if (hi20 > 0) {
    g.save(); g.globalAlpha = hi20; g.strokeStyle = "#a32e2e"; g.lineWidth = 14;
    g.beginPath(); g.moveTo(300, 460); g.lineTo(480, 460); g.stroke(); g.restore();
    g.font = "900 34px Arial Black, Arial";
    g.strokeText("PLATEAU IS REAL HERE", 300, 770); g.fillStyle = "#a32e2e"; g.fillText("PLATEAU IS REAL HERE", 300, 770);
  }
  g.font = "900 36px Arial Black, Arial";
  g.strokeText("$75,000", 300, 740); g.fillStyle = "#a32e2e"; g.fillText("$75,000", 300, 740);
  g.restore();
};
/** cracked gold coin: "MONEY CAN'T" / "FIX THIS". Drawn at design (300, 500). */
export const fxCantFix = (p) => {
  const g = p.g; g.save();
  p.ell(300, 440, 120, 120, "#e8c25a", 10);
  g.strokeStyle = "#8a6a1a"; g.lineWidth = 8; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(300, 330); g.lineTo(280, 400); g.lineTo(315, 450); g.lineTo(290, 520); g.lineTo(305, 555); g.stroke();
  g.font = "900 90px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#8a6a1a"; g.fillText("$", 300, 445);
  g.font = "900 44px Arial Black, Arial"; g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("MONEY CAN'T", 300, 620); g.fillStyle = "#2b2b33"; g.fillText("MONEY CAN'T", 300, 620);
  g.strokeText("FIX THIS", 300, 680); g.fillStyle = "#a32e2e"; g.fillText("FIX THIS", 300, 680);
  g.restore();
};
/** small flag on a pole: "YOUR" / "FINISH LINE". Drawn at design (300, 550). */
export const fxFlag = (p) => {
  const g = p.g; g.save();
  g.strokeStyle = "#5a3b2a"; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(300, 820); g.lineTo(300, 380); g.stroke();
  p.poly([[300, 380], [520, 440], [300, 500]], "#c0302c", 8);
  p.poly([[300, 380], [520, 440], [300, 500]], null, 6);
  g.font = "900 40px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("YOUR", 370, 420); g.fillStyle = "#ffffff"; g.fillText("YOUR", 370, 420);
  g.font = "900 30px Arial Black, Arial";
  g.strokeText("FINISH LINE", 370, 465); g.fillStyle = "#ffe98a"; g.fillText("FINISH LINE", 370, 465);
  g.restore();
};
/** phone showing the bigger raise: "PAY RISE" + big gold "x3". Drawn at design (300, 650). */
export const fxPayRiseBig = (p) => {
  const g = p.g; g.save();
  p.poly([[230, 540], [370, 540], [370, 800], [230, 800]], "#1e2430", 10);
  p.poly([[230, 540], [370, 540], [370, 800], [230, 800]], null, 6);
  p.poly([[242, 560], [358, 560], [358, 780], [242, 780]], "#dceaf4", 4);
  g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("PAY RISE", 300, 610); g.fillStyle = "#2b2b33"; g.fillText("PAY RISE", 300, 610);
  g.font = "900 92px Arial Black, Arial";
  g.strokeText("x3", 300, 700); g.fillStyle = "#c9a227"; g.fillText("x3", 300, 700);
  g.restore();
};

// ---------------- Discount-buys (#7) FX cards ----------------
/** big price tag: "$100" crossed out in red, "$50" in green below. k 0..1 animates the cross-out + $50. Drawn at design (300, 500). */
export const fxAnchorTag = (p, k = 1) => {
  const g = p.g; g.save();
  p.poly([[110, 360], [490, 360], [490, 640], [110, 640]], "#f2e8cf", 12);
  p.poly([[110, 360], [490, 360], [490, 640], [110, 640]], null, 8);
  p.ell(140, 500, 14, 14, "#c0302c", 6);
  g.font = "900 64px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("$100", 300, 440); g.fillStyle = "#8a8078"; g.fillText("$100", 300, 440);
  if (k > 0.05) { // red cross-out line grows with k
    g.strokeStyle = "#c0302c"; g.lineWidth = 12; g.lineCap = "round";
    g.beginPath(); g.moveTo(190, 440 - 40 * k); g.lineTo(190 + 220 * k, 440 + 40 * k); g.stroke();
  }
  if (k > 0.5) {
    g.font = "900 84px Arial Black, Arial";
    g.strokeText("$50", 300, 560); g.fillStyle = "#3f8a4a"; g.fillText("$50", 300, 560);
  }
  g.restore();
};
/** red starburst sale sign: "50% OFF". Drawn centred at design (300, 500). */
export const fxSaleBurst = (p) => {
  const g = p.g; g.save();
  g.translate(300, 500);
  g.beginPath();
  for (let i = 0; i < 24; i++) {
    const r = i % 2 ? 150 : 210, a = (i / 24) * Math.PI * 2;
    if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r); else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath();
  g.fillStyle = "#c0302c"; g.fill(); g.lineWidth = 10; g.lineJoin = "round"; g.strokeStyle = "#241726"; g.stroke();
  g.font = "900 92px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 10; g.strokeStyle = "#241726";
  g.strokeText("50%", 0, -30); g.fillStyle = "#ffffff"; g.fillText("50%", 0, -30);
  g.font = "900 64px Arial Black, Arial";
  g.strokeText("OFF", 0, 55); g.fillStyle = "#ffe98a"; g.fillText("OFF", 0, 55);
  g.restore();
};
/** experiment chart: CALCULATOR bar (green, 68) vs JACKET bar (red, 29). k 0..1 grows the bars. */
export const fxBarChart68 = (p, k = 1) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  g.font = "900 40px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("WHO DRIVES", 300, 240); g.fillStyle = "#2b2b33"; g.fillText("WHO DRIVES", 300, 240);
  g.strokeText("ACROSS TOWN?", 300, 290); g.fillStyle = "#2b2b33"; g.fillText("ACROSS TOWN?", 300, 290);
  // calculator bar: 68 of 100 (green, tall) vs jacket bar: 29 of 100 (red, short)
  const h1 = 300 * k, h2 = 128 * k;
  g.fillStyle = "#3f8a4a"; g.fillRect(140, 660 - h1, 120, h1);
  g.fillStyle = "#c0302c"; g.fillRect(340, 660 - h2, 120, h2);
  g.strokeStyle = "#241726"; g.lineWidth = 7; g.strokeRect(140, 660 - h1, 120, h1); g.strokeRect(340, 660 - h2, 120, h2);
  g.font = "900 56px Arial Black, Arial";
  if (k > 0.6) { g.strokeText("68", 200, 620 - h1); g.fillStyle = "#3f8a4a"; g.fillText("68", 200, 620 - h1); }
  if (k > 0.6) { g.strokeText("29", 400, 620 - h2); g.fillStyle = "#a32e2e"; g.fillText("29", 400, 620 - h2); }
  g.font = "900 30px Arial Black, Arial";
  g.strokeText("$15 CALC.", 200, 700); g.fillStyle = "#3f8a4a"; g.fillText("$15 CALC.", 200, 700);
  g.strokeText("$125 JACKET", 400, 700); g.fillStyle = "#a32e2e"; g.fillText("$125 JACKET", 400, 700);
  g.font = "900 34px Arial Black, Arial";
  g.strokeText("SAME $5 SAVING", 300, 775); g.fillStyle = "#a32e2e"; g.fillText("SAME $5 SAVING", 300, 775);
  g.restore();
};
/** red countdown sign: "ONLY TODAY" + big "3 LEFT". Drawn centred at design (300, 500). */
export const fxCountdown = (p) => {
  const g = p.g; g.save();
  p.poly([[80, 380], [520, 380], [520, 640], [80, 640]], "#c0302c", 12);
  p.poly([[80, 380], [520, 380], [520, 640], [80, 640]], null, 8);
  g.font = "900 56px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("ONLY TODAY", 300, 455); g.fillStyle = "#ffffff"; g.fillText("ONLY TODAY", 300, 455);
  g.font = "900 84px Arial Black, Arial";
  g.strokeText("3 LEFT", 300, 555); g.fillStyle = "#ffe98a"; g.fillText("3 LEFT", 300, 555);
  g.restore();
};
/** wooden sign: "TRANSACTION" / "UTILITY". Drawn centred at design (300, 500). */
export const fxUtilitySign = (p) => {
  const g = p.g; g.save();
  p.poly([[70, 400], [530, 400], [530, 620], [70, 620]], "#7a5434", 12);
  p.poly([[70, 400], [530, 400], [530, 620], [70, 620]], null, 8);
  g.font = "900 46px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("TRANSACTION", 300, 465); g.fillStyle = "#ffe98a"; g.fillText("TRANSACTION", 300, 465);
  g.strokeText("UTILITY", 300, 545); g.fillStyle = "#ffffff"; g.fillText("UTILITY", 300, 545);
  g.restore();
};
/** thought bubble: "WOULD I BUY" / "THIS AT FULL" / "PRICE?" — the test. Drawn centred at design (300, 450). */
export const fxTestBubble = (p) => {
  const g = p.g; g.save();
  p.ell(300, 440, 220, 130, "#ffffff", 8);
  p.ell(180, 610, 26, 26, "#ffffff", 6);
  p.ell(140, 670, 16, 16, "#ffffff", 6);
  g.font = "900 36px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("WOULD I BUY", 300, 395); g.fillStyle = "#2b2b33"; g.fillText("WOULD I BUY", 300, 395);
  g.strokeText("THIS AT FULL", 300, 445); g.fillStyle = "#2b2b33"; g.fillText("THIS AT FULL", 300, 445);
  g.strokeText("PRICE?", 300, 495); g.fillStyle = "#a32e2e"; g.fillText("PRICE?", 300, 495);
  g.restore();
};
/** receipt: "RECEIPT" + item lines + "TOTAL $50" + "NEED? NO". Drawn at design (300, 650). */
export const fxReceipt = (p) => {
  const g = p.g; g.save();
  p.poly([[190, 420], [410, 420], [410, 800], [190, 800]], "#f7f1de", 10);
  p.poly([[190, 420], [410, 420], [410, 800], [190, 800]], null, 6);
  // zigzag bottom edge
  g.fillStyle = "#f7f1de";
  g.beginPath(); g.moveTo(190, 800);
  for (let x = 190; x <= 410; x += 22) g.lineTo(x + 11, 822), g.lineTo(x + 22, 800);
  g.closePath(); g.fill();
  g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("RECEIPT", 300, 470); g.fillStyle = "#2b2b33"; g.fillText("RECEIPT", 300, 470);
  g.font = "900 26px Arial Black, Arial";
  g.strokeText("JACKET....$50", 300, 530); g.fillStyle = "#2b2b33"; g.fillText("JACKET....$50", 300, 530);
  g.strokeText("SHOES....$40", 300, 575); g.fillStyle = "#2b2b33"; g.fillText("SHOES....$40", 300, 575);
  g.strokeText("HAT........$25", 300, 620); g.fillStyle = "#2b2b33"; g.fillText("HAT........$25", 300, 620);
  g.font = "900 36px Arial Black, Arial";
  g.strokeText("TOTAL $115", 300, 685); g.fillStyle = "#a32e2e"; g.fillText("TOTAL $115", 300, 685);
  g.font = "900 30px Arial Black, Arial";
  g.strokeText("NEED? NO", 300, 740); g.fillStyle = "#a32e2e"; g.fillText("NEED? NO", 300, 740);
  g.restore();
};
/** open book: "MENTAL" / "ACCOUNTING" + "THALER 1985". Drawn at design (300, 500). */
export const fxBookThaler = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 400], [300, 340], [510, 400], [510, 640], [300, 580], [90, 640]], "#f7f1de", 10);
  p.stroke([[300, 340], [300, 580]], 6, "#c9b896");
  g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("MENTAL", 195, 450); g.fillStyle = "#2b2b33"; g.fillText("MENTAL", 195, 450);
  g.strokeText("ACCOUNT-", 195, 505); g.fillStyle = "#2b2b33"; g.fillText("ACCOUNT-", 195, 505);
  g.strokeText("ING", 195, 555); g.fillStyle = "#2b2b33"; g.fillText("ING", 195, 555);
  g.font = "900 30px Arial Black, Arial";
  g.strokeText("THALER", 405, 450); g.fillStyle = "#a32e2e"; g.fillText("THALER", 405, 450);
  g.strokeText("1985", 405, 495); g.fillStyle = "#a32e2e"; g.fillText("1985", 405, 495);
  g.strokeStyle = "#8a8078"; g.lineWidth = 6;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(340, 540 + i * 28); g.lineTo(470, 540 + i * 28); g.stroke(); }
  g.restore();
};
/** wooden sign: "ANCHOR" — the first price. Drawn centred at design (300, 500). */
export const fxAnchorSign = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 400], [510, 400], [510, 620], [90, 620]], "#7a5434", 12);
  p.poly([[90, 400], [510, 400], [510, 620], [90, 620]], null, 8);
  g.font = "900 64px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("ANCHOR", 300, 470); g.fillStyle = "#ffe98a"; g.fillText("ANCHOR", 300, 470);
  g.font = "900 40px Arial Black, Arial";
  g.strokeText("FIRST PRICE", 300, 550); g.fillStyle = "#ffffff"; g.fillText("FIRST PRICE", 300, 550);
  g.restore();
};

/** --- Sky-blue (#8) FX --- */
/** prism: white beam in from the left, glass triangle, rainbow fan out to the right. Drawn at design (300, 500). */
export const fxPrism = (p) => {
  const g = p.g; g.save();
  // white beam in (glow + core)
  p.stroke([[60, 500], [250, 500]], 34, "#ffffff88");
  p.stroke([[60, 500], [250, 500]], 22, "#ffffff");
  // (no drawn triangle: the 3D glass prism itself is the triangle; this card is only beam + spectrum)
  // rainbow fan out
  const cols = ["#d2372f", "#e8862e", "#e8c25a", "#5c8a3c", "#3f80d4", "#8a5ac8"];
  for (let i = 0; i < 6; i++) p.stroke([[350, 500], [545, 380 + i * 48]], 13, cols[i]);
  g.font = "900 28px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("WHITE LIGHT", 195, 440); g.fillStyle = "#ffffff"; g.fillText("WHITE LIGHT", 195, 440);
  g.strokeText("RAINBOW", 440, 660); g.fillStyle = "#2b2b33"; g.fillText("RAINBOW", 440, 660);
  g.restore();
};
/** scatter burst: dots fly out from the centre. k 0..1 = spread. col = dot colour. */
export const fxScatter = (p, k = 1, col = "#3f80d4") => {
  const g = p.g; g.save();
  const angs = [0, 0.45, 0.9, 1.35, 1.8, 2.25, 2.7, 3.15, 3.6, 4.05, 4.5, 4.95, 5.4, 5.85];
  for (let i = 0; i < angs.length; i++) {
    const r = 30 + k * (120 + (i % 3) * 55), a = angs[i] + i * 0.03;
    p.ell(300 + Math.cos(a) * r, 500 + Math.sin(a) * r * 0.8, 15 + (i % 3) * 5, 15 + (i % 3) * 5, col, 5);
  }
  p.ell(300, 500, 26, 26, col, 6);
  p.ell(300, 500, 12, 12, "#ffffff", 0);
  g.restore();
};
/** blue-vs-red chart: blue bar grows with k to x4.5, red bar stays short. k 0..1. */
export const fxBlueRed = (p, k = 1) => {
  const g = p.g; g.save();
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], "#f7f1de", 10);
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], null, 6);
  p.stroke([[120, 660], [480, 660]], 6, "#8a8078");
  const bh = 60 + k * 260;
  p.poly([[150, 660 - bh], [260, 660 - bh], [260, 660], [150, 660]], "#3f80d4", 8);
  p.poly([[340, 590], [450, 590], [450, 660], [340, 660]], "#d2372f", 8);
  g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("BLUE", 205, 340); g.fillStyle = "#3f80d4"; g.fillText("BLUE", 205, 340);
  g.strokeText("RED", 395, 560); g.fillStyle = "#d2372f"; g.fillText("RED", 395, 560);
  if (k > 0.7) {
    g.font = "900 52px Arial Black, Arial";
    g.strokeText("x4.5", 205, 420); g.fillStyle = "#2b2b33"; g.fillText("x4.5", 205, 420);
  }
  g.restore();
};
/** waves: mode 0 = short choppy waves that trip, mode 1 = long smooth waves that glide through. k 0..1 = phase. */
export const fxWaves = (p, k = 1, mode = 0) => {
  const g = p.g; g.save();
  g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  const label = mode === 0 ? "SHORT WAVES" : "LONG WAVES";
  g.strokeText(label, 300, 330); g.fillStyle = "#2b2b33"; g.fillText(label, 300, 330);
  // crowd of molecules on the right
  for (let i = 0; i < 8; i++) p.ell(440 + (i % 2) * 55, 400 + i * 38, 13, 13, "#3f80d4", 5);
  for (let r = 0; r < 3; r++) {
    const y = 420 + r * 90, pts = [];
    for (let x = 80; x <= 420; x += 10) {
      let yy;
      if (mode === 0) { const ph = ((x + k * 60) % 60) / 60; yy = y + (ph < 0.5 ? -38 * (ph * 2) : -38 + 76 * (ph - 0.5)); }
      else yy = y + Math.sin((x + k * 120) / 160 * Math.PI * 2) * 22;
      pts.push([x, yy]);
    }
    p.stroke(pts, 9, r === 1 ? "#3f80d4" : "#5a8ab8");
  }
  g.font = "900 28px Arial Black, Arial";
  g.strokeText(mode === 0 ? "TRIP + TUMBLE" : "SLIP THROUGH", 300, 700); g.fillStyle = "#2b2b33"; g.fillText(mode === 0 ? "TRIP + TUMBLE" : "SLIP THROUGH", 300, 700);
  g.restore();
};
/** sun diagram: big sun, only a small violet slice. */
export const fxSunDiagram = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], "#f7f1de", 10);
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], null, 6);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    p.stroke([[300 + Math.cos(a) * 130, 460 + Math.sin(a) * 130], [300 + Math.cos(a) * 160, 460 + Math.sin(a) * 160]], 10, "#e8a13a");
  }
  p.ell(300, 460, 110, 110, "#ffdf6a", 8);
  // small violet slice of the sun
  g.fillStyle = "#a06ae8"; g.beginPath(); g.moveTo(300, 460); g.arc(300, 460, 110, -0.5, 0.35); g.closePath(); g.fill();
  g.lineWidth = 6; g.strokeStyle = "#241726"; g.stroke();
  g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("THE SUN", 300, 340); g.fillStyle = "#2b2b33"; g.fillText("THE SUN", 300, 340);
  g.strokeText("ONLY A LITTLE", 300, 640); g.fillStyle = "#a06ae8"; g.fillText("ONLY A LITTLE", 300, 640);
  g.strokeText("VIOLET", 300, 685); g.fillStyle = "#a06ae8"; g.fillText("VIOLET", 300, 685);
  g.restore();
};
/** eye diagram: a big eye, violet light reaching it weakly. */
export const fxEyeDiagram = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], "#f7f1de", 10);
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], null, 6);
  // eye: white almond + blue iris + pupil
  p.ell(300, 470, 150, 80, "#ffffff", 10);
  p.ell(300, 470, 62, 62, "#3f80d4", 8);
  p.ell(300, 470, 28, 28, "#241726", 0);
  p.ell(282, 448, 12, 12, "#ffffff", 0);
  // faint violet ray reaching the eye
  g.setLineDash([14, 12]); p.stroke([[110, 470], [160, 470]], 8, "#a06ae8"); g.setLineDash([]);
  p.ell(120, 470, 18, 18, "#a06ae8", 5);
  g.font = "900 32px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("EYES SEE VIOLET", 300, 340); g.fillStyle = "#2b2b33"; g.fillText("EYES SEE VIOLET", 300, 340);
  g.strokeText("WEAKLY", 300, 640); g.fillStyle = "#a06ae8"; g.fillText("WEAKLY", 300, 640);
  g.restore();
};
/** horizon band: pale sky over ground. sunset=1 gives the orange/red version. */
export const fxHorizon = (p, sunset = 0) => {
  const g = p.g; g.save();
  const sky = sunset ? "#ff9a4c" : "#7fb2e8", pale = sunset ? "#ffb27e" : "#eef2f6", ground = sunset ? "#8a5a3a" : "#7aa64c";
  p.poly([[80, 320], [520, 320], [520, 470], [80, 470]], sky, 8);
  p.poly([[80, 470], [520, 470], [520, 580], [80, 580]], pale, 8);
  p.poly([[80, 580], [520, 580], [520, 700], [80, 700]], ground, 8);
  if (sunset) p.ell(430, 540, 42, 42, "#fff0c8", 6);
  g.font = "900 32px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  const label = sunset ? "ORANGE + RED LEFT" : "PALE HORIZON";
  g.strokeText(label, 300, 360); g.fillStyle = "#ffffff"; g.fillText(label, 300, 360);
  g.strokeText(sunset ? "BLUE IS GONE" : "BLUE IS MOSTLY GONE", 300, 660); g.fillStyle = "#2b2b33"; g.fillText(sunset ? "BLUE IS GONE" : "BLUE IS MOSTLY GONE", 300, 660);
  g.restore();
};
/** long beam: sunlight crossing a lot of air. k 0..1 = beam drawn in; blue dots escape upward. */
export const fxLongBeam = (p, k = 1, label = "MUCH MORE AIR") => {
  const g = p.g; g.save();
  const w = 60 + k * 420;
  p.stroke([[60, 500], [60 + w, 500]], 46, "#ffe98a");
  p.stroke([[60, 500], [60 + w, 500]], 28, "#ffffff");
  // arrowhead
  p.poly([[60 + w, 470], [60 + w + 30, 500], [60 + w, 530]], "#fff3c4", 6);
  // blue dots scattered out of the beam
  for (let i = 0; i < 6; i++) {
    const x = 140 + i * 62, y = 430 - (i % 2) * 30;
    p.ell(x, y, 14, 14, "#3f80d4", 5);
  }
  g.font = "900 32px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText(label, 300, 380); g.fillStyle = "#2b2b33"; g.fillText(label, 300, 380);
  g.strokeText("BLUE SCATTERS OUT", 300, 620); g.fillStyle = "#3f80d4"; g.fillText("BLUE SCATTERS OUT", 300, 620);
  g.restore();
};
/** H2O molecule: bent shape — big red oxygen, two small white hydrogens at ~104 deg, + on H, - on O. */
export const fxMolecule = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], "#f7f1de", 10);
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], null, 6);
  // bent arms: O at centre, H up-left and up-right
  p.stroke([[300, 520], [205, 400]], 14, "#8a8078");
  p.stroke([[300, 520], [395, 400]], 14, "#8a8078");
  p.ell(205, 395, 52, 52, "#ffffff", 10);
  p.ell(395, 395, 52, 52, "#ffffff", 10);
  p.ell(300, 530, 82, 82, "#d2372f", 10);
  g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("+", 205, 395); g.fillStyle = "#2b2b33"; g.fillText("+", 205, 395);
  g.strokeText("+", 395, 395); g.fillStyle = "#2b2b33"; g.fillText("+", 395, 395);
  g.font = "900 52px Arial Black, Arial";
  g.strokeText("–", 300, 530); g.fillStyle = "#ffffff"; g.fillText("–", 300, 530);
  g.font = "900 34px Arial Black, Arial";
  g.strokeText("H2O", 300, 340); g.fillStyle = "#2b2b33"; g.fillText("H2O", 300, 340);
  g.font = "900 30px Arial Black, Arial";
  g.strokeText("BENT LIKE A", 300, 650); g.fillStyle = "#2b2b33"; g.fillText("BENT LIKE A", 300, 650);
  g.strokeText("BOOMERANG", 300, 690); g.fillStyle = "#2b2b33"; g.fillText("BOOMERANG", 300, 690);
  g.restore();
};
/** hexagonal ice lattice: open honeycomb of linked molecules, big empty holes. k 0..1 = links drawn in. */
export const fxLattice = (p, k = 1) => {
  const g = p.g; g.save();
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], "#e8f2fb", 10);
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], null, 6);
  // hex grid centres
  const hex = (cx, cy, r) => { const pts = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return pts; };
  const centres = [[210, 420], [330, 420], [270, 500], [390, 500], [210, 580], [330, 580]];
  const n = Math.floor(k * centres.length);
  for (let i = 0; i < n; i++) {
    const [cx, cy] = centres[i];
    p.stroke([...hex(cx, cy, 58), hex(cx, cy, 58)[0]], 10, "#3f80d4");
    p.ell(cx, cy, 22, 22, "#d2372f", 6);
  }
  // dotted hand-hold lines between neighbouring oxygens
  g.setLineDash([10, 10]);
  for (let i = 0; i < n - 1; i++) p.stroke([centres[i], centres[i + 1]], 6, "#8a8078");
  g.setLineDash([]);
  g.font = "900 32px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("OPEN HONEYCOMB", 300, 340); g.fillStyle = "#2b2b33"; g.fillText("OPEN HONEYCOMB", 300, 340);
  g.font = "900 28px Arial Black, Arial";
  g.strokeText("FULL OF EMPTY SPACE", 300, 670); g.fillStyle = "#3f80d4"; g.fillText("FULL OF EMPTY SPACE", 300, 670);
  g.restore();
};
/** density bars: WATER 1000 (tall) vs ICE 917 (shorter), 9% lighter. k 0..1 = ice bar grows. */
export const fxDensity = (p, k = 1) => {
  const g = p.g; g.save();
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], "#f7f1de", 10);
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], null, 6);
  p.stroke([[120, 660], [480, 660]], 6, "#8a8078");
  p.poly([[150, 400], [260, 400], [260, 660], [150, 660]], "#3f80d4", 8);
  const ih = 30 + k * 230;
  p.poly([[340, 660 - ih], [450, 660 - ih], [450, 660], [340, 660]], "#bfe8ff", 8);
  g.font = "900 32px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("WATER", 205, 360); g.fillStyle = "#3f80d4"; g.fillText("WATER", 205, 360);
  g.strokeText("1000", 205, 440); g.fillStyle = "#2b2b33"; g.fillText("1000", 205, 440);
  g.strokeText("ICE", 395, 360); g.fillStyle = "#5a8ab8"; g.fillText("ICE", 395, 360);
  g.strokeText("917", 395, 440); g.fillStyle = "#2b2b33"; g.fillText("917", 395, 440);
  if (k > 0.7) {
    g.font = "900 44px Arial Black, Arial";
    g.strokeText("9% LIGHTER", 300, 700); g.fillStyle = "#d2372f"; g.fillText("9% LIGHTER", 300, 700);
  }
  g.restore();
};
/** thermometer: mercury stops at 4 deg, the heaviest point. */
export const fxThermo = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], "#f7f1de", 10);
  p.poly([[90, 300], [510, 300], [510, 720], [90, 720]], null, 6);
  // tube + bulb
  p.poly([[270, 340], [330, 340], [330, 580], [270, 580]], "#ffffff", 8);
  p.ell(300, 610, 62, 62, "#d2372f", 8);
  p.poly([[282, 580], [318, 580], [318, 460], [282, 460]], "#d2372f", 0);
  p.ell(300, 460, 18, 18, "#d2372f", 0);
  // ticks
  for (let i = 0; i < 5; i++) p.stroke([[330, 380 + i * 40], [360, 380 + i * 40]], 6, "#241726");
  g.font = "900 40px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("4°C", 420, 460); g.fillStyle = "#d2372f"; g.fillText("4°C", 420, 460);
  g.font = "900 32px Arial Black, Arial";
  g.strokeText("HEAVIEST", 300, 340); g.fillStyle = "#2b2b33"; g.fillText("HEAVIEST", 300, 340);
  g.strokeText("WATER", 300, 690); g.fillStyle = "#2b2b33"; g.fillText("WATER", 300, 690);
  g.restore();
};
/** "WHAT IF ICE SANK?" — arrow down into dark water. */
export const fxSink = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 300], [510, 300], [510, 470], [90, 470]], "#bfe8ff", 8);
  p.poly([[90, 470], [510, 470], [510, 720], [90, 720]], "#1e3a5a", 8);
  // ice cube sinking to the dark bottom
  p.poly([[240, 620], [360, 620], [360, 700], [240, 700]], "#bfe8ff", 8);
  p.poly([[240, 620], [360, 620], [360, 700], [240, 700]], null, 5);
  // down arrow
  p.stroke([[300, 500], [300, 600]], 16, "#ffffff");
  p.poly([[270, 570], [330, 570], [300, 610]], "#ffffff", 6);
  g.font = "900 32px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("WHAT IF ICE SANK?", 300, 350); g.fillStyle = "#2b2b33"; g.fillText("WHAT IF ICE SANK?", 300, 350);
  g.strokeText("FROZEN FROM", 300, 430); g.fillStyle = "#ffffff"; g.fillText("FROZEN FROM", 300, 430);
  g.restore();
};
/** clink burst: star rays + two ice cubes, "CLINK!" */
export const fxClink = (p) => {
  const g = p.g; g.save();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    p.stroke([[300 + Math.cos(a) * 60, 500 + Math.sin(a) * 60], [300 + Math.cos(a) * 150, 500 + Math.sin(a) * 150]], 10, "#e8a13a");
  }
  p.poly([[230, 440], [310, 440], [310, 540], [230, 540]], "#bfe8ff", 8);
  p.poly([[330, 470], [400, 470], [400, 560], [330, 560]], "#bfe8ff", 8);
  g.font = "900 56px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("CLINK!", 300, 350); g.fillStyle = "#e8a13a"; g.fillText("CLINK!", 300, 350);
  g.restore();
};

/** REM sleep chart: sleep-stage timeline, REM blocks (red) growing toward morning. */
export const fxREM = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  g.font = "900 52px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("REM SLEEP", 300, 260); g.fillStyle = "#2b2b33"; g.fillText("REM SLEEP", 300, 260);
  const rems = [50, 80, 110, 140];
  for (let i = 0; i < 4; i++) {
    const y = 350 + i * 105;
    g.fillStyle = "#8ab8e8"; g.fillRect(100, y, 360, 44);
    g.strokeStyle = "#241726"; g.lineWidth = 6; g.strokeRect(100, y, 360, 44);
    g.fillStyle = "#c0302c"; g.fillRect(460 - rems[i], y, rems[i], 44);
    g.strokeRect(460 - rems[i], y, rems[i], 44);
  }
  g.font = "900 30px Arial Black, Arial";
  g.strokeText("FIRST REM: 90 MIN", 300, 790); g.fillStyle = "#a32e2e"; g.fillText("FIRST REM: 90 MIN", 300, 790);
  g.restore();
};
/** noradrenaline meter: vertical bar, fill = k (1 full, 0 empty). */
export const fxGauge = (p, k = 1) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  g.font = "900 40px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("NORADRENALINE", 300, 250); g.fillStyle = "#2b2b33"; g.fillText("NORADRENALINE", 300, 250);
  g.fillStyle = "#ffffff"; g.fillRect(220, 320, 160, 340);
  g.strokeStyle = "#241726"; g.lineWidth = 7; g.strokeRect(220, 320, 160, 340);
  const h = 340 * Math.max(0, Math.min(1, k));
  g.fillStyle = k > 0.5 ? "#c0302c" : k > 0.15 ? "#e8a13a" : "#8a8a8a";
  if (h > 2) g.fillRect(220, 320 + 340 - h, 160, h);
  for (let i = 0; i < 5; i++) p.stroke([[380, 340 + i * 68], [410, 340 + i * 68]], 6, "#241726");
  g.font = "900 64px Arial Black, Arial";
  const pct = Math.round(Math.max(0, Math.min(1, k)) * 100) + "%";
  g.strokeText(pct, 300, 730); g.fillStyle = "#2b2b33"; g.fillText(pct, 300, 730);
  g.restore();
};
/** vintage tape recorder: two reels, a flat dead line, "NO RECORD" — the payoff prop. */
export const fxRecorder = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  p.poly([[110, 380], [490, 380], [490, 640], [110, 640]], "#3f4a5a", 10);
  p.poly([[110, 380], [490, 380], [490, 640], [110, 640]], null, 6);
  for (const cx of [200, 400]) {
    g.beginPath(); g.arc(cx, 480, 62, 0, Math.PI * 2); g.fillStyle = "#e8e8e8"; g.fill(); g.lineWidth = 6; g.strokeStyle = "#241726"; g.stroke();
    g.beginPath(); g.arc(cx, 480, 16, 0, Math.PI * 2); g.fillStyle = "#241726"; g.fill();
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; g.beginPath(); g.arc(cx + Math.cos(a) * 38, 480 + Math.sin(a) * 38, 10, 0, Math.PI * 2); g.fillStyle = "#3f4a5a"; g.fill(); }
  }
  g.strokeStyle = "#241726"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(200, 560); g.lineTo(400, 560); g.stroke();
  g.beginPath(); g.arc(300, 680, 22, 0, Math.PI * 2); g.fillStyle = "#c0302c"; g.fill(); g.lineWidth = 6; g.strokeStyle = "#241726"; g.stroke();
  g.strokeStyle = "#c0302c"; g.lineWidth = 10; g.beginPath(); g.moveTo(278, 658); g.lineTo(322, 702); g.stroke();
  g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("NO RECORD", 300, 260); g.fillStyle = "#a32e2e"; g.fillText("NO RECORD", 300, 260);
  g.font = "900 32px Arial Black, Arial";
  g.strokeText("THE TAPE STAYS", 300, 760); g.fillStyle = "#2b2b33"; g.fillText("THE TAPE STAYS", 300, 760);
  g.strokeText("BLANK", 300, 800); g.fillStyle = "#a32e2e"; g.fillText("BLANK", 300, 800);
  g.restore();
};
/** memory filing: today's fragments (blue dots) link up to older memories (gold). k 0..1 = links drawn in. */
export const fxMemory = (p, k = 1) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  g.font = "900 40px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("FILING THE DAY", 300, 250); g.fillStyle = "#2b2b33"; g.fillText("FILING THE DAY", 300, 250);
  const today = [[150, 380], [190, 470], [140, 560], [200, 640]];
  const old = [[430, 380], [390, 470], [440, 560], [400, 640]];
  for (let i = 0; i < 4; i++) {
    p.ell(today[i][0], today[i][1], 26, 26, "#3f80d4", 6);
    p.ell(old[i][0], old[i][1], 26, 26, "#e8a13a", 6);
  }
  g.strokeStyle = "#a34a62"; g.lineWidth = 7; g.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const t = Math.max(0, Math.min(1, k * 4 - i));
    if (t <= 0) continue;
    const x2 = today[i][0] + (old[i][0] - today[i][0]) * t;
    const y2 = today[i][1] + (old[i][1] - today[i][1]) * t;
    g.beginPath(); g.moveTo(today[i][0], today[i][1]); g.lineTo(x2, y2); g.stroke();
  }
  g.font = "900 32px Arial Black, Arial";
  g.strokeText("TODAY", 165, 720); g.fillStyle = "#3f80d4"; g.fillText("TODAY", 165, 720);
  g.strokeText("MEMORIES", 420, 720); g.fillStyle = "#8a6a1a"; g.fillText("MEMORIES", 420, 720);
  g.restore();
};
/** closed eyes with pupils darting underneath: the REM eye movement. t 0..1 = dart cycle. */
export const fxDartEyes = (p, t = 0) => {
  // EYES ONLY, no text: two closed-lid curves with blue pupils darting under
  // them. Drawn small (s 0.45 in story.js) and centred on the sleeper's eyes,
  // so it sits ON the face instead of floating above the head (sheet A defect).
  const g = p.g; g.save();
  const dx = 22 + Math.sin(t * Math.PI * 2) * 16;
  for (const cx of [210, 390]) {
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - 52, 498); g.quadraticCurveTo(cx, 468, cx + 52, 498); g.stroke();
    g.beginPath(); g.ellipse(cx + dx, 496, 17, 12, 0, 0, Math.PI * 2); g.fillStyle = '#3a8ad8'; g.fill();
  }
  g.strokeStyle = 'rgba(58,138,216,0.5)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(158, 540); g.quadraticCurveTo(300, 560, 442, 540); g.stroke();
  g.restore();
};
/** speaker with volume bars: k 0..1 = level. */
export const fxVolume = (p, k = 0.15) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  p.poly([[150, 420], [230, 420], [300, 340], [300, 620], [230, 540], [150, 540]], "#3f4a5a", 8);
  g.beginPath(); g.arc(240, 480, 46, 0, Math.PI * 2); g.fillStyle = "#e8e8e8"; g.fill(); g.lineWidth = 6; g.strokeStyle = "#241726"; g.stroke();
  for (let i = 0; i < 4; i++) {
    const h = 60 + i * 50, x = 350 + i * 42;
    g.fillStyle = i < k * 4 ? "#3f80d4" : "#d8d8d8";
    g.fillRect(x, 560 - h, 30, h);
    g.strokeStyle = "#241726"; g.lineWidth = 5; g.strokeRect(x, 560 - h, 30, h);
  }
  g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("SOUND", 300, 260); g.fillStyle = "#2b2b33"; g.fillText("SOUND", 300, 260);
  g.strokeText("TURNED DOWN", 300, 320); g.fillStyle = "#a32e2e"; g.fillText("TURNED DOWN", 300, 320);
  g.font = "900 36px Arial Black, Arial";
  g.strokeText("THE SCARY BIT,", 300, 700); g.fillStyle = "#2b2b33"; g.fillText("THE SCARY BIT,", 300, 700);
  g.strokeText("QUIETER", 300, 750); g.fillStyle = "#a32e2e"; g.fillText("QUIETER", 300, 750);
  g.restore();
};
/** replay screen: a scary face on a monitor, "REPLAY" — the dream replays a memory. */
export const fxScreen = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#1e2430", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  g.beginPath(); g.ellipse(300, 480, 130, 150, 0, 0, Math.PI * 2); g.fillStyle = "#3a2a5a"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#241726"; g.stroke();
  for (const s of [-1, 1]) {
    g.beginPath(); g.ellipse(300 + s * 55, 440, 22, 30, 0, 0, Math.PI * 2); g.fillStyle = "#ff5040"; g.fill();
  }
  g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.lineCap = "round";
  g.beginPath(); g.moveTo(250, 540); g.quadraticCurveTo(300, 570, 350, 540); g.stroke();
  g.beginPath(); g.moveTo(470, 220); g.lineTo(470, 280); g.lineTo(520, 250); g.closePath(); g.fillStyle = "#ffffff"; g.fill();
  g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("REPLAY", 300, 680); g.fillStyle = "#ffffff"; g.fillText("REPLAY", 300, 680);
  g.font = "900 32px Arial Black, Arial";
  g.strokeText("THE SCARY SCENE", 300, 740); g.fillStyle = "#ffe98a"; g.fillText("THE SCARY SCENE", 300, 740);
  g.restore();
};
/** open dream journal: blank pages, big red question mark. */
export const fxJournal = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  p.poly([[110, 340], [290, 340], [290, 640], [110, 640]], "#ffffff", 8);
  p.poly([[310, 340], [490, 340], [490, 640], [310, 640]], "#ffffff", 8);
  p.poly([[110, 340], [290, 340], [290, 640], [110, 640]], null, 5);
  p.poly([[310, 340], [490, 340], [490, 640], [310, 640]], null, 5);
  g.strokeStyle = "#c8c8d8"; g.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    g.beginPath(); g.moveTo(130, 400 + i * 40); g.lineTo(270, 400 + i * 40); g.stroke();
    g.beginPath(); g.moveTo(330, 400 + i * 40); g.lineTo(470, 400 + i * 40); g.stroke();
  }
  g.font = "900 120px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 10; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("?", 300, 490); g.fillStyle = "#a32e2e"; g.fillText("?", 300, 490);
  g.font = "900 40px Arial Black, Arial";
  g.strokeText("WHERE DID", 300, 260); g.fillStyle = "#2b2b33"; g.fillText("WHERE DID", 300, 260);
  g.strokeText("IT GO?", 300, 310); g.fillStyle = "#a32e2e"; g.fillText("IT GO?", 300, 310);
  g.font = "900 32px Arial Black, Arial";
  g.strokeText("THE DREAM JOURNAL", 300, 700); g.fillStyle = "#2b2b33"; g.fillText("THE DREAM JOURNAL", 300, 700);
  g.strokeText("STAYS BLANK", 300, 750); g.fillStyle = "#a32e2e"; g.fillText("STAYS BLANK", 300, 750);
  g.restore();
};
/** file cards falling into a filing box: "sleep files the day away". */
export const fxFiles = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  p.poly([[180, 620], [420, 620], [420, 740], [180, 740]], "#8a6a3a", 8);
  p.poly([[180, 620], [420, 620], [420, 740], [180, 740]], null, 5);
  const cards = [[170, 370, -0.2], [300, 340, 0.15], [400, 400, -0.1]];
  for (const [cx, cy, r] of cards) {
    g.save(); g.translate(cx, cy); g.rotate(r);
    g.fillStyle = "#ffffff"; g.fillRect(-55, -70, 110, 140);
    g.strokeStyle = "#241726"; g.lineWidth = 6; g.strokeRect(-55, -70, 110, 140);
    g.strokeStyle = "#3f80d4"; g.lineWidth = 5;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-40, -40 + i * 30); g.lineTo(40, -40 + i * 30); g.stroke(); }
    g.restore();
  }
  g.strokeStyle = "#a32e2e"; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(300, 480); g.lineTo(300, 590); g.stroke();
  g.beginPath(); g.moveTo(275, 565); g.lineTo(300, 595); g.lineTo(325, 565); g.stroke();
  g.font = "900 40px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("SLEEP FILES", 300, 240); g.fillStyle = "#2b2b33"; g.fillText("SLEEP FILES", 300, 240);
  g.strokeText("THE DAY AWAY", 300, 780); g.fillStyle = "#a32e2e"; g.fillText("THE DAY AWAY", 300, 780);
  g.restore();
};
