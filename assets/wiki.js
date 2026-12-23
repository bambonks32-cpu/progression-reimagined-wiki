window.PR_ICONS={"@minecraft:end_stone":["b",12,19],"@enderscape:mirestone":["b",13,19],"@enderscape:void_shale":["b",14,19],"@enderscape:repulsive_magnia":["b",15,19],"@enderscape:shadoline_block":["b",0,20],"@enderscape:polarized_magnia[polarity=alluring]":["b",1,20],"sofa4j:gravity_core":["b",9,0],"sofa4j:stabilizer_relay":["b",10,0],"minecraft:feather":["f",15,6],"@minecraft:grass_block":["b",2,20],"@minecraft:dirt":["b",3,20],"@minecraft:netherrack":["b",4,20],"@minecraft:lodestone":["b",5,20],"@minecraft:black_glazed_terracotta":["b",6,20],"@sofa4j:anchor[charges=4]":["b",7,20],"@sofa4j:anchor[charges=2]":["b",8,20],"@sofa4j:anchor[charges=0]":["b",9,20],"@sofa4j:nexus[awake=true,resting=false]":["b",10,20],"@sofa4j:nexus[awake=false]":["b",11,20],"sofa4j:block_of_ender_pearl":["b",2,15],"%sofa4j:ceiling_mite":["b",10,14],"minecraft:hopper":["f",1,21],"sofa4j:ender_silo_1":["b",7,1],"minecraft:chest":["b",5,1],"minecraft:iron_ingot":["f",12,1],"minecraft:purple_dye":["f",1,17],"minecraft:lime_dye":["f",14,16],"@minecraft:nether_bricks":["b",12,20],"@minecraft:iron_block":["b",13,20],"@sofa4j:charging_iron[stage=1]":["b",14,20],"@sofa4j:charging_iron[stage=2]":["b",15,20],"@sofa4j:charging_iron[stage=3]":["b",0,21],"@sofa4j:withered_debris":["b",1,21],"@sofa4j:bastion_core":["b",2,21],"minecraft:bell":["f",2,21],"sofa4j:war_horn":["f",5,11],"minecraft:ominous_bottle":["f",3,21],"raidsenhanced:raid_drill_spawn_egg":["f",4,21],"raidsenhanced:golem_of_last_resort_spawn_egg":["f",5,21],"raidsenhanced:zapper_spawn_egg":["f",6,21],"raidsenhanced:raid_blimp_spawn_egg":["f",7,21],"minecraft:crossbow":["f",14,0],"minecraft:iron_axe":["f",10,2],"sofa4j:warlords_key":["f",8,21],"minecraft:totem_of_undying":["f",0,1],"%raidsenhanced:raid_drill":["b",3,21],"%raidsenhanced:golem_of_last_resort":["b",4,21],"%raidsenhanced:zapper":["b",5,21],"%raidsenhanced:raid_blimp":["b",6,21],"@minecraft:copper_block":["b",7,21],"@minecraft:lightning_rod[facing=up]":["b",8,21],"@sofa4j:sky_altar[facing=south,awake=true,rain_idol=true,storm_shell=true,sun_idol=true]":["b",9,21],"@sofa4j:sky_altar[facing=south,awake=false]":["b",10,21],"sofa4j:rain_idol":["f",4,15],"sofa4j:storm_shell":["f",5,15],"sofa4j:sun_idol":["f",4,12],"minecraft:redstone_torch":["f",7,6],"@minecraft:stone_bricks":["b",11,21],"sofa4j:builders_wand":["f",3,0],"minecraft:stone_bricks":["b",12,21]};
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
			$$(".mcui").forEach(m => { m.onmouseenter = () => held = true; m.onmouseleave = () => held = false; });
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

		// ids are copied with a click
		$$(".cp").forEach(c => c.onclick = () => navigator.clipboard && navigator.clipboard.writeText(c.textContent).then(() => { const was = c.textContent; c.textContent = lang === "es" ? "Copiado" : "Copied"; setTimeout(() => c.textContent = was, 900); }, () => { }));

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
		gl.attachShader(prog, shader(gl.VERTEX_SHADER, "attribute vec3 p;attribute vec2 u;attribute vec4 c;uniform mat4 m;uniform vec2 o;varying vec2 v;varying vec4 k;void main(){gl_Position=m*vec4(p,1.);v=u+o;k=c;}"));
		gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, "precision mediump float;uniform sampler2D t;uniform float flatly;varying vec2 v;varying vec4 k;void main(){vec4 x=mix(texture2D(t,v),vec4(1.),flatly);if(x.a<.05)discard;float a=x.a*k.a;gl_FragColor=vec4(x.rgb*k.rgb*a,a);}"));
		gl.linkProgram(prog); gl.useProgram(prog);
		loc = { p: gl.getAttribLocation(prog, "p"), u: gl.getAttribLocation(prog, "u"), c: gl.getAttribLocation(prog, "c"), m: gl.getUniformLocation(prog, "m"), o: gl.getUniformLocation(prog, "o"), flat: gl.getUniformLocation(prog, "flatly") };
		gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
		gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		c.addEventListener("webglcontextlost", e => { e.preventDefault(); gl = null; });
		return true;
	}

	const ready = () => PR.load("models.js").then(() => {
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
	function mesh(blocks, lit) {
		const groups = new Map(), at = new Map(blocks.map(b => [b[0] + "," + b[1] + "," + b[2], b[3]]));
		for (const [x, y, z, id] of blocks) {
			const dim = lit && lit !== id.split("[")[0] ? .28 : 1;
			for (const [p, u, n, flags, tint, cull, anim] of M.blocks[id].f) {
				if (cull >= 0 && blocks.length > 1) {
					const d = NEXT[cull], other = at.get((x + d[0]) + "," + (y + d[1]) + "," + (z + d[2]));
					if (other && (M.blocks[other].o || other === id && flags & 2)) continue;
				}
				const key = (flags & 2 ? "z" : "a") + anim, g = groups.get(key) || groups.set(key, { anim, soft: !!(flags & 2), v: [] }).get(key);
				const l = (flags & 5 ? 1 : n[0] * n[0] * .62 + n[1] * n[1] * (n[1] > 0 ? 1 : .5) + n[2] * n[2] * .82) * dim;
				const c = tint < 0 ? [l, l, l] : [(tint >> 16 & 255) / 255 * l, (tint >> 8 & 255) / 255 * l, (tint & 255) / 255 * l];
				// a hair inside the texture's edge, so that a neighbour in the sheet never shows
				const mu = (u[0] + u[2] + u[4] + u[6]) / 4, mv = (u[1] + u[3] + u[5] + u[7]) / 4;
				for (const k of [0, 1, 2, 0, 2, 3]) g.v.push(p[k * 3] / 16 + x, p[k * 3 + 1] / 16 + y, p[k * 3 + 2] / 16 + z, (u[k * 2] + Math.sign(mu - u[k * 2]) * .02) / M.w, (u[k * 2 + 1] + Math.sign(mv - u[k * 2 + 1]) * .02) / M.h, c[0], c[1], c[2], 1);
			}
		}
		return [...groups.values()].sort((a, b) => a.soft - b.soft).map(g => {
			const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.STATIC_DRAW);
			return { b, n: g.v.length / 9, soft: g.soft, anim: g.anim };
		});
	}
	function floor(w, d) {
		const v = [], line = (x, z, X, Z, a, b) => v.push(x, 0, z, 0, 0, .55, .5, .7, a, X, 0, Z, 0, 0, .55, .5, .7, b), out = 2;
		for (let x = 0; x <= w; x++) { line(x, 0, x, d, .5, .5); line(x, -out, x, 0, 0, .5); line(x, d, x, d + out, .5, 0); }
		for (let z = 0; z <= d; z++) { line(0, z, w, z, .5, .5); line(-out, z, 0, z, 0, .5); line(w, z, w + out, z, .5, 0); }
		const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
		return { b, n: v.length / 9, lines: true };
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
			el.addEventListener("pointermove", e => { if (from) { this.yaw = from[2] + (e.clientX - from[0]) * .011; this.pitch = Math.max(-1.2, Math.min(1.5, from[3] + (e.clientY - from[1]) * .008)); this.fresh = true; } });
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
			const fov = .42, R = this.radius, dist = R / Math.sin(fov / 2) / Math.min(1, w / h * (this.wide || 1));
			const m = mul(mul(mul(mul(lens(fov, w / h, Math.max(.05, dist - R * 3), dist + R * 3), shift(0, 0, -dist)), rotX(this.pitch)), rotY(this.yaw)), shift(-this.mid[0], -this.mid[1], -this.mid[2]));
			gl.uniformMatrix4fv(loc.m, false, m);
			for (const k of this.mesh) {
				gl.bindBuffer(gl.ARRAY_BUFFER, k.b);
				for (const [a, n, o] of [[loc.p, 3, 0], [loc.u, 2, 12], [loc.c, 4, 20]]) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, 36, o); }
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
		const singles = $$(".view3"), frames = $$(".struct");
		if (singles.length + frames.length && start()) {
			const once = (el, f) => PR.watch(el, on => { if (on) { PR.watch(el, () => { }); ready().then(f); } });
			for (const el of singles) once(el, () => {
				const blocks = el.dataset.structure ? M.structures[el.dataset.structure].map(b => b.slice(0, 4)) : M.blocks[el.dataset.model] && [[0, 0, 0, el.dataset.model]];
				if (!blocks) return;
				const c = document.createElement("canvas"), quiet = el.closest(".r3"), b = bounds(blocks);
				el.append(c);
				el.classList.add("live");
				new View(c, blocks, { host: el, ...b, radius: b.radius * (el.dataset.structure ? .82 : 1.04), slow: quiet ? 0 : .00042, fast: .0011 });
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
		if (PR.scenes) PR.scenes();
	};
})();

/* The small animated diagrams. A scene is 320 x 140 pixels of its own, drawn as large as the page has room for; its icons (an item,
   @a block's side, ^a block's top, %a mob's side, =a texture) are put on the icon sheets by the build, which reads the lines "scene(...)". */
(function () {
	"use strict";
	const { $, $$, calm } = PR, scenes = {}, W = 320, H = 140, sheets = {}, es = document.documentElement.lang === "es";
	const scene = (name, icons, seconds, draw) => scenes[name] = { icons, seconds, draw };
	let c, told = null;

	// ---- drawing ----
	const L = (a, b) => es ? a : b;
	const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
	const ease = x => x * x * (3 - 2 * x), mix = (a, b, x) => a + (b - a) * x, wave = (t, n) => Math.sin(t * Math.PI * 2 * n);
	const box = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
	const fade = (a, f) => { const was = c.globalAlpha; c.globalAlpha = was * Math.max(0, Math.min(1, a)); f(); c.globalAlpha = was; };
	/** An icon with its middle at x, y, `s` pixels wide. */
	function icon(key, x, y, s, o) {
		const p = window.PR_ICONS[key];
		if (!p) return;
		const n = p[0] === "f" ? 16 : 64;
		c.save(); c.translate(x, y);
		if (o && o.turn) c.rotate(o.turn);
		c.scale(o && o.flip ? -1 : 1, o && o.over ? -1 : 1);
		if (o && o.light !== undefined) c.filter = "brightness(" + o.light + ")";
		c.imageSmoothingEnabled = p[0] === "b" && s < 40 && key[0] !== "@" && key[0] !== "^";
		const e = c.imageSmoothingEnabled || o && o.turn ? .5 : .02;  // not the neighbour on the sheet
		c.drawImage(sheets[p[0]], p[1] * n + e, p[2] * n + e, n - 2 * e, n - 2 * e, -s / 2, -s / 2, s, s);
		c.restore();
	}
	/** A row of blocks, x and y their top left corner. */
	const tiles = (key, x, y, s, n, m) => { for (let j = 0; j < (m || 1); j++) for (let i = 0; i < n; i++) icon(key, x + i * s + s / 2, y + j * s + s / 2, s); };
	function say(text, x, y, col, align, size) {
		c.font = (size || 8) + 'px "PR Pixel"'; c.textAlign = align || "center"; c.textBaseline = "alphabetic";
		c.fillStyle = "rgba(0,0,0,.6)"; c.fillText(text, x + 1, y + 1); c.fillStyle = col || "#fff"; c.fillText(text, x, y);
	}
	/** A label on a dark plate. */
	function tag(text, x, y, col) { if (told !== null) { told = text; return; } c.font = '8px "PR Pixel"'; const w = Math.ceil(c.measureText(text).width) + 7; const l = Math.max(2, Math.min(W - w - 2, Math.round(x - w / 2))); box("rgba(12,10,20,.82)", l, y - 9, w, 12); say(text, l + 4, y, col, "left"); }
	const sky = (...cols) => cols.forEach((k, i) => box(k, 0, Math.floor(i * H / cols.length), W, Math.ceil(H / cols.length) + 1));
	const stars = (t, n) => { for (let i = 0; i < n; i++) { const x = i * 73 % W, y = i * 41 % 92; fade(.25 + .35 * Math.abs(Math.sin(t * 6 + i * 1.7)), () => box("#cfc4ff", x, y, 1, 1)); } };
	/** A small player, feet at x, y. o: walk, fly, wings (0 closed to 1 open), flip, col, arm. */
	function dude(x, y, o) {
		o = o || {};
		c.save(); c.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2);
		if (o.flip) c.scale(-1, 1);
		if (o.fly) { c.translate(0, -8); c.rotate(o.fly); c.translate(0, 8); }
		if (o.wings) { const w = o.wings; for (const [k, col] of [[1, "#1f8d8f"], [.72, "#53d6cf"]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-1, -13); c.lineTo(-3 - 13 * w * k, -15 - 5 * w + (1 - k) * 8); c.lineTo(-4 - 11 * w * k, -8); c.lineTo(-2 - 4 * k, -2 - 3 * w); c.closePath(); c.fill(); } }
		const s = o.walk === undefined ? 0 : Math.sin(o.walk) * 2.4;
		if (o.bones) {  // a wither skeleton with its sword
			box("#3d3d45", -1 + s, -7, 2, 7); box("#4b4b54", 0 - s, -7, 2, 7); box("#54545e", -2, -14, 4, 7); box("#33333a", -2, -12, 4, 1); box("#33333a", -2, -10, 4, 1); box("#5e5e69", 1, -13, 6, 2);
			box("#8d8d8d", 7, -20, 2, 8); box("#6f5a36", 7, -12, 2, 2); box("#54545e", -3, -20, 6, 6); box("#6a6a76", -3, -20, 6, 2); box("#17171a", 0, -17, 1, 1); box("#17171a", 2, -17, 1, 1);
		} else if (o.grey) {  // an illager with its axe
			box("#3c3c44", -2 + s, -6, 3, 6); box("#4a4a53", -1 - s, -6, 3, 6); box(o.col, -2, -12, 5, 7); box("#949b9b", 2, -12, 5, 2);
			box("#949b9b", -3, -19, 6, 7); box("#7f8686", 3, -15, 2, 3); box("#2c3030", -1, -17, 4, 1); box("#4fa06a", 1, -16, 1, 1); box("#d8d8d8", 7, -17, 3, 4); box("#6f4a26", 7, -13, 1, 6);
		} else {
			box("#2b3a8c", -2 + s, -6, 3, 6); box("#34469f", -1 - s, -6, 3, 6);
			box(o.col || "#2aa9a0", -2, -12, 5, 6); box("#c58c6b", o.arm ? 2 : 0, o.arm ? -12 : -11 + (s > 0 ? 1 : 0), o.arm ? 5 : 2, o.arm ? 2 : 5);
			box("#c58c6b", -3, -18, 6, 6); box("#4a2f1e", -3, -18, 6, 2); box("#4a2f1e", -3, -18, 2, 4); box("#fff", 1, -15, 1, 1); box("#3b3fa8", 2, -15, 1, 1);
		}
		c.restore();
	}
	/** Motes: n small squares moved by f(k from 0 to 1, index) -> [x, y, alpha, colour, size]. */
	const motes = (n, t, speed, f) => { for (let i = 0; i < n; i++) { const p = f((t * speed + i * .618) % 1, i); if (p) fade(p[2], () => box(p[3], Math.round(p[0]), Math.round(p[1]), p[4] || 1, p[4] || 1)); } };
	const bar = (x, y, w, v, col) => { box("#0b0a12", x - 1, y - 1, w + 2, 5); box("#3a3548", x, y, w, 3); box(col, x, y, Math.round(w * v), 3); };

	// ---- the scenes: name, icons, seconds, draw(t from 0 to 1) ----
	scene("gravity_flight", "@minecraft:end_stone @enderscape:mirestone @enderscape:void_shale @enderscape:repulsive_magnia @enderscape:shadoline_block @enderscape:polarized_magnia[polarity=alluring] sofa4j:gravity_core sofa4j:stabilizer_relay", 13, t => {
		sky("#0c0916", "#100c1d", "#150f26", "#1a1230"); stars(t, 46);
		const zone = (x, a) => fade(a, () => { box("rgba(70,214,198,.13)", x - 62, 6, 124, 114); for (let y = 6; y < 120; y += 6) { box("rgba(110,240,224,.6)", x - 62, y, 1, 3); box("rgba(110,240,224,.6)", x + 61, y, 1, 3); } });
		const lit = ease(seg(t, .3, .38));
		zone(98, 1); zone(222, lit);
		tiles("@minecraft:end_stone", 0, 120, 10, 32, 2);
		// the cradle, seen from the side
		for (const s of [-1, 1]) { tiles("@enderscape:void_shale", 98 + s * 28 - 3.5, 106, 7, 1, 2); tiles("@enderscape:mirestone", 98 + s * 28 - 3.5, 85, 7, 1, 3); tiles("@enderscape:mirestone", 98 + s * 21 - 3.5, 78, 7, 1); tiles("@enderscape:mirestone", 98 + s * 14 - 3.5, 71, 7, 1); tiles("@enderscape:mirestone", 98 + s * 7 - 3.5, 71, 7, 1); }
		tiles("@enderscape:polarized_magnia[polarity=alluring]", 94.5, 71, 7, 1); tiles("@enderscape:shadoline_block", 87.5, 113, 7, 3); tiles("@enderscape:repulsive_magnia", 94.5, 113, 7, 1);
		icon("sofa4j:gravity_core", 98, 94 + wave(t, 5) * 1.2, 18);
		icon("sofa4j:stabilizer_relay", 222, 108, 25, { light: .8 + lit * .8 });
		if (t > .24 && t < .42) motes(9, t, 9, (k, i) => [mix(98, 222, k), 94 + k * 10 + Math.sin(k * 9 + i) * 3, .9, "#7ff5e6"]);
		// the player
		let x, y, o;
		if (t < .09) { x = mix(8, 37, t / .09); y = 120; o = { walk: t * 220 }; }
		else if (t < .8) { const k = (t - .09) / .71; x = mix(37, 284, k); y = 120 - Math.min(1, k * 7) * (56 + wave(k, 1.6) * 26); o = { fly: k < .03 ? 0 : .5 }; }
		else { const k = (t - .8) / .2; x = mix(284, 300, k); y = mix(120 - (56 + wave(1, 1.6) * 26), 120, Math.min(1, k * 1.15)); o = {}; }
		if (t < .3 && t > .09 || t >= .3 && t < .8) motes(6, t, 5, (k, i) => [x - 4 - k * 14, y - 9 + (i % 3) * 3, 1 - k, "#6fe3d5"]);
		if (t >= .8) fade(1 - seg(t, .96, 1), () => { c.strokeStyle = "#7ff5e6"; c.strokeRect(.5, .5, W - 1, H - 1); });
		dude(x, y, o);
		if (t < .09) tag(L("Entras a la zona", "Into the zone"), 60, 30); else if (t < .3) tag(L("Vuelas: 8,5 bloques/s", "You fly: 8.5 blocks/s"), 98, 18, "#8ff7e9"); else if (t < .6) tag(L("Un relé suma otra zona", "A relay adds a zone"), 222, 18, "#8ff7e9"); else if (t > .8) tag(L("Fuera: 5 s de caída lenta", "Outside: 5 s of slow falling"), 262, 18, "#ffd27a");
	});

	scene("resonant_jumps", "@minecraft:end_stone minecraft:feather", 11, t => {
		sky("#0b0a18", "#101024", "#161433", "#1d1840"); stars(t, 50);
		tiles("@minecraft:end_stone", 0, 124, 12, 5, 2); tiles("@minecraft:end_stone", 250, 100, 12, 6, 4);
		let x = 0, y = 0, o = {}, label = "", col;
		const J = .085, jump = k => 26 * Math.sin(Math.min(1, k * 1.25) * Math.PI / 2);
		if (t < .07) { x = mix(12, 42, t / .07); y = 124; o = { walk: t * 240 }; }
		else if (t < .07 + J * 4) {
			const n = Math.floor((t - .07) / J), k = ((t - .07) / J) % 1;
			x = 42 + (n + k) * 17; y = 124 - (n === 0 ? 0 : 8 + (n - 1) * 26) - (n === 0 ? jump(k) * .32 : jump(k)); o = n ? { wings: .35 + .65 * Math.abs(Math.sin(k * Math.PI)) } : {};
			for (let i = 1; i <= n; i++) { const jy = 124 - 8 - (i - 1) * 26; fade(1 - seg(t, .42, .47), () => { say("" + i, 42 + i * 17 - 9, jy - 3, "#8ff7e9"); c.fillStyle = "#53d6cf"; c.fillRect(42 + i * 17 - 5, jy + 1, 10, 1); }); }
			if (n && k < .5) motes(10, k, 2, (q, i) => [x + Math.cos(i * .63) * (4 + q * 12), y + 1 + Math.sin(i * .63) * 3, 1 - q, "#8ff7e9"]);
			label = n ? L("Salto extra " + n + ": 4 bloques", "Extra jump " + n + ": 4 blocks") : L("Salta", "Jump"); col = "#8ff7e9";
		} else if (t < .72) {
			const k = (t - .41) / .31; x = mix(110, 262, k); y = mix(38, 54, k) + wave(k, 1) * 7; o = { wings: 1, fly: 1.1 };
			motes(16, t, 4, (q, i) => [x - 6 - q * 44, y - 12 + (i % 2) * 9 + q * 6, .8 * (1 - q), i % 2 ? "#6fe3d5" : "#2ea8ad"]);
			label = L("Se abren las alas: planeas", "The wings open: you glide");
		} else if (t < .93) { const k = (t - .72) / .21; x = 262 + ease(k) * 20; y = mix(54, 100, k); o = { wings: .9 }; icon("minecraft:feather", x + 16, y - 22, 10); label = L("Agáchate: bajas flotando", "Sneak: you float down"); col = "#ffd27a"; }
		else { x = 282; y = 100; label = L("Sin daño por caída", "No fall damage"); col = "#a9e88b"; }
		dude(x, y, o); tag(label, 160, 16, col);
	});

	scene("teleport_trip", "@minecraft:grass_block @minecraft:dirt @minecraft:netherrack @minecraft:lodestone @minecraft:black_glazed_terracotta @sofa4j:anchor[charges=4] @sofa4j:anchor[charges=2] @sofa4j:anchor[charges=0] @sofa4j:nexus[awake=true,resting=false] @sofa4j:nexus[awake=false] sofa4j:block_of_ender_pearl %sofa4j:ceiling_mite", 11, t => {
		for (let i = 0; i < 6; i++) { box(["#5c94d6", "#6ea3de", "#82b3e4", "#96c2ea", "#abd1f0", "#c0dff5"][i], 0, i * 20, 158, 21); box(["#2a0b0d", "#340e10", "#3f1113", "#4b1415", "#571817", "#641c19"][i], 162, i * 20, 158, 21); }
		tiles("@minecraft:grass_block", 0, 108, 16, 10); tiles("@minecraft:dirt", 0, 124, 16, 10); tiles("@minecraft:netherrack", 162, 108, 16, 10, 2);
		box("#0b0a12", 158, 0, 4, H);
		const gone = t > .46, rest = seg(t, .46, .92), sleeping = gone && t < .92;
		const pad = (x, mid) => { icon("@minecraft:lodestone", x - 16, 116, 16); icon(mid, x, 116, 16); icon("@minecraft:lodestone", x + 16, 116, 16); };
		pad(80, sleeping ? "@sofa4j:anchor[charges=0]" : gone ? "@sofa4j:anchor[charges=2]" : "@sofa4j:anchor[charges=4]");
		pad(240, sleeping ? "@sofa4j:nexus[awake=false]" : "@sofa4j:nexus[awake=true,resting=false]");
		// charges
		for (let i = 0; i < 4; i++) { const spent = gone && i > 1; fade(spent ? .22 : 1, () => icon("sofa4j:block_of_ender_pearl", 56 + i * 16, 22, 13)); }
		if (gone) fade(1 - seg(t, .46, .62), () => say("-2", 80, 42 - seg(t, .46, .6) * 6, "#ff8d8d", "center", 16));
		const crimson = (x, k, inward) => motes(34, k, 1.4, (q, i) => { const r = (inward ? 1 - q : q) * 30, a = i * 1.7 + q * 2; return [x + Math.cos(a) * r, 92 + Math.sin(a) * r * .55 - q * 14, .95 * (inward ? q + .2 : 1 - q), i % 3 ? "#ff3f5e" : "#ff9aa6", i % 4 ? 1 : 2]; });
		const who = (x, a) => fade(a, () => { dude(x - 9, 108, {}); dude(x + 3, 108, { col: "#c2483f" }); dude(x + 15, 108, { col: "#6b52b5", flip: 1 }); });
		if (t < .16) { dude(mix(4, 71, t / .16), 108, { walk: t * 200 }); fade(seg(t, .06, .14), () => { dude(83, 108, { col: "#c2483f" }); dude(95, 108, { col: "#6b52b5", flip: 1 }); }); }
		else if (!gone) { who(80, 1 - seg(t, .42, .46)); crimson(80, t * 3, true); }
		else who(240, seg(t, .46, .5));
		if (gone && t < .7) crimson(240, t * 3, false);
		if (sleeping) for (const x of [80, 240]) { bar(x - 22, 128, 44, rest, "#d8475a"); say(L("descansa 10 s", "rests 10 s"), x, 124 + 14.5, "#fff"); }
		tag(t < .16 ? L("Todos a la plataforma", "Everyone on the pad") : t < .3 ? L("Agáchate, o un pulso de redstone", "Sneak, or a redstone pulse") : !gone ? L("Paga la parada de salida", "The stop you leave pays") : L("Todos llegan, el destino no paga", "Everyone lands, the target pays nothing"), t < .46 ? 80 : 240, 60);
		if (!gone) say(L("Ancla", "Anchor"), 80, 40, "#fff");
	});

	scene("silo_channels", "@minecraft:grass_block @minecraft:dirt @minecraft:end_stone minecraft:hopper sofa4j:ender_silo_1 minecraft:chest minecraft:iron_ingot minecraft:purple_dye minecraft:lime_dye", 8, t => {
		for (let i = 0; i < 6; i++) { box(["#5c94d6", "#6ea3de", "#82b3e4", "#96c2ea", "#abd1f0", "#c0dff5"][i], 0, i * 20, 158, 21); box(["#0c0916", "#0f0b1a", "#120e20", "#151026", "#18122b", "#1b1430"][i], 162, i * 20, 158, 21); }
		tiles("@minecraft:grass_block", 0, 112, 14, 12); tiles("@minecraft:dirt", 0, 126, 14, 12); box("#0b0a12", 158, 0, 4, H);
		c.save(); c.beginPath(); c.rect(162, 0, 158, H); c.clip(); stars(t, 60); tiles("@minecraft:end_stone", 162, 112, 14, 12, 2); c.restore();
		const n = 8, step = t * n, count = 640 + Math.floor(step) - Math.max(0, Math.floor(step - 2.5));
		// left: a hopper fills the silo; right: a hopper under the silo empties it into a chest
		icon("sofa4j:ender_silo_1", 60, 92, 44); icon("minecraft:hopper", 60, 60, 22);
		icon("sofa4j:ender_silo_1", 240, 62, 44); icon("minecraft:hopper", 240, 92, 20); icon("minecraft:chest", 240, 109, 20);
		const k = step % 1, m = (step + .5) % 1;
		if (k < .8) icon("minecraft:iron_ingot", 60, mix(14, 60, k / .8), 13);
		if (step > 2.5) icon("minecraft:iron_ingot", 240, mix(74, 104, m), 11);
		// the two bands that make them one
		for (const x of [104, 284]) { box("#0b0a12", x - 8, x > 200 ? 54 : 84, 16, 18); box("#7b2fbe", x - 7, x > 200 ? 55 : 85, 7, 16); box("#70b919", x, x > 200 ? 55 : 85, 7, 16); }
		motes(12, t, 5, (q, i) => [mix(84, 214, q), 80 - Math.sin(q * Math.PI) * 30 + (i % 3) * 3 - 3, Math.sin(q * Math.PI), i % 2 ? "#b36bf2" : "#8fdc3c", 2]);
		box("rgba(12,10,20,.86)", 124, 14, 72, 26); icon("minecraft:iron_ingot", 136, 27, 14); say("" + count, 148, 31, "#fff", "left");
		tag(L("Mismos colores, mismo almacén", "Same colours, same store"), 160, 134);
	});

	scene("withered_charge", "@minecraft:nether_bricks @minecraft:iron_block @sofa4j:charging_iron[stage=1] @sofa4j:charging_iron[stage=2] @sofa4j:charging_iron[stage=3] @sofa4j:withered_debris @sofa4j:bastion_core", 12, t => {
		sky("#1c0809", "#230a0b", "#2b0d0d", "#330f0f"); tiles("@minecraft:nether_bricks", 0, 116, 16, 20, 2); tiles("@minecraft:nether_bricks", 0, 0, 16, 20);
		const done = t > .84, n = 14, f = Math.min(n - .001, t / .84 * n), i = Math.floor(f), k = f - i, count = done ? 100 : Math.min(99, Math.round((i + (k > .8 ? 1 : 0)) / n * 100));
		const spots = [2, 0, 3, 1, 4, 2, 1, 3, 0, 4, 1, 2, 3, 0], bx = q => 64 + q * 22, at = 5;
		for (let q = 0; q <= at; q++) icon(q < at ? "@minecraft:iron_block" : done ? "@sofa4j:withered_debris" : count >= 67 ? "@sofa4j:charging_iron[stage=3]" : count >= 34 ? "@sofa4j:charging_iron[stage=2]" : count ? "@sofa4j:charging_iron[stage=1]" : "@minecraft:iron_block", bx(q), 105, 22);
		icon("@sofa4j:bastion_core", 262, 105, 22, { light: k > .7 && !done ? 1.35 : 1 });
		if (!done) {
			const x = bx(spots[i]);
			if (k < .35) dude(x, 94, { bones: 1, walk: k * 30, fly: k > .22 ? -(k - .22) * 11 : 0 });
			else if (k < .5) motes(12, k * 6, 1, (q, j) => [x + Math.cos(j) * q * 12, 84 + Math.sin(j * 1.7) * q * 9, 1 - q, "#ddd", 2]);
			if (k > .3) { const p = seg(k, .3, .85), sx = mix(x, bx(at), p); motes(9, t * 14, 1, (q, j) => [sx - q * 16 + (j % 3) * 2, 91 - Math.abs(Math.sin(p * 14 - q)) * 7 - (j * 7 % 5) - q * 6, 1 - q * .8, j % 2 ? "#8ff3f8" : "#2cc3d4", j % 3 ? 2 : 3]); }
		} else { const p = seg(t, .84, .95); motes(24, p, 1, (q, j) => [bx(at) + Math.cos(j * .7) * p * 32, 105 + Math.sin(j * .7) * p * 24, 1 - p, "#ff9fb0", 2]); }
		bar(70, 40, 180, count / 100, "#4fd6e0"); say(count + " / 100", 160, 34, "#bff7fb");
		tag(done ? L("Escombros marchitos", "Withered Debris") : L("Cada esqueleto del Wither: 1 carga", "Each wither skeleton: 1 charge"), 160, 62, done ? "#ff9fb0" : "#fff");
	});

	scene("mite_hunt", "@minecraft:end_stone %sofa4j:ceiling_mite minecraft:bell", 13, t => {
		sky("#0d0a17", "#110d1e", "#150f25", "#19122c"); tiles("@minecraft:end_stone", 0, 0, 16, 20); tiles("@minecraft:end_stone", 0, 124, 16, 20);
		const M = "%sofa4j:ceiling_mite", walk = seg(t, 0, .34);
		let px = mix(236, 196, walk), py = 124, po = { walk: t * 170, flip: 1 }, mx, my, over = true, turn = 0, flip = false, label, col = "#fff";
		if (t < .34) { mx = mix(30, 194, ease(walk)); my = 24 + Math.abs(wave(t, 22)) * .7; label = walk < .3 ? L("Te ve a 48 bloques", "It sees you from 48 blocks") : L("Avanza por el techo", "It crosses the ceiling"); }
		else if (t < .42) { const k = seg(t, .34, .42); mx = 196; my = mix(24, 114, k * k); over = k < .45; turn = 0; label = L("Se deja caer justo encima", "It drops right above you"); col = "#ff9d8f"; po = {}; }
		else if (t < .66) { const k = seg(t, .42, .66); mx = 196 + ease(Math.min(1, k * 1.4)) * 30; my = 115; over = false; px = 196 + Math.sin(Math.min(1, k * 3) * Math.PI / 2) * 38; py = 124 - Math.sin(k * Math.PI) * 58; po = { fly: wave(t, 3) * .25 }; motes(10, t, 6, (q, i) => [px - 6 + i, py - q * 26, 1 - q, "#c9b3ff"]); label = L("Muerde: 10 de daño y Levitación 5 s", "Its bite: 10 damage, Levitation 5 s"); col = "#ff9d8f"; }
		else { const k = seg(t, .66, 1); mx = 226 - Math.min(1, k * 1.2) * 60; my = 115; over = false; flip = true; px = 256; py = 124; po = { flip: 1 }; icon("minecraft:bell", 286, 112, 24, { turn: Math.sin(k * 60) * .25 * (1 - k) }); motes(3, t, 5, (q, i) => { c.strokeStyle = "rgba(255,214,110," + (1 - q) * .8 + ")"; c.beginPath(); c.arc(286, 112, 10 + q * 90, 0, 7); c.stroke(); }); label = L("Una campana: 10 s sin trepar", "A bell: 10 s without climbing"); col = "#a9e88b"; }
		dude(px, py, po);
		icon(M, mx, my, 34, { over, flip: !flip, turn });
		motes(over ? 8 : 3, t, 3, (q, i) => [mx - 14 + i * 4, my + 12 - q * 22, .8 * (1 - q), i % 2 ? "#b79bff" : "#8a6fe0"]);
		tag(label, 160, 60, col);
	});

	scene("special_raid", "sofa4j:war_horn minecraft:ominous_bottle raidsenhanced:raid_drill_spawn_egg raidsenhanced:golem_of_last_resort_spawn_egg raidsenhanced:zapper_spawn_egg raidsenhanced:raid_blimp_spawn_egg minecraft:crossbow minecraft:iron_axe sofa4j:warlords_key minecraft:totem_of_undying %raidsenhanced:raid_drill %raidsenhanced:golem_of_last_resort %raidsenhanced:zapper %raidsenhanced:raid_blimp", 14, t => {
		sky("#2a1218", "#33161b", "#3d1b1f", "#472023");
		const blow = seg(t, 0, .13), n = 9, f = seg(t, .16, .92) * n, now = Math.min(n - 1, Math.floor(f)), boss = ["raid_drill", "golem_of_last_resort", "zapper"];
		icon("sofa4j:war_horn", 26, 40, 30, { turn: t < .13 ? Math.sin(t * 160) * .06 - .2 : 0 });
		if (t < .13) motes(4, t, 14, (q, i) => { c.strokeStyle = "rgba(255,196,96," + (1 - q) + ")"; c.beginPath(); c.arc(40, 32, 4 + q * 40, -1.1, .5); c.stroke(); });
		bar(12, 60, 28, blow, "#ffc460"); say("2 s", 26, 74, "#ffdf9f");
		for (let i = 0; i < n; i++) {
			const x = 56 + i * 29, on = t > .15 && i <= now, live = t > .15 && i === now && t < .93;
			box(i === n - 1 ? "#8c2a35" : "#0b0a12", x - 1, 97, 28, 34); box(on ? live ? "#6b2a30" : "#57302f" : "#241519", x, 98, 26, 32);
			if (i < n - 2) { icon("minecraft:crossbow", x + 8, 109, 11); icon("minecraft:iron_axe", x + 18, 116, 11); } else icon("raidsenhanced:" + (i === n - 1 ? "raid_blimp" : boss[Math.floor(t * 9) % 3]) + "_spawn_egg", x + 13, 112, 17);
			say("" + (i + 1), x + 13, 129, on ? "#fff" : "#97797b");
		}
		const last = now === n - 1, second = now === n - 2;
		if (t > .15 && t < .93) {
			if (last || second) { const s = last ? 74 : 54; icon("%raidsenhanced:" + (last ? "raid_blimp" : boss[Math.floor(t * 9) % 3]), 214, 50 + wave(t, 6) * 2, s, { flip: 1 }); }
			else for (let i = 0; i < 5; i++) dude(140 + i * 26 + wave(t + i * .13, 3) * 2, 84, { walk: t * 120 + i, col: ["#5a5e66", "#3f6673", "#5d4436"][i % 3], flip: 1, grey: 1 });
		}
		if (t >= .93) { icon("sofa4j:warlords_key", 214, 46, 34); }
		tag(t < .15 ? L("Tócalo con un presagio, o en plena invasión", "Blow it with an omen, or in a raid") : t >= .93 ? L("La Llave del caudillo", "The Warlord's Key") : last ? L("Última oleada: el dirigible", "Last wave: the Raider Blimp") : second ? L("Penúltima: uno de tres jefes", "Before it: one of three bosses") : L("Doble de vida y daño, una oleada más", "Twice the health and damage, one wave more"), 190, 14, t >= .93 ? "#ff8d9b" : "#ffdf9f");
	});

	scene("altar_cycle", "@minecraft:grass_block @minecraft:dirt @minecraft:copper_block @minecraft:lightning_rod[facing=up] @sofa4j:sky_altar[facing=south,awake=true,rain_idol=true,storm_shell=true,sun_idol=true] @sofa4j:sky_altar[facing=south,awake=false] sofa4j:rain_idol sofa4j:storm_shell sofa4j:sun_idol minecraft:redstone_torch", 13, t => {
		const woke = t > .2, clear = ease(seg(t, .56, .64)), day = ["#5c94d6", "#6ea3de", "#82b3e4", "#96c2ea", "#abd1f0", "#c0dff5"], wet = ["#333a47", "#3a414f", "#424957", "#4a525f", "#525a67", "#5a626f"];
		for (let i = 0; i < 6; i++) { box(wet[i], 0, i * 20, W, 21); fade(clear, () => box(day[i], 0, i * 20, W, 21)); }
		if (clear) fade(clear, () => { box("#fff3b0", 252, 14, 20, 20); box("#ffe169", 255, 17, 14, 14); });
		fade(1 - clear, () => { for (let i = 0; i < 90; i++) { const y = (i * 37 + t * 2600 * (1 + i % 3 * .1)) % 130; box("#7f9fd8", (i * 53 + y * .2) % W, y, 1, 5); } });
		tiles("@minecraft:grass_block", 0, 116, 16, 20); tiles("@minecraft:dirt", 0, 132, 16, 20);
		for (const x of [116, 180]) { tiles("@minecraft:copper_block", x, 68, 16, 1, 3); icon("@minecraft:lightning_rod[facing=up]", x + 8, 60, 16); }
		tiles("@minecraft:copper_block", 132, 100, 16, 3);
		icon(woke ? "@sofa4j:sky_altar[facing=south,awake=true,rain_idol=true,storm_shell=true,sun_idol=true]" : "@sofa4j:sky_altar[facing=south,awake=false]", 156, 92, 16);
		if (t > .13 && t < .2) { const k = Math.floor(t * 200) % 3; if (k) { c.strokeStyle = k > 1 ? "#fff" : "#cfe0ff"; c.lineWidth = 2; c.beginPath(); c.moveTo(150, 0); c.lineTo(134, 18); c.lineTo(142, 26); c.lineTo(124, 54); c.stroke(); c.lineWidth = 1; fade(.25, () => box("#fff", 0, 0, W, H)); } }
		["sofa4j:rain_idol", "sofa4j:storm_shell", "sofa4j:sun_idol"].forEach((k, i) => { const p = ease(seg(t, .24 + i * .06, .32 + i * .06)); if (t > .24 + i * .06 && p < 1) icon(k, mix(40 + i * 18, 156, p), mix(40, 90, p) - Math.sin(p * Math.PI) * 26, 15); });
		if (t > .48 && t < .6) { icon("minecraft:redstone_torch", 210, 108, 18, { light: .8 + .4 * Math.abs(wave(t, 14)) }); motes(8, t, 12, (q, i) => [mix(204, 166, q), 98, 1 - q * .5, "#ff4b3a", 2]); }
		if (t > .56 && t < .66) for (const x of [124, 188]) motes(9, t, 8, (q, i) => [x + Math.cos(i * 2.1) * q * 15, 54 - q * 18, 1 - q, "#ffe58a"]);
		if (t > .66) { bar(110, 128, 92, seg(t, .66, .97), "#e0a04a"); }
		tag(t < .2 ? L("Un rayo en una vara lo despierta", "Lightning on a rod wakes it") : t < .46 ? L("Cada hallazgo abre un clima", "Each find opens a weather") : t < .66 ? L("Un pulso hace lo elegido", "A pulse does what you picked") : L("Descansa un día: 20 minutos", "It rests a day: 20 minutes"), 156, 24);
	});

	scene("builders_wand", "@minecraft:grass_block @minecraft:dirt @minecraft:stone_bricks sofa4j:builders_wand minecraft:stone_bricks", 9, t => {
		for (let i = 0; i < 6; i++) box(["#5c94d6", "#6ea3de", "#82b3e4", "#96c2ea", "#abd1f0", "#c0dff5"][i], 0, i * 20, W, 21);
		tiles("@minecraft:grass_block", 0, 116, 14, 23); tiles("@minecraft:dirt", 0, 130, 14, 23);
		const X = 118, Y = 116, s = 14, cols = 11, rows = 6, grow = ease(seg(t, .2, .5)), cw = Math.max(1, Math.round(grow * cols)), ch = Math.max(1, Math.round(grow * rows)), built = t > .58;
		if (t > .14 && !built) { fade(.45, () => { for (let j = 0; j < ch; j++) tiles("@minecraft:stone_bricks", X, Y - (j + 1) * s, s, cw); }); c.strokeStyle = "#e8d6ff"; c.strokeRect(X + .5, Y - ch * s + .5, cw * s - 1, ch * s - 1); motes(14, t, 5, (q, i) => [X + i / 14 * cw * s, Y - ch * s - q * 12, 1 - q, "#c9a8ff"]); }
		if (built) { const n = Math.floor(seg(t, .58, .74) * cols * rows); for (let i = 0; i < n; i++) { const x = X + (i % cols) * s + 7, y = Y - Math.floor(i / cols) * s - 7; icon("@minecraft:stone_bricks", x, y, s); } motes(26, seg(t, .58, .76), 1, (q, i) => [76 + Math.cos(i * .7) * q * 26, 92 + Math.sin(i * .7) * q * 20, 1 - q, "#d9bcff", 2]); }
		dude(62, 116, { arm: 1 }); icon("sofa4j:builders_wand", 74, 98, 20);
		const px = t < .14 ? X + 7 : X + cw * s - 7, py = t < .14 ? Y - 7 : Y - ch * s + 7;
		if (!built) { box("#fff", px - 5, py - .5, 11, 1); box("#fff", px, py - 5.5, 1, 11); if (t > .1 && t < .16 || t > .54) { c.strokeStyle = "#fff"; c.strokeRect(px - 7.5, py - 7.5, 16, 16); } }
		if (built) say(cols + " × " + rows + " = " + cols * rows, X + cols * s / 2, Y - rows * s / 2 + 5, "#fff", "center", 16);
		tag(t < .18 ? L("Primer clic: una esquina", "First click: a corner") : t < .54 ? L("Apunta a la otra esquina", "Aim at the other corner") : !built ? L("Segundo clic", "Second click") : L("Un muro de una vez", "A wall at once"), 196, 16, "#e8d6ff");
	});

	// ---- running them ----
	PR.scenes = () => {
		const all = $$(".anim");
		if (!all.length) return;
		const base = $("link[rel=stylesheet]").href.replace(/style\.css.*/, ""), pic = (k, f) => new Promise(ok => { const i = new Image(); i.onload = ok; i.onerror = ok; i.src = base + f; sheets[k] = i; });
		Promise.all([pic("f", "icons.png"), pic("b", "blocks.png"), document.fonts.load('8px "PR Pixel"')]).then(() => all.forEach(el => {
			const s = scenes[el.dataset.canvas], cv = $("canvas", el), g = cv.getContext("2d");
			const below = $(".now", el);
			let on = false, run = !calm.matches, at = calm.matches ? .5 : 0, last = 0;
			const paint = () => {
				const k = Math.max(1, Math.ceil(cv.clientWidth * Math.min(devicePixelRatio || 1, 2) / W));
				if (cv.width !== W * k) { cv.width = W * k; cv.height = H * k; }
				c = g; g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.lineWidth = 1;
				told = below.offsetParent ? "" : null;
				s.draw(at);
				if (told !== null && below.textContent !== told) below.textContent = told;
			};
			const step = t => {
				if (!on || !run) return;
				requestAnimationFrame(step);
				if (t - last < 30) return;
				at = (at + Math.min(100, t - last) / 1000 / s.seconds) % 1; last = t; paint();
			};
			el.classList.toggle("off", !run);
			const toggle = () => { run = !run; el.classList.toggle("off", !run); if (run) requestAnimationFrame(t => { last = t; step(t); }); };
			$(".pp", el).onclick = toggle; cv.onclick = toggle;
			cv.prAt = t => { at = t; run = false; paint(); };
			PR.watch(cv, v => { on = v; if (v) { paint(); if (run) requestAnimationFrame(t => { last = t; step(t); }); } });
		}));
	};
})();
