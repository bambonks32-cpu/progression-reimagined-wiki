(function () {
	"use strict";
	const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
	const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private window */ } } };
	const calm = matchMedia("(prefers-reduced-motion: reduce)");
	window.PR = { $, $$, calm, seen: [] };
	const here = new URL(".", document.currentScript.src).href;

	/** Loads a script of ours once. */
	const loaded = {};
	PR.load = name => loaded[name] || (loaded[name] = new Promise((ok, no) => {
		const s = document.createElement("script");
		s.src = here + name; s.onload = ok; s.onerror = no;
		document.head.append(s);
	}));
	/** Calls back with true or false as an element comes into view and leaves it. */
	const eyes = new IntersectionObserver(es => es.forEach(e => e.target.prSeen(e.isIntersecting)), { rootMargin: "120px" });
	PR.watch = (el, f) => { el.prSeen = f; eyes.observe(el); };

	addEventListener("DOMContentLoaded", () => {
		const root = document.documentElement, body = document.body, lang = body.dataset.lang;
		store.set("pr-lang", lang);

		// theme, language, menu
		$(".theme").onclick = () => {
			root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
			store.set("pr-theme", root.dataset.theme);
			dispatchEvent(new Event("pr-theme"));
		};
		$(".lang").onclick = e => { store.set("pr-lang", e.currentTarget.dataset.lang); if (location.hash) e.currentTarget.hash = location.hash; };
		const burger = $(".burger"), menu = on => { body.classList.toggle("menu-open", on); burger.setAttribute("aria-expanded", on); };
		burger.onclick = e => { e.stopPropagation(); menu(!body.classList.contains("menu-open")); };
		$("main").addEventListener("click", () => menu(false));
		$$(".side .toc a").forEach(a => a.addEventListener("click", () => menu(false)));
		const now = $(".side [aria-current]");
		if (now) { const s = $(".side"); s.scrollTop = now.offsetTop - s.clientHeight / 2; }

		// slots that turn through their items, all in step
		const turning = $$(".slot.cyc").map(s => $$(".inv", s));
		let beat = 0, held = false;
		if (turning.length) {
			setInterval(() => {
				if (held || document.hidden) return;
				beat++;
				for (const all of turning) all.forEach((e, k) => e.classList.toggle("on", k === beat % all.length));
			}, 1500);
			$$(".rt tr, .worn").forEach(m => { m.onmouseenter = () => held = true; m.onmouseleave = () => held = false; });
		}

		// the game's tooltip
		const tip = document.createElement("div");
		tip.id = "tip"; tip.setAttribute("aria-hidden", "true"); body.append(tip);
		const place = e => {
			const w = tip.offsetWidth, h = tip.offsetHeight;
			tip.style.transform = `translate(${Math.max(6, Math.min(innerWidth - w - 8, e.clientX + 16))}px,${e.clientY - h - 14 < 4 ? e.clientY + 20 : e.clientY - h - 14}px)`;
		};
		const text = t => { const s = document.createElement("span"); s.textContent = t; return s; };
		document.addEventListener("pointerover", e => {
			const t = e.target.closest && e.target.closest("[data-tip]");
			if (!t || e.pointerType === "touch") return tip.classList.remove("on");
			tip.replaceChildren(text(t.dataset.tip));
			if (t.dataset.id) { const s = document.createElement("small"); s.textContent = t.dataset.id; tip.append(s); }
			if (t.classList.contains("mc")) { const m = document.createElement("em"); m.textContent = "Minecraft Wiki"; tip.append(m); }
			place(e); tip.classList.add("on");
		});
		document.addEventListener("pointermove", e => { if (tip.classList.contains("on")) place(e); });
		document.addEventListener("pointerleave", () => tip.classList.remove("on"));

		// tabs
		$$(".tabbed").forEach(t => {
			const bs = $$(":scope > .tabs-b > button", t), ps = $$(":scope > .tabs-p > [role=tabpanel]", t);
			const pick = n => { bs.forEach((b, k) => { b.setAttribute("aria-selected", k === n); b.tabIndex = k === n ? 0 : -1; }); ps.forEach((p, k) => p.hidden = k !== n); };
			bs.forEach((b, k) => {
				b.onclick = () => pick(k);
				b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (k + d + bs.length) % bs.length; pick(n); bs[n].focus(); } };
			});
			pick(0);
		});

		// crafting trees: branches where there is room for them, an indented list where there is not
		for (const t of $$(".tr-v")) new ResizeObserver(() => { if (t.clientWidth) t.classList.toggle("chart", t.clientWidth >= t.dataset.cols * 116); }).observe(t);
		for (const t of $$(".tree")) {
			const all = $$(".tr-o", t), bs = $$(".tr-b button", t), pick = n => { all.forEach((o, k) => o.hidden = k !== n); bs.forEach((b, k) => b.setAttribute("aria-pressed", k === n)); };
			if (bs.length) { $(".tr-b", t).hidden = false; bs.forEach((b, k) => b.onclick = () => pick(k)); pick(0); }
		}

		// ids are copied with a click
		$$(".cp").forEach(c => c.onclick = () => navigator.clipboard && navigator.clipboard.writeText(c.textContent).then(() => { const was = c.textContent; c.textContent = lang === "es" ? "Copiado" : "Copied"; setTimeout(() => c.textContent = was, 900); }, () => { }));

		// a film or a frame of blocks, as wide as the text and small again
		$$(".grow").forEach(b => b.onclick = () => {
			const el = b.closest(".tabbed.right") || b.closest(".right"), on = el.classList.toggle("big");
			$$(".grow", el).forEach(x => x.setAttribute("aria-pressed", on));
			if (el.getBoundingClientRect().top < 70) el.scrollIntoView();
		});

		// screenshots, large
		$$(".zoom").forEach(a => a.onclick = e => {
			e.preventDefault();
			const d = document.createElement("dialog"), i = document.createElement("img"), p = document.createElement("p");
			d.id = "box"; i.src = a.href; i.alt = $("img", a).alt; p.textContent = i.alt;
			const w = document.createElement("div"); w.append(i, p); d.append(w);
			d.onclick = () => d.close(); d.onclose = () => d.remove();
			body.append(d); d.showModal();
		});

		// contents: where the reader is
		const links = new Map($$(".toc a").map(a => [a.hash.slice(1), a])), heads = $$("article h2[id], article h3[id]");
		if (links.size && heads.length) {
			const mark = () => {
				let at = heads[0];
				for (const h of heads) if (h.getBoundingClientRect().top < 140) at = h;
				links.forEach((a, id) => a.classList.toggle("now", id === at.id));
			};
			addEventListener("scroll", () => requestAnimationFrame(mark), { passive: true });
			mark();
		}

		// a table wider than the page fades at its right edge until it is scrolled to its end
		for (const t of $$(".scroll")) {
			const more = () => t.classList.toggle("more", t.scrollWidth - t.clientWidth - t.scrollLeft > 4);
			t.addEventListener("scroll", more, { passive: true });
			new ResizeObserver(more).observe(t);
		}

		search(lang);
		addEventListener("load", () => setTimeout(() => root.classList.add("set"), 300));
		if (window.PR.start) PR.start();
	});

	function search(lang) {
		const input = $(".find input"), hits = $(".hits");
		const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
		let index = null, sel = -1;
		const ready = () => PR.load("search-" + lang + ".js").then(() => {
			index = index || PR_SEARCH.map(r => ({ r, t: plain(r[0]), w: plain(r[5]), s: plain(r[4]), h: r[6].map(x => [plain(x[0]), x]) }));
		});
		const show = () => {
			const q = plain(input.value.trim());
			hits.replaceChildren(); sel = -1;
			if (!q || !index) { hits.hidden = true; return; }
			const words = q.split(/\s+/), found = [];
			for (const p of index) {
				let score = 0, head = null;
				for (const w of words) {
					let s = p.t === w ? 120 : p.t.startsWith(w) ? 90 : p.t.includes(" " + w) ? 75 : p.t.includes(w) ? 55 : 0;
					if (p.w.includes(w)) s = Math.max(s, (" " + p.w).includes(" " + w) ? 48 : 34);
					for (const [t, x] of p.h) if (t.includes(w)) { if (s < 40) { s = Math.max(s, 30); head = x; } }
					if (p.s.includes(w)) s = Math.max(s, 18);
					if (!s) { score = 0; break; }
					score += s;
				}
				if (score) found.push([score, p.r, head]);
			}
			found.sort((a, b) => b[0] - a[0] || a[1][0].localeCompare(b[1][0]));
			for (const [, r, head] of found.slice(0, 9)) {
				const a = document.createElement("a"), i = document.createElement("i"), b = document.createElement("strong"), c = document.createElement("em"), s = document.createElement("small");
				a.href = r[1] + (head ? "#" + head[1] : "");
				i.className = "ic i" + r[3][0]; i.style.setProperty("--x", r[3][1]); i.style.setProperty("--y", r[3][2]);
				b.textContent = r[0] + (head ? " › " + head[0] : ""); c.textContent = r[2]; s.textContent = r[4].replace(/\{\{\w+\|([^}|]*)[^}]*\}\}/g, "$1");
				a.append(i, b, c, s); hits.append(a);
			}
			if (!found.length) { const p = document.createElement("p"); p.textContent = input.dataset.none; hits.append(p); }
			hits.hidden = false; move(0);
		};
		const move = n => { const all = $$("a", hits); if (!all.length) return; sel = (n + all.length) % all.length; all.forEach((a, k) => a.classList.toggle("sel", k === sel)); all[sel].scrollIntoView({ block: "nearest" }); };
		input.addEventListener("focus", () => ready().then(show));
		input.addEventListener("input", () => ready().then(show));
		input.addEventListener("keydown", e => {
			if (e.key === "ArrowDown") { e.preventDefault(); move(sel + 1); } else if (e.key === "ArrowUp") { e.preventDefault(); move(sel - 1); }
			else if (e.key === "Enter") { const a = $$("a", hits)[sel]; if (a) a.click(); } else if (e.key === "Escape") { hits.hidden = true; input.blur(); }
		});
		document.addEventListener("click", e => { if (!e.target.closest(".find")) hits.hidden = true; });
		document.addEventListener("keydown", e => { if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); input.focus(); } });
	}
})();

