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

/* Accounts: the ones made in the game. Signing in, the password, the skin with its eyes, and comments under the pages. */
(function () {
	"use strict";
	const { $ } = PR;
	const WORDS = {
		en: {
			login: "Log in", account: "Account", name: "Player name", password: "Password", wrong: "Wrong name or password. Both are the ones you use in the game.", away: "The accounts do not answer right now. Try again in a moment.", out: "Log out", wait: "One moment…",
			change: "Change password", now: "Current password", fresh: "New password", again: "The same again", short: "It needs at least 6 characters.", differ: "The two are not the same.", changed: "Password changed. The game asks for it once on each PC.",
			skin: "Skin", pick: "Choose a file", drop: "or drop it here: a PNG of 64×64 or 64×32", bad: "That is no skin: it has to be a PNG of 64×64 or 64×32, no larger than 32 KB.", arms: "Arms", classic: "Classic, 4 wide", slim: "Slim, 3 wide",
			face: "Eyes and mouth", left: "Left eye", right: "Right eye", mouth: "Mouth", lid: "Eyelid colour", size: "Eye size", outer: "They are on the outer layer", none: "This skin has no eyes or face", nomouth: "No mouth",
			how: "Click the top left pixel of each eye on the face, as you see it here.", todo: "Still to place:", save: "Save skin", saved: "Saved. The game shows it within a minute.", remove: "Take it off", removed: "Taken off.", preview: "In the game",
			comments: "Comments", first: "No comments yet.", write: "Write a comment", send: "Send", tosend: "Log in to comment", del: "Delete", sure: "Delete it?", muted: "This account may not comment.", many: "Ten comments an hour at most.", failed: "It could not be sent.",
			intro: "Use the name and password you have in the game.", likegame: "as in the game", see: "Show", hide: "Hide", close: "Close", mail: "Write your player name, not an e-mail address.",
			newq: "First time here?", newa: "Accounts are made in the game, not here. Join the server once and choose a password; then come back and log in with it.",
			lostq: "Forgot your password?", losta: "Ask whoever runs the server for a code. In the game, press Forgot it on the login screen and type the code."
		},
		es: {
			login: "Entrar", account: "Cuenta", name: "Nombre de jugador", password: "Contraseña", wrong: "Nombre o contraseña incorrectos. Son los mismos que usas en el juego.", away: "Las cuentas no responden ahora. Prueba en un momento.", out: "Salir", wait: "Un momento…",
			change: "Cambiar contraseña", now: "Contraseña actual", fresh: "Contraseña nueva", again: "La misma otra vez", short: "Necesita al menos 6 caracteres.", differ: "No son iguales.", changed: "Contraseña cambiada. El juego la pide una vez en cada PC.",
			skin: "Skin", pick: "Elegir archivo", drop: "o suéltalo aquí: un PNG de 64×64 o 64×32", bad: "Eso no es una skin: tiene que ser un PNG de 64×64 o 64×32, de 32 KB como máximo.", arms: "Brazos", classic: "Clásicos, 4 de ancho", slim: "Finos, 3 de ancho",
			face: "Ojos y boca", left: "Ojo izquierdo", right: "Ojo derecho", mouth: "Boca", lid: "Color del párpado", size: "Tamaño del ojo", outer: "Están en la capa exterior", none: "Esta skin no tiene ojos ni cara", nomouth: "Sin boca",
			how: "Haz clic en el píxel de arriba a la izquierda de cada ojo, tal como lo ves aquí.", todo: "Falta colocar:", save: "Guardar skin", saved: "Guardada. El juego la muestra en menos de un minuto.", remove: "Quitarla", removed: "Quitada.", preview: "En el juego",
			comments: "Comentarios", first: "Aún no hay comentarios.", write: "Escribe un comentario", send: "Enviar", tosend: "Entra para comentar", del: "Borrar", sure: "¿Borrarlo?", muted: "Esta cuenta no puede comentar.", many: "Diez comentarios por hora como máximo.", failed: "No se pudo enviar.",
			intro: "Usa el nombre y la contraseña que tienes en el juego.", likegame: "como en el juego", see: "Ver", hide: "Ocultar", close: "Cerrar", mail: "Escribe tu nombre de jugador, no un correo.",
			newq: "¿Es tu primera vez?", newa: "Las cuentas se crean en el juego, no aquí. Entra una vez al servidor y elige una contraseña; luego vuelve y entra con ella.",
			lostq: "¿Olvidaste la contraseña?", losta: "Pide un código a quien lleva el servidor. En el juego, pulsa La olvidé en la pantalla de entrada y escribe el código."
		}
	};

	/** An element with its attributes and children; text is always text, never markup. */
	const el = (tag, has, ...kids) => {
		const e = document.createElement(tag);
		for (const [k, v] of Object.entries(has || {})) k.startsWith("on") ? e.addEventListener(k.slice(2), v) : k in e && k !== "list" ? e[k] = v : e.setAttribute(k, v);
		e.append(...kids.filter(k => k !== null && k !== undefined));
		return e;
	};

	addEventListener("DOMContentLoaded", () => {
		const body = document.body, { base: url, key, lang, page } = body.dataset;
		if (!url || !key) return;
		const W = WORDS[lang] || WORDS.en, DOMAIN = "players.progression.invalid";

		// ---- the database ------------------------------------------------------------------------------------------------
		let me = null;
		try { me = JSON.parse(localStorage.getItem("pr-account")); } catch (e) { /* private window */ }
		const keep = s => { me = s; try { s ? localStorage.setItem("pr-account", JSON.stringify(s)) : localStorage.removeItem("pr-account"); } catch (e) { /* private window */ } };
		const ask = async (method, path, send, more) => {
			const head = Object.assign({ apikey: key }, more);
			if (send && !(send instanceof Blob)) { head["Content-Type"] = "application/json"; send = JSON.stringify(send); }
			let r;
			try { r = await fetch(url + path, { method, headers: head, body: send }); } catch (e) { throw new Error("away"); }
			const text = await r.text();
			let said = null;
			try { said = text ? JSON.parse(text) : null; } catch (e) { /* no answer worth reading */ }
			if (!r.ok) throw Object.assign(new Error(r.status >= 500 || r.status === 429 ? "away" : (said && (said.error_code || said.message || said.msg)) || "refused"), { status: r.status });
			return said;
		};
		const enter = async (name, password) => {
			const s = await ask("POST", "/auth/v1/token?grant_type=password", { email: name.toLowerCase() + "@" + DOMAIN, password });
			return { access: s.access_token, refresh: s.refresh_token, until: Date.now() + (s.expires_in - 60) * 1000, id: s.user.id, name: me && me.id === s.user.id ? me.name : name };
		};
		let fresh = null;
		/** A pass that is still good; the session goes when the database no longer knows it. */
		const pass = async () => {
			if (!me) throw new Error("out");
			if (Date.now() > me.until) {
				fresh = fresh || ask("POST", "/auth/v1/token?grant_type=refresh_token", { refresh_token: me.refresh })
					.then(s => keep(Object.assign({}, me, { access: s.access_token, refresh: s.refresh_token, until: Date.now() + (s.expires_in - 60) * 1000 })), e => { if (e.message !== "away") { keep(null); shown(); } throw e; })
					.finally(() => fresh = null);
				await fresh;
			}
			return { Authorization: "Bearer " + me.access };
		};
		const mine = async (method, path, send, more) => ask(method, path, send, Object.assign(await pass(), more));
		const why = e => e.message === "away" ? W.away : W.failed;

		// ---- heads ---------------------------------------------------------------------------------------------------------
		const files = {};
		const picture = src => files[src] || (files[src] = new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = src; }));
		const skinOf = (id, stamp) => `${url}/storage/v1/object/public/skins/${id}.png?${encodeURIComponent(stamp)}`;
		/** A player's face; without a skin the first letter of the name. */
		const head = (name, id, stamp) => {
			const c = el("canvas", { width: 8, height: 8, className: "head" });
			const g = c.getContext("2d");
			let hue = 0;
			for (const l of name) hue = (hue * 31 + l.charCodeAt(0)) % 360;
			g.fillStyle = `hsl(${hue} 32% 42%)`; g.fillRect(0, 0, 8, 8);
			g.fillStyle = "#fff"; g.fillRect(1, 4, 1, 1); g.fillRect(6, 4, 1, 1); g.fillStyle = "#222"; g.fillRect(2, 4, 1, 1); g.fillRect(5, 4, 1, 1);
			if (stamp) picture(skinOf(id, stamp)).then(i => { g.clearRect(0, 0, 8, 8); g.drawImage(i, 8, 8, 8, 8, 0, 0, 8, 8); g.drawImage(i, 40, 8, 8, 8, 0, 0, 8, 8); }, () => { });
			return c;
		};

		// ---- the button at the top -----------------------------------------------------------------------------------------
		const button = $(".me"), shown = () => { if (!button) return; button.classList.toggle("out", !me); button.replaceChildren(...me ? [head(me.name, me.id, me.skin), el("span", {}, me.name)] : [el("span", {}, W.login)]); };
		shown();

		/** A form of fields and a button; `done` gets the values and says what to tell, or throws it. */
		const form = (fields, press, done) => {
			const said = el("p", { className: "said", role: "status" }), go = el("button", { className: "press", type: "submit" }, press);
			const boxes = fields.map(([label, type, auto]) => el("input", { type, autocomplete: auto, required: true, maxLength: type === "text" ? 64 : 72, spellcheck: false, autocapitalize: "none", placeholder: type === "text" ? W.likegame : "" }));
			// a password can be looked at while it is typed
			const eye = box => { const b = el("button", { className: "see", type: "button" }, W.see); b.onclick = () => { const open = box.type === "password"; box.type = open ? "text" : "password"; b.textContent = open ? W.hide : W.see; box.focus(); }; return b; };
			const f = el("form", { className: "acc-f" }, ...fields.map(([label, type], i) => el("label", {}, el("span", {}, label), type === "password" ? el("div", { className: "secret" }, boxes[i], eye(boxes[i])) : boxes[i])), go, said);
			f.onsubmit = async e => {
				e.preventDefault();
				go.disabled = true; said.className = "said"; said.textContent = W.wait;
				try { said.textContent = await done(boxes.map(b => b.value)) || ""; said.classList.add("good"); boxes.forEach((b, i) => fields[i][1] === "password" && (b.value = "")); } catch (x) { said.textContent = x.say || why(x); said.classList.add("bad"); }
				go.disabled = false;
			};
			return f;
		};
		const say = text => Object.assign(new Error("said"), { say: text });
		const enterForm = then => form([[W.name, "text", "username"], [W.password, "password", "current-password"]], W.login, async ([name, password]) => {
			if (name.includes("@")) throw say(W.mail);
			try { keep(await enter(name.trim(), password)); } catch (e) { throw e.message === "away" ? e : say(W.wrong); }
			const own = await mine("GET", "/rest/v1/profiles?select=name,skin_present,skin_updated_at&id=eq." + me.id);
			if (own && own[0]) keep(Object.assign({}, me, { name: own[0].name, skin: own[0].skin_present && own[0].skin_updated_at }));
			shown(); then();
		});
		/** Name and password, and below them the two things that whoever cannot get in asks. */
		const login = then => el("div", { className: "acc" }, el("p", {}, W.intro), enterForm(then), ...[[W.newq, W.newa], [W.lostq, W.losta]].map(([q, a]) => el("details", { className: "ask" }, el("summary", {}, q), el("p", {}, a))));
		/** The same in a window over the page, so that one stays where one is. */
		const door = then => {
			const box = el("dialog", { className: "door" }), shut = el("button", { className: "ib2", type: "button", onclick: () => box.close() }, "×");
			shut.setAttribute("aria-label", W.close);
			box.append(el("div", { className: "door-t" }, el("b", {}, W.login), shut), login(() => { box.close(); then(); }));
			box.onclick = e => { if (e.target === box) box.close(); };
			box.onclose = () => box.remove();
			body.append(box); box.showModal(); $("input", box).focus();
		};

		// ---- the account's page --------------------------------------------------------------------------------------------
		const room = $("#account"), entered = [];
		const account = async () => {
			if (!me) return room.replaceChildren(el("div", { className: "acc-in" }, el("h2", {}, W.login), login(account)));
			room.replaceChildren(el("p", { className: "fine" }, W.wait));
			let own;
			try { own = (await mine("GET", "/rest/v1/profiles?select=id,name,skin_model,skin_present,skin_updated_at,face&id=eq." + me.id))[0]; } catch (e) { if (!me) return account(); return room.replaceChildren(el("p", { className: "said bad" }, why(e))); }
			keep(Object.assign({}, me, { name: own.name, skin: own.skin_present && own.skin_updated_at })); shown();
			const leave = el("button", { className: "press quiet", type: "button", onclick: () => { mine("POST", "/auth/v1/logout?scope=local").catch(() => { }); keep(null); shown(); account(); } }, W.out);
			room.replaceChildren(
				el("div", { className: "acc-who" }, head(own.name, own.id, own.skin_present && own.skin_updated_at), el("b", {}, own.name), leave),
				el("h2", {}, W.skin), skin(own),
				el("details", { className: "ask big" }, el("summary", {}, W.change), el("div", { className: "acc" }, form([[W.now, "password", "current-password"], [W.fresh, "password", "new-password"], [W.again, "password", "new-password"]], W.change, async ([was, next, twice]) => {
					if (next.length < 6) throw say(W.short);
					if (next !== twice) throw say(W.differ);
					let s;
					try { s = await enter(own.name, was); } catch (e) { throw e.message === "away" ? e : say(W.wrong); }
					keep(Object.assign(s, { name: own.name }));
					await mine("PUT", "/auth/v1/user", { password: next });
					// the pass may have gone with the old password
					keep(Object.assign(await enter(own.name, next), { name: own.name }));
					return W.changed;
				}))));
		};

		// ---- the skin and its eyes ----------------------------------------------------------------------------------------
		/** The older files are half as high: the left arm and leg are the right ones mirrored. */
		const whole = image => {
			const c = el("canvas", { width: 64, height: 64 }), g = c.getContext("2d", { willReadFrequently: true });
			g.drawImage(image, 0, 0);
			if (image.height === 32) {
				for (const [from, to] of [[0, 16], [40, 32]]) {
					for (const [x, y, w, h, at] of [[4, 16, 4, 4, 4], [8, 16, 4, 4, 8], [0, 20, 4, 12, 8], [4, 20, 4, 12, 4], [8, 20, 4, 12, 0], [12, 20, 4, 12, 12]]) {
						g.save(); g.translate(to + at + w, y + 32); g.scale(-1, 1); g.drawImage(image, from + x, y, w, h, 0, 0, w, h); g.restore();
					}
				}
			}
			return c;
		};
		const skin = own => {
			const face = { left: null, right: null, mouth: null, lid: null, w: 2, h: 1, outer: false, none: false, nomouth: false };
			let art = null, tool = "left", slim = own.skin_model === "slim", dirty = false;
			const big = el("canvas", { width: 256, height: 256, className: "face" }), body3 = el("canvas", { width: 160, height: 320, className: "doll" }), said = el("p", { className: "said", role: "status" });
			const file = el("input", { type: "file", accept: "image/png", hidden: true }), save = el("button", { className: "press", type: "button" }, W.save), off = el("button", { className: "press quiet", type: "button", hidden: !own.skin_present }, W.remove);
			const drop = el("div", { className: "drop" }, el("button", { className: "press", type: "button", onclick: () => file.click() }, W.pick), el("span", {}, W.drop), file);
			const tools = {}, tick = (label, get, set) => { const i = el("input", { type: "checkbox" }); i.onchange = () => { set(i.checked); dirty = true; paint(); }; const l = el("label", { className: "tick" }, i, label); l.sync = () => i.checked = get(); return l; };
			const pickers = el("div", { className: "picks" }, ...["left", "right", "mouth", "lid"].map(k => tools[k] = el("button", { type: "button", onclick: () => { tool = k; paint(); } }, el("i", { className: "m-" + k }), W[k])));
			const choice = (label, all, get, set) => { const s = el("select", { onchange: () => { set(all[s.selectedIndex][0]); dirty = true; paint(); } }, ...all.map(([, t]) => el("option", {}, t))); const l = el("label", { className: "pick" }, el("span", {}, label), s); l.sync = () => s.selectedIndex = all.findIndex(([v]) => v === get()); return l; };
			const sizes = [1, 2, 3].flatMap(w => [1, 2, 3].filter(h => w * h < 9).map(h => [w + "x" + h, w + "×" + h]));
			const rows = [
				choice(W.arms, [[false, W.classic], [true, W.slim]], () => slim, v => slim = v),
				choice(W.size, sizes, () => face.w + "x" + face.h, v => [face.w, face.h] = v.split("x").map(Number)),
				tick(W.outer, () => face.outer, v => face.outer = v), tick(W.nomouth, () => face.nomouth, v => face.nomouth = v), tick(W.none, () => face.none, v => face.none = v)
			];
			const todo = el("p", { className: "todo" }), work = el("div", { className: "skin", hidden: true },
				el("div", { className: "skin-face" }, el("b", {}, W.face), big, pickers), el("div", { className: "skin-set" }, el("p", {}, W.how), ...rows, todo, el("div", { className: "row" }, save, off), said), el("div", { className: "skin-doll" }, el("b", {}, W.preview), body3));

			const missing = () => face.none ? [] : ["left", "right", ...(face.nomouth ? [] : ["mouth"])].filter(k => !face[k]);
			const dot = (g, x, y, w, h, colour) => { g.strokeStyle = "#000"; g.lineWidth = 5; g.strokeRect(x * 32 + 2.5, y * 32 + 2.5, w * 32 - 5, h * 32 - 5); g.strokeStyle = colour; g.lineWidth = 3; g.strokeRect(x * 32 + 2.5, y * 32 + 2.5, w * 32 - 5, h * 32 - 5); };
			const COLOUR = { left: "#4cc3ff", right: "#ffcf3f", mouth: "#ff6f91", lid: "#7fe07a" };
			const lid = () => face.lid || (face.left && [face.left[0], Math.max(8, face.left[1] - 1)]);
			const paint = () => {
				rows.forEach(r => r.sync());
				Object.entries(tools).forEach(([k, b]) => { b.setAttribute("aria-pressed", k === tool); b.disabled = face.none || k === "mouth" && face.nomouth; b.classList.toggle("set", !!(k === "lid" ? lid() : face[k])); });
				const left = missing();
				todo.textContent = left.length ? W.todo + " " + left.map(k => W[k].toLowerCase()).join(", ") : "";
				save.disabled = !art || !dirty || left.length > 0;
				if (!art) return;
				const g = big.getContext("2d");
				g.imageSmoothingEnabled = false; g.clearRect(0, 0, 256, 256);
				g.drawImage(art, 8, 8, 8, 8, 0, 0, 256, 256); g.drawImage(art, 40, 8, 8, 8, 0, 0, 256, 256);
				g.strokeStyle = "rgb(0 0 0 / .25)"; g.lineWidth = 1;
				for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * 32 + .5, 0); g.lineTo(i * 32 + .5, 256); g.moveTo(0, i * 32 + .5); g.lineTo(256, i * 32 + .5); g.stroke(); }
				if (face.none) return;
				if (face.left) dot(g, face.left[0] - 8, face.left[1] - 8, face.w, face.h, COLOUR.left);
				if (face.right) dot(g, face.right[0] - 8, face.right[1] - 8, face.w, face.h, COLOUR.right);
				if (face.mouth && !face.nomouth) dot(g, face.mouth[0] - 8, face.mouth[1] - 8, 2, 1, COLOUR.mouth);
				if (lid()) { const [x, y] = lid(); g.fillStyle = "#000"; g.fillRect((x - 8) * 32 + 10, (y - 8) * 32 + 10, 12, 12); g.fillStyle = COLOUR.lid; g.fillRect((x - 8) * 32 + 12, (y - 8) * 32 + 12, 8, 8); }
			};
			big.onclick = e => {
				if (!art || face.none) return;
				const r = big.getBoundingClientRect(), wide = tool === "lid" ? 1 : tool === "mouth" ? 2 : face.w, high = tool === "left" || tool === "right" ? face.h : 1;
				face[tool] = [8 + Math.max(0, Math.min(8 - wide, Math.floor((e.clientX - r.left) / r.width * 8))), 8 + Math.max(0, Math.min(8 - high, Math.floor((e.clientY - r.top) / r.height * 8)))];
				dirty = true;
				const next = missing()[0];
				if (next && tool !== "lid") tool = next;
				paint();
			};

			// the player from the front, eyes looking about and closing as they will in the game
			const doll = () => {
				if (!body3.isConnected) return;
				requestAnimationFrame(doll);
				if (!art || document.hidden) return;
				const g = body3.getContext("2d"), t = performance.now(), a = slim ? 3 : 4, part = (x, y, w, h, at, up, grow) => g.drawImage(art, x, y, w, h, at * 10 - grow, up * 10 - grow, w * 10 + grow * 2, h * 10 + grow * 2);
				g.imageSmoothingEnabled = false; g.clearRect(0, 0, 160, 320);
				part(20, 20, 8, 12, 4, 8, 0); part(44, 20, a, 12, 4 - a, 8, 0); part(36, 52, a, 12, 12, 8, 0); part(4, 20, 4, 12, 4, 20, 0); part(20, 52, 4, 12, 8, 20, 0); part(8, 8, 8, 8, 4, 0, 0);
				part(20, 36, 8, 12, 4, 8, 2); part(44, 36, a, 12, 4 - a, 8, 2); part(52, 52, a, 12, 12, 8, 2); part(4, 36, 4, 12, 4, 20, 2); part(4, 52, 4, 12, 8, 20, 2);
				const eyes = () => {
					if (face.none) return;
					const from = face.outer ? 40 : 8, look = Math.floor(t / 1300) % 4, shut = t % 3400 < 170;
					for (const k of ["left", "right"]) {
						if (!face[k]) continue;
						const [x, y] = face[k], sx = x - 8 + from, dx = (x - 8 + 4) * 10, dy = (y - 8) * 10;
						if (shut && lid()) g.drawImage(art, lid()[0], lid()[1], 1, 1, dx, dy, face.w * 10, face.h * 10);
						else if (face.w > 1 && (look === 1 || look === 3)) { g.save(); g.translate(dx + face.w * 10, dy); g.scale(-1, 1); g.drawImage(art, sx, y, face.w, face.h, 0, 0, face.w * 10, face.h * 10); g.restore(); }
					}
					if (face.mouth && !face.nomouth && t % 5200 < 700) { g.fillStyle = "#2a0f12"; g.fillRect((face.mouth[0] - 8 + 4) * 10, (face.mouth[1] - 8) * 10, 20, 10); }
				};
				if (!face.outer) eyes();
				part(40, 8, 8, 8, 4, 0, 2);
				if (face.outer) eyes();
			};

			const take = async f => {
				said.textContent = ""; said.className = "said";
				const no = () => { said.textContent = W.bad; said.classList.add("bad"); drop.append(said); };
				if (!f || f.size > 200000) return no();
				let i;
				try { i = await createImageBitmap(f); } catch (e) { return no(); }
				if (i.width !== 64 || i.height !== 64 && i.height !== 32) return no();
				art = whole(i);
				// a slim arm leaves its fourth column empty
				slim = i.height === 64 && art.getContext("2d").getImageData(54, 20, 2, 12).data.every((v, k) => k % 4 !== 3 || v === 0);
				Object.assign(face, { left: null, right: null, mouth: null, lid: null, outer: false, none: false, nomouth: false });
				tool = "left"; dirty = true; open();
			};
			const open = () => { work.hidden = false; $(".skin-set", work).append(said); paint(); doll(); };
			file.onchange = () => { take(file.files[0]); file.value = ""; };
			drop.ondragover = e => { e.preventDefault(); drop.classList.add("over"); };
			drop.ondragleave = () => drop.classList.remove("over");
			drop.ondrop = e => { e.preventDefault(); drop.classList.remove("over"); take(e.dataTransfer.files[0]); };
			const tell = async (f, text) => { said.className = "said"; said.textContent = W.wait; try { await f(); said.textContent = text; said.classList.add("good"); } catch (e) { said.textContent = why(e); said.classList.add("bad"); } paint(); };
			save.onclick = () => {
				save.disabled = true;
				tell(async () => {
					const png = await new Promise(ok => art.toBlob(ok, "image/png"));
					const f = face.none ? { none: true } : { left: face.left, right: face.right, w: face.w, h: face.h, lid: lid(), outer: face.outer };
					if (!face.none && !face.nomouth) Object.assign(f, { mouth: [...face.mouth, face.mouth[0] + 1, face.mouth[1]], mouth_outer: face.outer });
					await mine("POST", "/storage/v1/object/skins/" + me.id + ".png", png, { "x-upsert": "true", "Content-Type": "image/png", "cache-control": "max-age=60" });
					await mine("POST", "/rest/v1/rpc/skin_saved", { p_model: slim ? "slim" : "classic", p_face: f });
					dirty = false; off.hidden = false;
				}, W.saved);
			};
			off.onclick = () => tell(async () => { await mine("POST", "/rest/v1/rpc/skin_removed", {}); await mine("DELETE", "/storage/v1/object/skins/" + me.id + ".png"); off.hidden = work.hidden = true; drop.after(said); }, W.removed);
			if (own.skin_present) picture(skinOf(own.id, own.skin_updated_at)).then(i => {
				art = whole(i);
				const f = own.face || {};
				Object.assign(face, { left: f.left || null, right: f.right || null, mouth: f.mouth ? f.mouth.slice(0, 2) : null, lid: f.lid || null, w: f.w || 2, h: f.h || 1, outer: !!f.outer, none: !!f.none, nomouth: !f.none && !f.mouth });
				open();
			}, () => { });
			return el("div", {}, drop, work);
		};
		if (room) account();
		if (button) button.addEventListener("click", e => {
			if (me || e.ctrlKey || e.metaKey || e.shiftKey) return;
			e.preventDefault();
			if (room) { room.scrollIntoView({ block: "center" }); const first = $("input", room); if (first) first.focus(); } else door(() => entered.forEach(f => f()));
		});

		// ---- comments -----------------------------------------------------------------------------------------------------
		const talk = $("#comments");
		if (talk) {
			const list = el("div", { className: "talk-l" }), foot = el("div", {}), date = new Intl.DateTimeFormat(lang, { dateStyle: "medium" });
			let admin = false;
			const read = async () => {
				let all;
				try { all = await ask("POST", "/rest/v1/rpc/page_comments", { p_page: page }); } catch (e) { list.replaceChildren(el("p", { className: "fine" }, W.away)); return; }
				if (me && !admin) admin = await mine("GET", "/rest/v1/admins?select=id").then(a => a.length > 0, () => false);
				list.replaceChildren(...all.length ? all.map(c => {
					const gone = me && (me.id === c.author || admin) ? el("button", { type: "button", className: "gone" }, W.del) : null;
					if (gone) gone.onclick = () => {
						if (gone.textContent === W.del) { gone.textContent = W.sure; setTimeout(() => gone.textContent = W.del, 4000); return; }
						mine("DELETE", "/rest/v1/comments?id=eq." + c.id).then(read, () => gone.textContent = W.del);
					};
					return el("div", { className: "said-by" }, head(c.name, c.author, c.skin), el("div", {}, el("p", { className: "by" }, el("b", {}, c.name), el("time", { dateTime: c.created_at }, date.format(new Date(c.created_at))), gone), el("p", { className: "txt" }, c.body)));
				}) : [el("p", { className: "fine" }, W.first)]);
			};
			const box = () => {
				if (!me) return foot.replaceChildren(el("p", {}, el("button", { className: "press", type: "button", onclick: () => door(() => entered.forEach(f => f())) }, W.tosend)));
				const text = el("textarea", { maxLength: 1000, rows: 3, placeholder: W.write, required: true }), go = el("button", { className: "press", type: "submit" }, W.send), said = el("span", { className: "said", role: "status" });
				text.setAttribute("aria-label", W.write);
				const f = el("form", {}, text, el("div", { className: "row" }, go, said));
				f.onsubmit = async e => {
					e.preventDefault();
					if (!text.value.trim()) return;
					go.disabled = true; said.textContent = ""; said.className = "said";
					try { await mine("POST", "/rest/v1/comments", { page, body: text.value.trim() }, { Prefer: "return=minimal" }); text.value = ""; await read(); } catch (x) {
						if (!me) return box();
						said.textContent = x.message === "muted" ? W.muted : x.message === "too many" ? W.many : why(x); said.classList.add("bad");
					}
					go.disabled = false;
				};
				foot.replaceChildren(f);
			};
			talk.append(el("h2", {}, W.comments), foot, list);
			box();
			entered.push(box, () => asked && read());
			let asked = false;
			PR.watch(talk, seen => { if (seen && !asked) { asked = true; read(); } });
		}
	});
})();