/* The 3D pictures: blocks, mobs and whole frames, drawn by one small WebGL renderer into every picture of the page. */
(function () {
	"use strict";
	const { $, $$, calm } = PR;
	let gl, prog, loc, sheet, M, views = [], running = false, last = 0;

	const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
	const shift = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
	const rotX = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
	const rotY = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
	const lens = (fov, aspect, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };

	function start() {
		if (gl !== undefined) return !!gl;
		const c = document.createElement("canvas");
		c.width = c.height = 512;
		gl = c.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true }) || null;
		if (!gl) return false;
		const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
		prog = gl.createProgram();
		gl.attachShader(prog, shader(gl.VERTEX_SHADER, "attribute vec3 p;attribute vec2 u;attribute vec4 c;attribute vec4 e;uniform mat4 m;varying vec2 v;varying vec4 k;varying vec4 q;void main(){gl_Position=m*vec4(p,1.);v=u;k=c;q=e;}"));
		gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nuniform sampler2D t;uniform float flatly;uniform vec2 o;varying vec2 v;varying vec4 k;varying vec4 q;void main(){vec4 x=mix(texture2D(t,clamp(v,q.xy,q.zw)+o),vec4(1.),flatly);if(x.a<.05)discard;float a=x.a*k.a;gl_FragColor=vec4(x.rgb*k.rgb*a,a);}"));
		gl.linkProgram(prog); gl.useProgram(prog);
		loc = { p: gl.getAttribLocation(prog, "p"), u: gl.getAttribLocation(prog, "u"), c: gl.getAttribLocation(prog, "c"), e: gl.getAttribLocation(prog, "e"), m: gl.getUniformLocation(prog, "m"), o: gl.getUniformLocation(prog, "o"), flat: gl.getUniformLocation(prog, "flatly") };
		gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
		gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		c.addEventListener("webglcontextlost", e => { e.preventDefault(); gl = null; });
		return true;
	}

	const ready = () => PR.load(document.body.dataset.models || "models.js").then(() => {
		if (sheet) return sheet;
		M = window.PR_MODELS;
		return sheet = new Promise(ok => {
			const i = new Image();
			i.onload = () => {
				gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
				gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
				gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
				for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
				ok();
			};
			i.src = M.atlas;
		});
	});

	/** The faces of blocks as triangles, sorted into solid, one group for each animated texture, and see-through. */
	const NEXT = [[0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [-1, 0, 0], [1, 0, 0]];
	/** How the game lights whatever is no block (light.glsl): two lamps over the world, north and south, 0.6 of each and 0.4 for all. */
	const LAMP = [.2, 1, .7].map(v => v / Math.hypot(.2, 1, .7));
	const lamps = n => { const a = LAMP[0] * n[0] + LAMP[1] * n[1], b = LAMP[2] * n[2]; return Math.min(1, .4 + .6 * (Math.max(0, a - b) + Math.max(0, b + LAMP[1] * n[1] - LAMP[0] * n[0]))); };
	/** How it shades a block's faces (CardinalLighting): top 1, north and south 0.8, east and west 0.6, bottom 0.5. */
	const sides = n => n[0] * n[0] * .6 + n[1] * n[1] * (n[1] > 0 ? 1 : .5) + n[2] * n[2] * .8;
	/** Its soft shadow where blocks meet (BlockModelLighter): each corner the mean of the four places around it, 0.2 for a full block. */
	function corner(at, x, y, z, n, p) {
		const k = n.findIndex(v => Math.abs(v) > .99);
		if (k < 0) return 1;
		const out = n[k] > 0 ? p[k] > .999 : p[k] < .001, d = [0, 0, 0], a = (k + 1) % 3, b = (k + 2) % 3;
		if (out) d[k] = Math.sign(n[k]);
		const dark = (u, v) => { const q = [x + d[0], y + d[1], z + d[2]]; q[a] += u; q[b] += v; const id = at.get(q.join()); return id && M.blocks[id].o ? .2 : 1; };
		const near = (u, v) => { const s = dark(u, 0), t = dark(0, v); return ((out ? dark(0, 0) : 1) + s + t + (s < 1 && t < 1 ? .2 : dark(u, v))) / 4; };
		const i = p[a], j = p[b];
		return near(-1, -1) * (1 - i) * (1 - j) + near(1, -1) * i * (1 - j) + near(-1, 1) * (1 - i) * j + near(1, 1) * i * j;
	}
	const upload = (v, old) => { const b = old || gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), old === undefined ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW); return b; };
	const groupOf = (groups, flags, anim) => { const key = (flags & 2 ? "z" : "a") + anim; return groups.get(key) || groups.set(key, { anim, soft: !!(flags & 2), v: [] }).get(key); };
	/** One face as two triangles: its corners in blocks, its place in the sheet, its colour at each corner. */
	function put(v, p, u, tint, l) {
		const t = tint < 0 ? [1, 1, 1] : [(tint >> 16 & 255) / 255, (tint >> 8 & 255) / 255, (tint & 255) / 255];
		// never past the face's own place in the sheet, whose neighbours would show at its edges
		const U = [u[0], u[2], u[4], u[6]], V = [u[1], u[3], u[5], u[7]], e = [(Math.min(...U) + .02) / M.w, (Math.min(...V) + .02) / M.h, (Math.max(...U) - .02) / M.w, (Math.max(...V) - .02) / M.h];
		// split between its two lighter corners (as Sodium does), so that a dark corner stays in its corner
		for (const k of l[0] + l[2] < l[1] + l[3] - .001 ? [1, 2, 3, 1, 3, 0] : [0, 1, 2, 0, 2, 3])
			v.push(p[k][0], p[k][1], p[k][2], U[k] / M.w, V[k] / M.h, t[0] * l[k], t[1] * l[k], t[2] * l[k], 1, ...e);
	}
	function mesh(blocks, lit) {
		const groups = new Map(), at = new Map(blocks.map(b => [b[0] + "," + b[1] + "," + b[2], b[3]]));
		for (const [x, y, z, id] of blocks) {
			const dim = lit && lit !== id.split("[")[0] ? .28 : 1;
			for (const [p, u, n, flags, tint, cull, anim] of M.blocks[id].f) {
				if (cull >= 0 && blocks.length > 1) {
					const d = NEXT[cull], other = at.get((x + d[0]) + "," + (y + d[1]) + "," + (z + d[2]));
					if (other && (M.blocks[other].o || other === id && flags & 2)) continue;
				}
				const l = (flags & 1 ? 1 : M.blocks[id].e ? lamps(n) : flags & 4 ? 1 : sides(n)) * dim, ps = [0, 1, 2, 3].map(k => [p[k * 3] / 16, p[k * 3 + 1] / 16, p[k * 3 + 2] / 16]);
				put(groupOf(groups, flags, anim).v, ps.map(q => [q[0] + x, q[1] + y, q[2] + z]), u, tint, ps.map(q => blocks.length > 1 && !(flags & 1) ? l * corner(at, x, y, z, n, q) : l));
			}
		}
		return [...groups.values()].sort((a, b) => a.soft - b.soft).map(g => ({ b: upload(g.v), n: g.v.length / 13, soft: g.soft, anim: g.anim }));
	}
	function floor(w, d) {
		const v = [], line = (x, z, X, Z, a, b) => v.push(x, 0, z, 0, 0, .55, .5, .7, a, 0, 0, 0, 0, X, 0, Z, 0, 0, .55, .5, .7, b, 0, 0, 0, 0), out = 2;
		for (let x = 0; x <= w; x++) { line(x, 0, x, d, .5, .5); line(x, -out, x, 0, 0, .5); line(x, d, x, d + out, .5, 0); }
		for (let z = 0; z <= d; z++) { line(0, z, w, z, .5, .5); line(-out, z, 0, z, 0, .5); line(w, z, w + out, z, .5, 0); }
		return { b: upload(v), n: v.length / 13, lines: true };
	}
	const free = m => m && m.forEach(g => gl.deleteBuffer(g.b));

	class View {
		constructor(canvas, blocks, opt) {
			Object.assign(this, { canvas, blocks, yaw: Math.PI * .25, pitch: .52, spin: 0, seen: false, fresh: true, ...opt });
			this.ctx = canvas.getContext("2d");
			this.anim = blocks.some(b => M.blocks[b[3]].f.some(f => f[6] >= 0));
			this.shape();
			const el = opt.host || canvas;
			let from = null;
			el.addEventListener("pointerdown", e => { from = [e.clientX, e.clientY, this.yaw, this.pitch]; this.held = true; el.setPointerCapture(e.pointerId); if (opt.used) opt.used(); });
			el.addEventListener("pointermove", e => { if (from) { this.yaw = from[2] + (e.clientX - from[0]) * .011; this.pitch = Math.max(-1.2, Math.min(1.5, from[3] + (this.level && e.pointerType === "touch" ? 0 : e.clientY - from[1]) * .008)); this.fresh = true; } });  // level: a finger turns it sideways only
			for (const k of ["pointerup", "pointercancel"]) el.addEventListener(k, () => { from = null; this.held = false; });
			el.addEventListener("keydown", e => { const d = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (d) { e.preventDefault(); this.yaw += d[0]; this.pitch = Math.max(-1.2, Math.min(1.5, this.pitch + d[1])); this.fresh = true; } });
			el.addEventListener("pointerenter", () => this.over = true);
			el.addEventListener("pointerleave", () => this.over = false);
			new ResizeObserver(() => { this.fresh = true; go(); }).observe(canvas);
			PR.watch(canvas, on => { this.seen = on; if (on) { this.fresh = true; go(); } });
			views.push(this);
		}
		shape(shown, lit) {
			free(this.mesh);
			const bs = shown || this.blocks;
			this.mesh = mesh(bs, lit);
			if (this.grid) this.mesh.unshift(floor(this.size[0], this.size[2]));
			this.fresh = true;
		}
		draw(t) {
			const r = Math.min(devicePixelRatio || 1, 2), w = Math.round(this.canvas.clientWidth * r), h = Math.round(this.canvas.clientHeight * r);
			if (!w || !h) return;
			if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
			const g = gl.canvas;
			if (g.width < w || g.height < h) { g.width = Math.max(g.width, w); g.height = Math.max(g.height, h); }
			gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
			const fov = .42, R = this.radius, dist = this.fit ? Math.max(this.fit[1], this.fit[0] * h / w) / Math.tan(fov / 2) * 1.08 + this.fit[0] * .7 : R / Math.sin(fov / 2) / Math.min(1, w / h);
			const m = mul(mul(mul(mul(lens(fov, w / h, Math.max(.05, dist - R * 3), dist + R * 3), shift(0, 0, -dist)), rotX(this.pitch)), rotY(this.yaw)), shift(-this.mid[0], -this.mid[1], -this.mid[2]));
			gl.uniformMatrix4fv(loc.m, false, m);
			for (const k of this.mesh) {
				gl.bindBuffer(gl.ARRAY_BUFFER, k.b);
				for (const [a, n, o] of [[loc.p, 3, 0], [loc.u, 2, 12], [loc.c, 4, 20], [loc.e, 4, 36]]) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, 52, o); }
				gl.uniform1f(loc.flat, k.lines ? 1 : 0);
				let dv = 0;
				if (k.anim >= 0) {
					const a = M.anims[k.anim], all = a.t.reduce((x, y) => x + y, 0);
					let at = calm.matches ? 0 : t / 50 % all, f = 0;
					while (at >= a.t[f]) at -= a.t[f++];
					dv = a.f[f] * a.h / M.h;
				}
				gl.uniform2f(loc.o, 0, dv);
				gl.depthMask(!k.soft && !k.lines);
				gl.drawArrays(k.lines ? gl.LINES : gl.TRIANGLES, 0, k.n);
			}
			gl.depthMask(true);
			this.ctx.clearRect(0, 0, w, h);
			this.ctx.drawImage(g, 0, g.height - h, w, h, 0, 0, w, h);
			if (this.first) { this.first(); this.first = null; }  // the flat icon in its place goes once there is a picture
		}
	}

	/** The player with something on. Its parts turn as the game turns them; the wings ease 0.3 of the way a tick. */
	const RAD = Math.PI / 180, SPAN = [0, 1, 2, 3, 4];  // the state: the wings' three angles, crouching, flying
	class Figure extends View {
		constructor(canvas, items, opt) {
			super(canvas, [], { items, pose: "folded", yaw: opt.back ? .55 : Math.PI + .55, pitch: .14, slow: 0, fast: 0, clock: 0, age: 0, flap: [], radius: 2, ...opt });
			this.set(items, this.pose, true);
		}
		shape() { }
		aim(pose) { const p = M.worn.poses[pose]; return [p.w[0] * RAD, p.w[2] * RAD, -p.w[1] * RAD, p.crouch || 0, p.fly || 0]; }
		set(items, pose, now) {
			this.items = items; this.pose = pose; this.faces = [M.worn.skin, ...items.map(i => M.worn.items[i].f)].flat();
			this.arms = items.filter(i => M.worn.items[i].arm).map(i => [M.worn.items[i].slot, M.worn.items[i].arm]);
			this.flap = now || calm.matches ? [] : (M.worn.poses[pose].flap || []).map(f => [f[0] * RAD, f[2] * RAD, -f[1] * RAD]);
			const lo = [9, 9, 9], hi = [-9, -9, -9], want = this.aim(pose);
			this.posed(want, 0, ps => ps.forEach(p => p.forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); })));
			this.goal = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, Math.hypot(hi[0] - lo[0], hi[2] - lo[2]) / 2, (hi[1] - lo[1]) / 2];
			if (now || calm.matches) { this.now = want; this.was = want; this.cam = this.goal; }
			this.still = false;
		}
		/** Calls back with every face's corners and normal, in blocks, the feet at 0 and the face to the north. */
		posed(s, age, each) {
			const sway = Math.cos(age * .09) * .05 + .05, nod = Math.sin(age * .067) * .05, c = s[3], arm = (k, x, y) => { const a = this.arms.find(a => a[0] === k); return a ? a[1] : [x, y]; };
			const [rx, ry] = arm("right_arm", 0, 0), [lx, ly] = arm("left_arm", 0, 0);
			// head, body, arms, legs, wings: turns about x, y, z, then what crouching moves (HumanoidModel.setupAnim, ElytraModel.setupAnim)
			const turns = [[-Math.PI / 4 * s[4], 0, 0, 4.2 * c, 0], [.5 * c, 0, 0, 3.2 * c, 0], [rx + nod + .4 * c, ry, sway, 3.2 * c, 0], [lx - nod + .4 * c, ly, -sway, 3.2 * c, 0],
				[0, .005, .005, 0, 4 * c], [0, -.005, -.005, 0, 4 * c], [s[0], s[1], s[2], 3 * c, 0], [s[0], -s[1], -s[2], 3 * c, 0]];
			const mats = turns.map(([x, y, z, dy, dz], k) => {
				const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z), o = M.worn.parts[k];
				return [cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx, o[0] / 16, sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx, (o[1] + dy) / 16, -sy, cy * sx, cy * cx, (o[2] + dz) / 16];
			});
			const f = -Math.PI / 2 * s[4], cf = Math.cos(f), sf = Math.sin(f), lie = v => [v[0], v[1] * cf - v[2] * sf, v[1] * sf + v[2] * cf];
			for (const face of this.faces) {
				const m = mats[face[7]], p = face[0], n = face[2];
				const at = (x, y, z, w) => [m[0] * x + m[1] * y + m[2] * z + m[3] * w, m[4] * x + m[5] * y + m[6] * z + m[7] * w, m[8] * x + m[9] * y + m[10] * z + m[11] * w];
				const ps = [0, 3, 6, 9].map(k => { const q = at(p[k] / 16, p[k + 1] / 16, p[k + 2] / 16, 1); return lie([-q[0] * .9375, (1.501 - q[1]) * .9375 - c * .125, q[2] * .9375]); });
				const w = at(n[0], n[1], n[2], 0);
				each(ps, face, lie([-w[0], -w[1], w[2]]));
			}
		}
		live(dt) {
			if (calm.matches) { if (this.still) return; this.now = this.was = this.aim(this.pose); this.cam = this.goal; this.clock = this.age = 0; this.still = true; }
			else for (this.clock += dt; this.clock >= 50; this.clock -= 50) {
				const want = this.aim(this.pose), jump = this.flap.shift();
				this.was = this.now; this.age++;
				this.now = SPAN.map(k => jump && k < 3 ? jump[k] : this.was[k] + (want[k] - this.was[k]) * .3);
				this.cam = this.cam.map((v, k) => v + (this.goal[k] - v) * .22);
			}
			const q = this.clock / 50, groups = new Map();
			this.posed(SPAN.map(k => this.was[k] + (this.now[k] - this.was[k]) * q), calm.matches ? 17.5 : this.age + q, (ps, f, n) => { const l = f[3] & 1 ? 1 : lamps(n); put(groupOf(groups, f[3], f[6]).v, ps, f[1], f[4], [l, l, l, l]); });
			const old = this.mesh || [];
			this.mesh = [...groups.values()].sort((a, b) => a.soft - b.soft).map((g, k) => ({ b: upload(g.v, old[k] ? old[k].b : null), n: g.v.length / 13, soft: g.soft, anim: g.anim }));
			old.slice(this.mesh.length).forEach(g => gl.deleteBuffer(g.b));
			this.mid = this.cam.slice(0, 3); this.fit = this.cam.slice(3); this.radius = Math.hypot(...this.fit);
			this.fresh = true;
		}
	}

	function go() { if (!running && gl) { running = true; requestAnimationFrame(frame); } }
	function frame(t) {
		const dt = Math.min(80, t - last);
		if (dt < 15) return requestAnimationFrame(frame);
		last = t;
		let busy = false;
		for (const v of views) {
			if (!v.seen || !gl) continue;
			const want = v.held || calm.matches ? 0 : v.over ? v.fast : v.slow;
			v.spin += (want - v.spin) * .08;
			if (Math.abs(v.spin) > 1e-5) { v.yaw += v.spin * dt; v.fresh = true; }
			if (v.held) v.turning = v.tilt = 0;
			if (v.tilt) { v.pitch += (v.tilt - v.pitch) * (calm.matches ? 1 : Math.min(1, dt * .009)); v.fresh = true; if (Math.abs(v.tilt - v.pitch) < .003) v.tilt = 0; }
			if (v.turning) { const d = calm.matches || Math.abs(v.turning) < .01 ? v.turning : v.turning * Math.min(1, dt * .009); v.yaw += d; v.turning -= d; v.fresh = true; }
			if (v.live) v.live(dt);
			if (v.fresh || v.anim && !calm.matches) { v.draw(t); v.fresh = false; }
			busy = true;
		}
		if (busy && !document.hidden) requestAnimationFrame(frame); else running = false;
	}
	document.addEventListener("visibilitychange", () => { if (!document.hidden) go(); });

	function bounds(blocks) {
		const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
		for (const [x, y, z, id] of blocks) for (const [p] of M.blocks[id].f) for (let k = 0; k < 12; k++) { const v = p[k] / 16 + [x, y, z][k % 3]; lo[k % 3] = Math.min(lo[k % 3], v); hi[k % 3] = Math.max(hi[k % 3], v); }
		return { mid: lo.map((l, k) => (l + hi[k]) / 2), radius: Math.max(.5, Math.hypot(...lo.map((l, k) => hi[k] - l)) / 2), size: hi };
	}

	PR.start = () => {
		const singles = $$(".view3"), frames = $$(".struct"), figures = $$(".worn");
		if (singles.length + frames.length + figures.length && start()) {
			const once = (el, f) => PR.watch(el, on => { if (on) { PR.watch(el, () => { }); ready().then(f); } });
			for (const el of singles) once(el, () => {
				const blocks = el.dataset.structure ? M.structures[el.dataset.structure].map(b => b.slice(0, 4)) : M.blocks[el.dataset.model] && [[0, 0, 0, el.dataset.model]];
				if (!blocks) return;
				const c = document.createElement("canvas"), quiet = el.closest(".r3"), b = bounds(blocks);
				el.append(c);
				new View(c, blocks, { first: () => el.classList.add("live"), host: el, ...b, radius: b.radius * (el.dataset.structure ? .82 : 1.04), slow: quiet ? 0 : .00042, fast: .0011 });
			});
			for (const el of figures) once(el, () => {
				const c = $("canvas", el), poses = $$("[data-pose]", el), shows = $$("[data-show]", el);
				const v = new Figure(c, el.dataset.worn.split(","), { first: () => el.classList.add("live"), back: poses.length > 0, level: true });
				const pick = (all, f) => all.forEach(x => x.onclick = () => { all.forEach(y => y.setAttribute("aria-pressed", x === y)); f(x); go(); });
				pick(shows, b => v.set(b.dataset.show.split(","), v.pose));
				pick(poses, b => { v.set(v.items, b.dataset.pose); v.tilt = b.dataset.pose === "glide" ? .8 : .14; });  // a glider is seen from above
				$(".turn", el).onclick = () => { v.turning = (v.turning || 0) + Math.PI; go(); };
				el.prView = v;
			});
			for (const el of frames) once(el, () => {
				const all = M.structures[el.dataset.structure], c = $("canvas", el), blocks = all.map(b => b.slice(0, 4)), b = bounds(blocks), range = $("input", el), out = $("output", el);
				const v = new View(c, blocks, { ...b, radius: Math.max(b.radius * .86, (b.size[1] - b.mid[1]) * 1.25), grid: true, slow: .00016, fast: 0, used: () => el.classList.add("used") });
				const word = out.textContent, layer = document.body.dataset.lang === "es" ? "Capa " : "Layer ";
				let lit = null;
				const show = () => { const n = +range.value; out.textContent = n >= +range.max ? word : n ? layer + n + " / " + range.max : "0"; v.shape(blocks.filter(p => p[1] < n), lit); go(); };
				range.oninput = show;
				$$("li", el).forEach(li => {
					const i = $("[data-id]", li);
					if (!i) return;
					li.addEventListener("pointerenter", () => { lit = i.dataset.id; show(); });
					li.addEventListener("pointerleave", () => { lit = null; show(); });
				});
			});
		}
	};
})();

/** Recordings of the game: a film loads and plays only while it can be seen, and what happens in it stands under it in time with it. */
addEventListener("DOMContentLoaded", () => {
	"use strict";
	const { $, $$, calm } = PR, films = $$(".film").filter(el => $("video", el));  // one still to come has only its frame
	const thrifty = () => calm.matches || (navigator.connection || {}).saveData;
	for (const el of films) {
		const v = $("video", el), button = $(".pp", el), steps = $$(".now li", el), at = steps.map(s => +s.dataset.t);
		let shown = false, stopped = thrifty(), now = -1;  // stopped: the reader pressed pause, or wants no moving pictures
		v.controls = false; button.hidden = false;
		el.classList.add("js"); el.classList.toggle("still", stopped);
		const mark = () => {
			let k = 0;
			while (k + 1 < at.length && at[k + 1] <= v.currentTime + .02) k++;
			if (k !== now && at.length) { now = k; steps.forEach((s, i) => s.classList.toggle("on", i === k)); }
		};
		const follow = () => { mark(); if (!v.paused) requestAnimationFrame(follow); };
		const look = () => { el.classList.toggle("off", v.paused); button.setAttribute("aria-pressed", !v.paused); };
		const run = () => {
			if (shown && !stopped && !document.hidden) v.play().catch(() => { if (v.paused) look(); });  // a phone that saves power says no: the button is there
			else v.pause();
		};
		v.onplay = () => { look(); follow(); };
		v.onpause = v.onseeked = () => { look(); mark(); };
		v.onerror = look;
		button.onclick = v.onclick = () => { stopped = !v.paused; if (!stopped) { shown = true; el.classList.remove("still"); } run(); };
		new IntersectionObserver(es => { shown = es[es.length - 1].isIntersecting; run(); }, { threshold: .3 }).observe(v);
		document.addEventListener("visibilitychange", run);
		calm.addEventListener("change", () => { stopped = thrifty(); el.classList.toggle("still", stopped); run(); });
		mark(); look();
	}
});

/* The entries (machinery/entries.py): their menu, one file for all of them, and the index's filter. */
(function () {
	"use strict";
	const { $, $$ } = PR;
	const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

	addEventListener("DOMContentLoaded", () => {
		const side = $("#side");
		if (side && !side.children.length) PR.load("side-" + document.body.dataset.lang + ".js").then(() => { side.innerHTML = PR_SIDE; });

		const field = $(".ai-f input");
		if (!field) return;
		const parts = $$("section.ai").map(s => ({ s, grids: $$(".ai-g", s).map(g => ({ g, h: g.previousElementSibling, all: [...g.children].map(a => [a, plain(a.textContent + " " + a.dataset.k)]) })) }));
		const none = $(".ai-n");
		const show = () => {
			const words = plain(field.value.trim()).split(/\s+/).filter(Boolean);
			let any = false;
			for (const p of parts) {
				let here = false;
				for (const { g, h, all } of p.grids) {
					let n = 0;
					for (const [a, t] of all) if (!(a.hidden = !words.every(w => t.includes(w)))) n++;
					g.hidden = h.hidden = !n;
					here = here || n > 0;
				}
				p.s.hidden = !here;
				any = any || here;
			}
			none.hidden = any;
		};
		field.addEventListener("input", show);
		field.addEventListener("keydown", e => { if (e.key === "Escape") { field.value = ""; show(); } });
		if (field.value) show();
	});
})();
