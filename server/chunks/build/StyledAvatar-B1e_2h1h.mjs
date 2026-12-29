import { s as ssrRenderList } from './render-list-CU81B7uj.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, w as ssrRenderAttrs, v as mergeProps, u as unref, g as ssrRenderComponent, a2 as ssrRenderClass, Y as ssrRenderAttr, a5 as ssrRenderStyle, D as computed, ad as useId, V as useSSRContext } from '../_/vue.mjs';

// app/components/LevelFrame.vue?vue&type=script&setup=true&lang.ts
var LevelFrame_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "LevelFrame",
	__ssrInlineRender: true,
	props: { level: {} },
	setup(__props) {
		const rank = computed(() => __props.level / 10);
		const metals = [
			[
				"#414a58",
				"#8795a7",
				"#e4edf9",
				"#cae2ff"
			],
			[
				"#743924",
				"#cd7647",
				"#ffdb95",
				"#ff9e59"
			],
			[
				"#095044",
				"#22aa7a",
				"#b0ffb3",
				"#50ffab"
			],
			[
				"#17428b",
				"#499de1",
				"#d5ffff",
				"#6fffff"
			],
			[
				"#9a4810",
				"#eda329",
				"#fff5a8",
				"#ffcb47"
			],
			[
				"#292b93",
				"#5778ff",
				"#bdefff",
				"#6cfaff"
			],
			[
				"#5d1988",
				"#b652fc",
				"#fdd1ff",
				"#fc8bff"
			],
			[
				"#882138",
				"#ff5542",
				"#ffe182",
				"#ffb11b"
			],
			[
				"#204784",
				"#4bd9cc",
				"#ddfff0",
				"#9c8bff"
			],
			[
				"#b04312",
				"#ffad31",
				"#fff9bd",
				"#5afaff"
			]
		];
		const ink = computed(() => metals[rank.value - 1] ?? metals[0]);
		const id = useId();
		const metal = "url(#" + id + "-metal)";
		const gem = "url(#" + id + "-gem)";
		const sparks = [
			14,
			111,
			190,
			262,
			301
		];
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<svg${ssrRenderAttrs(mergeProps({
				class: ["level-rim", {
					high: unref(rank) >= 6,
					apex: unref(rank) === 10
				}],
				style: { "--light": unref(ink)[3] },
				viewBox: "0 0 128 128",
				fill: "none",
				"aria-hidden": "true",
				focusable: "false"
			}, _attrs), "svg")} data-v-fd76c5ae><defs data-v-fd76c5ae><linearGradient${ssrRenderAttr("id", unref(id) + "-metal")} x1=".2" y1="0" x2=".73" y2="1" data-v-fd76c5ae><stop${ssrRenderAttr("stop-color", unref(ink)[2])} data-v-fd76c5ae></stop><stop offset=".22"${ssrRenderAttr("stop-color", unref(ink)[1])} data-v-fd76c5ae></stop><stop offset=".42"${ssrRenderAttr("stop-color", unref(ink)[0])} data-v-fd76c5ae></stop><stop offset=".56"${ssrRenderAttr("stop-color", unref(ink)[2])} data-v-fd76c5ae></stop><stop offset=".78"${ssrRenderAttr("stop-color", unref(ink)[1])} data-v-fd76c5ae></stop><stop offset="1"${ssrRenderAttr("stop-color", unref(ink)[0])} data-v-fd76c5ae></stop></linearGradient><linearGradient${ssrRenderAttr("id", unref(id) + "-gem")} x1="0" y1="0" x2=".4" y2="1" data-v-fd76c5ae><stop stop-color="#fff" data-v-fd76c5ae></stop><stop offset=".45"${ssrRenderAttr("stop-color", unref(ink)[3])} data-v-fd76c5ae></stop><stop offset="1"${ssrRenderAttr("stop-color", unref(ink)[0])} data-v-fd76c5ae></stop></linearGradient></defs>`);
			if (unref(rank) >= 5) {
				_push(`<g class="sun"${ssrRenderAttr("stroke", unref(ink)[3])} stroke-linecap="round" data-v-fd76c5ae><!--[-->`);
				ssrRenderList(unref(rank) >= 9 ? 36 : 20, (i) => {
					_push(`<path${ssrRenderAttr("transform", "rotate(" + i * (unref(rank) >= 9 ? 10 : 18) + " 64 64)")}${ssrRenderAttr("d", i % 2 ? "M64 16V10" : "M64 16V6")}${ssrRenderAttr("stroke-width", i % 2 ? 1 : 2)} data-v-fd76c5ae></path>`);
				});
				_push(`<!--]--></g>`);
			} else _push(`<!---->`);
			_push(`<!--[-->`);
			ssrRenderList([1, -1], (side) => {
				_push(`<g${ssrRenderAttr("transform", side === 1 ? "" : "translate(128 0) scale(-1 1)")} stroke="#100f23" stroke-width="1.5" stroke-linejoin="round" data-v-fd76c5ae>`);
				if (unref(rank) === 3) {
					_push(`<g${ssrRenderAttr("fill", metal)} data-v-fd76c5ae><!--[-->`);
					ssrRenderList(4, (i) => {
						_push(`<path${ssrRenderAttr("transform", "rotate(" + (i * 14 - 50) + " 64 64)")} d="M20 74Q9 71 9 57Q21 60 20 74Z" data-v-fd76c5ae></path>`);
					});
					_push(`<!--]--></g>`);
				} else _push(`<!---->`);
				if (unref(rank) === 4 || unref(rank) === 7 || unref(rank) === 9) {
					_push(`<g data-v-fd76c5ae><!--[-->`);
					ssrRenderList(unref(rank) === 4 ? 2 : 4, (i) => {
						_push(`<g${ssrRenderAttr("transform", "rotate(" + (i * 20 - 46) + " 64 64)")} data-v-fd76c5ae><path${ssrRenderAttr("fill", metal)} d="M21 71L9 64 6 49 17 55 23 67Z" data-v-fd76c5ae></path><path${ssrRenderAttr("fill", gem)} stroke="none" d="M8 53L16 57 20 68Z" data-v-fd76c5ae></path></g>`);
					});
					_push(`<!--]--></g>`);
				} else _push(`<!---->`);
				if (unref(rank) === 6 || unref(rank) === 8) _push(`<g data-v-fd76c5ae><path${ssrRenderAttr("fill", metal)} d="M23 90L5 65 13 65 3 35 26 51 18 53 24 72 16 72Z" data-v-fd76c5ae></path><path${ssrRenderAttr("fill", unref(ink)[3])} stroke="none" d="M18 77L9 67H16L7 41 21 51H15L21 69H13Z" data-v-fd76c5ae></path></g>`);
				else _push(`<!---->`);
				if (unref(rank) >= 8) {
					_push(`<g${ssrRenderAttr("fill", metal)} data-v-fd76c5ae><path d="M25 67L6 46 1 19 24 38 32 51ZM27 86L11 77 5 61 24 70Z" data-v-fd76c5ae></path><path${ssrRenderAttr("fill", gem)} stroke="none" d="M5 26L23 43 25 52 10 43ZM8 47L26 58 26 64Z" data-v-fd76c5ae></path>`);
					if (unref(rank) === 10) _push(`<path d="M23 46L8 16 28 24 38 41ZM31 99L15 95 5 79 23 87Z" data-v-fd76c5ae></path>`);
					else _push(`<!---->`);
					if (unref(rank) === 10) _push(`<path${ssrRenderAttr("fill", gem)} stroke="none" d="M12 19L27 27 32 37Z" data-v-fd76c5ae></path>`);
					else _push(`<!---->`);
					_push(`</g>`);
				} else _push(`<!---->`);
				_push(`</g>`);
			});
			_push(`<!--]--><circle cx="64" cy="64" r="42" stroke="#0a1120" stroke-width="10" data-v-fd76c5ae></circle><circle cx="64" cy="64" r="42"${ssrRenderAttr("stroke", metal)} stroke-width="7" data-v-fd76c5ae></circle><circle cx="64" cy="64" r="39"${ssrRenderAttr("stroke", unref(ink)[2])} stroke-width="1.5" data-v-fd76c5ae></circle>`);
			if (unref(rank) >= 2) _push(`<circle cx="64" cy="64" r="45"${ssrRenderAttr("stroke", unref(ink)[2])} stroke-width="2.5"${ssrRenderAttr("stroke-dasharray", unref(rank) >= 5 ? "16 3 2 2" : "5 12")} data-v-fd76c5ae></circle>`);
			else _push(`<!---->`);
			if (unref(rank) >= 4) _push(`<circle cx="64" cy="64" r="42"${ssrRenderAttr("stroke", unref(ink)[0])} stroke-width="2" stroke-dasharray="2 4" data-v-fd76c5ae></circle>`);
			else _push(`<!---->`);
			if (unref(rank) >= 6) _push(`<circle class="orbit" cx="64" cy="64" r="40"${ssrRenderAttr("stroke", unref(ink)[3])} stroke-width="2" stroke-linecap="round" stroke-dasharray="24 39" data-v-fd76c5ae></circle>`);
			else _push(`<!---->`);
			if (unref(rank) >= 2) {
				_push(`<g stroke="#11142b" stroke-width="1.6"${ssrRenderAttr("fill", metal)} data-v-fd76c5ae><!--[-->`);
				ssrRenderList(unref(rank) >= 5 ? [
					45,
					90,
					135,
					225,
					270,
					315
				] : [90, 270], (angle) => {
					_push(`<g${ssrRenderAttr("transform", "rotate(" + angle + " 64 64)")} data-v-fd76c5ae><path d="M56 21L64 13 72 21 64 26Z" data-v-fd76c5ae></path>`);
					if (unref(rank) >= 3) _push(`<path stroke="none"${ssrRenderAttr("fill", gem)} d="M60 21L64 16 68 21 64 24Z" data-v-fd76c5ae></path>`);
					else _push(`<!---->`);
					_push(`</g>`);
				});
				_push(`<!--]--></g>`);
			} else _push(`<!---->`);
			if (unref(rank) >= 5) {
				_push(`<g${ssrRenderAttr("fill", metal)} stroke="#1b1020" stroke-width="1.7" stroke-linejoin="round" data-v-fd76c5ae>`);
				if (unref(rank) >= 7) _push(`<path d="M48 22L33 8 53 13 64 2 75 13 95 8 80 22 64 24Z" data-v-fd76c5ae></path>`);
				else _push(`<!---->`);
				if (unref(rank) === 10) _push(`<path d="M45 24L28 21 21 5 39 15 46 4 55 14H73L82 4 89 15 107 5 100 21 83 24 64 20Z" data-v-fd76c5ae></path>`);
				else _push(`<!---->`);
				_push(`<path d="M50 24L43 9 57 16 64 3 71 16 85 9 78 24 64 21Z" data-v-fd76c5ae></path><path class="heart"${ssrRenderAttr("fill", gem)} d="M64 7L72 18 64 28 56 18Z" data-v-fd76c5ae></path><path fill="white" stroke="none" d="M64 10L63 19 59 18Z" data-v-fd76c5ae></path></g>`);
			} else _push(`<!---->`);
			if (unref(rank) >= 3) {
				_push(`<g${ssrRenderAttr("fill", metal)} stroke="#101026" stroke-width="1.6" data-v-fd76c5ae>`);
				if (unref(rank) >= 6) _push(`<path d="M64 116L39 108 30 95 48 101 64 103 80 101 98 95 89 108Z" data-v-fd76c5ae></path>`);
				else _push(`<!---->`);
				_push(`<path d="M45 102L57 104 64 100 71 104 83 102 73 113 64 121 55 113Z" data-v-fd76c5ae></path><path${ssrRenderAttr("fill", gem)} class="${ssrRenderClass({ heart: unref(rank) >= 7 })}" d="M64 104L71 109 64 118 57 109Z" data-v-fd76c5ae></path></g>`);
			} else _push(`<!---->`);
			if (unref(rank) >= 7) {
				_push(`<g fill="white" data-v-fd76c5ae><!--[-->`);
				ssrRenderList(sparks, (angle, i) => {
					_push(`<g${ssrRenderAttr("transform", "rotate(" + angle + " 64 64)")} data-v-fd76c5ae><path class="spark" style="${ssrRenderStyle({ animationDelay: -i * .63 + "s" })}" d="M64 8L65.5 15 70 17 65.5 18 64 25 62.5 18 58 17 62.5 15Z" data-v-fd76c5ae></path></g>`);
				});
				_push(`<!--]--></g>`);
			} else _push(`<!---->`);
			_push(`</svg>`);
		};
	}
});
// app/components/LevelFrame.vue
var _sfc_setup$2 = LevelFrame_vue_vue_type_script_setup_true_lang_default.setup;
LevelFrame_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/LevelFrame.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var LevelFrame_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(LevelFrame_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-fd76c5ae"]]), { __name: "LevelFrame" });
var skins = [
	[
		"#ffe2bd",
		"#f4ab87",
		"#ff9282"
	],
	[
		"#ffc998",
		"#e58a68",
		"#ff857d"
	],
	[
		"#efa572",
		"#be6148",
		"#e67158"
	],
	[
		"#c97e55",
		"#974741",
		"#d75750"
	],
	[
		"#99553e",
		"#73333b",
		"#c6524c"
	],
	[
		"#f9d4b8",
		"#e59c84",
		"#fc888e"
	]
];
var hair = [
	[
		"#27233f",
		"#3d3956",
		"#625a7b"
	],
	[
		"#3b2030",
		"#733d37",
		"#b86b46"
	],
	[
		"#8c4334",
		"#e68430",
		"#ffda68"
	],
	[
		"#48204a",
		"#b93665",
		"#ff7995"
	],
	[
		"#291e51",
		"#6c45bc",
		"#b08aff"
	],
	[
		"#182849",
		"#185782",
		"#38bdce"
	],
	[
		"#5b5479",
		"#b4b1ce",
		"#fff6e3"
	],
	[
		"#7b2438",
		"#de4730",
		"#ff9d49"
	],
	[
		"#18374b",
		"#148b84",
		"#56edbf"
	],
	[
		"#3e2d64",
		"#dc75bd",
		"#ffbbd9"
	]
];
var outfits = [
	[
		"#422575",
		"#8d51df",
		"#c894ff"
	],
	[
		"#145668",
		"#16b9a2",
		"#75ffca"
	],
	[
		"#8f214f",
		"#ee4168",
		"#ff92a0"
	],
	[
		"#244391",
		"#388deb",
		"#86dcff"
	],
	[
		"#a34430",
		"#ff922e",
		"#ffea75"
	],
	[
		"#285634",
		"#74ca45",
		"#d1ff71"
	],
	[
		"#273653",
		"#555579",
		"#abb4d7"
	]
];
var skies = [
	[
		"#6248bf",
		"#9879f5",
		"#d0a6ff"
	],
	[
		"#128795",
		"#2bc7be",
		"#85fae3"
	],
	[
		"#225bad",
		"#449ce7",
		"#83ddff"
	],
	[
		"#bd417d",
		"#f078a1",
		"#ffc397"
	],
	[
		"#d96839",
		"#ffac50",
		"#ffe588"
	],
	[
		"#318657",
		"#6ac868",
		"#c4f575"
	],
	[
		"#454aab",
		"#7478df",
		"#f29ecf"
	],
	[
		"#753497",
		"#c35eca",
		"#ffb8ed"
	]
];
var fringes = [
	[
		".......###...##...",
		"....###hHh###h#...",
		"..##HHHhhhhhhhd#..",
		".#hHHhhhhhhhhhhh#.",
		".#hhhhhhhhdhhhhhd#",
		"#hHhhhdhhdhhhdhhd#",
		"#hhhhdhhdhhdd.hdd#",
		"#hhd.hdd.dd...dd#.",
		"#hd..d.........d#.",
		".#d............d#."
	],
	[
		"......######......",
		"....##HHHhhh##....",
		"..##HHhhhhhhhH##..",
		".#hHhhhhhhhhhhhH#.",
		".#hhhhhhhhhhhhhhd#",
		"#hHHhhHhhhHhhhhhd#",
		"#hhhhhhhhhhhhhhdh#",
		"#hdhhddhhddhhhddh#",
		"#hdd..d...d...ddh#",
		"#hd............dh#"
	],
	[
		".....#######......",
		"...##HHHhhhh##....",
		"..#HHhhhhhhhhd##..",
		".#Hhhhhhhhhhdhhh#.",
		".#hhhhhhhhhdhhHhh#",
		"#hhHHhhhhd..dhhhh#",
		"#hhhhhhdd....dhhd#",
		"#hhhhhdd......dhd#",
		"#hhddd.........dd#",
		"#hdd...........dd#"
	],
	[
		"....###..####.....",
		"..##hHh##hHhh##...",
		".#hHhhHhhhhhHhh##.",
		".#hhhhhhhdhhhhHhh#",
		"#hHHhhdhhhhddhhhd#",
		"#hhhhdhhHHdhhhhdd#",
		".#hhd.hhhhd.hhdhh#",
		"#hhd...ddd...ddhd#",
		"#hd............dd#",
		".#d............d#."
	],
	[
		"......######......",
		"....##hhhhhh##....",
		"...#HHhhhHhhhh#...",
		"..#Hhhhhhhhhhhh#..",
		".#hhhhhhhhhhhhhd#.",
		".#hhddhhhhddhhdd#.",
		".#hd..dddd..dddd#.",
		".#d............d#.",
		".#d............d#.",
		".#d............d#."
	]
];
var hats = [
	[
		"......######......",
		"....##JJJjjj##....",
		"...#JJjjjjjjjk#...",
		"..#JJjjjjjjjjjk#..",
		"..#Jjjjjjjjjjjk#..",
		".################.",
		"#JJjJjJjJjJjJjjjk#",
		"#jjjjjjjjjjjjkkjk#",
		".################."
	],
	[
		"......#######.....",
		"....##JJjjjjj##...",
		"...#JJjjjwjjjjk#..",
		"..#JJjjjwwwjjjkk#.",
		"..#Jjjjwwjwwjjkk#.",
		".#jjjjjjjjjjjkkk#.",
		".##############k#.",
		"#JJJJjjjjjjjjjk##.",
		".##############..."
	],
	[
		"..##..........##..",
		".#jk#........#kj#.",
		".#jJk#......#kJj#.",
		".#jJJk######kJJj#.",
		".#jjjjjjjjjjjjjk#.",
		".#jJJjjjjjjjjjjk#.",
		".#jj##########kk#.",
		"..##..........##.."
	]
];
function picker(id) {
	let state = 0x811c9dc5;
	for (const char of id.toLowerCase()) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
	return (count) => {
		state = Math.imul(state, 1664525) + 0x3c6ef35f >>> 0;
		return Math.floor(state / 4294967296 * count);
	};
}
function avatarLayers(id) {
	const pick = picker(id);
	const [s, t, c] = skins[pick(skins.length)];
	const [d, h, H] = hair[pick(hair.length)];
	const [k, j, J] = outfits[pick(outfits.length)];
	const [a, b, g] = skies[pick(skies.length)];
	const palette = {
		s,
		t,
		c,
		d,
		h,
		H,
		k,
		j,
		J,
		a,
		b,
		g,
		"#": "#18142c",
		w: "#fffcf4"
	};
	const pixels = Array.from({ length: 24 }, (_, y) => Array(24).fill(y < 9 ? a : y < 16 ? b : g));
	const flip = pick(2);
	function stamp(x, y, rows) {
		rows.forEach((row, dy) => {
			for (let dx = 0; dx < row.length; dx++) {
				const key = row[dx];
				if (key !== ".") pixels[y + dy][flip ? 23 - x - dx : x + dx] = palette[key];
			}
		});
	}
	stamp(1, 3 + pick(4), [
		".w.",
		"www",
		".w."
	]);
	stamp(21, 2 + pick(5), ["w"]);
	stamp(22, 10 + pick(4), ["w"]);
	stamp(1, 12 + pick(4), ["g"]);
	const fringe = pick(fringes.length);
	if (fringe === 1 || fringe === 2 || pick(4) === 0) {
		for (let y = 10; y < 22; y++) stamp(3, y, ["#hd............dh#"]);
		stamp(4, 17, [
			"hddddddddddddddh",
			"hddddddddddddddh",
			"dddddddddddddddd",
			"dddddddddddddddd"
		]);
	}
	stamp(2, 19, [
		".....##########.....",
		"...##JJ#tttt#Jj##...",
		"..#JJjjj#ss#jjjjk#..",
		".#Jjjjjjk##kjjjjkk#.",
		"#jjjkjwjjkkjjwjkjkk#"
	]);
	if (pick(3) === 0) stamp(6, 20, [
		"#JJjjjjjjjk#",
		"#jjjjjjjkkk#",
		".########k#.",
		"........#jk#"
	]);
	stamp(3, 7, [
		"..##############..",
		".#tttttttttttttt#.",
		".#tsssssssssssst#.",
		".#tsssssssssssst#.",
		".#ssssssssssssst#.",
		"##ssssssssssssst##",
		"#tsssssssssssssst#",
		"#tssssssssssssstt#",
		".#tsccsssstsccst#.",
		"..#ssssssssssst#..",
		"..#tssssssssstt#..",
		"...#tssssssstt#...",
		"....##tttttt##....",
		"......######......"
	]);
	stamp(3, 2, fringes[fringe]);
	const eyes = pick(7);
	const eye = eyes === 0 ? [
		".##.",
		"#..#",
		"...."
	] : eyes === 1 ? [
		"###.",
		".w#.",
		".##."
	] : [
		".w#.",
		".##.",
		".##."
	];
	stamp(7, 12, eye);
	stamp(13, 12, eye);
	if (eyes !== 0 && pick(2)) stamp(7, 10, [".dd....dd."]);
	stamp(10, 16, [
		["....", ".##."],
		["#..#", ".##."],
		["####", ".cc."],
		["...#", ".##."]
	][pick(4)]);
	const extra = pick(10);
	if (extra < hats.length) stamp(3, 1, hats[extra]);
	if (extra === 3 || extra === 4) stamp(2, 9, [
		".#................#.",
		".#................#.",
		"###..............###",
		"#Jj#............#jJ#",
		"#Jj#............#jJ#",
		"#jj#............#jj#",
		"#jk#............#kj#",
		".##..............##."
	]);
	if (extra === 5) stamp(4, 7, [
		".w.",
		"wJw",
		".w."
	]);
	if (extra === 6) stamp(5, 7, [
		"JJJ",
		"...",
		"JJJ"
	]);
	if (pick(5) === 0) stamp(5, 11, [
		"..####..####..",
		"##....##....##",
		".#....##....#.",
		".#....##....#.",
		"..####..####.."
	]);
	const paths = /* @__PURE__ */ new Map();
	pixels.forEach((row, y) => {
		for (let x = 0; x < row.length;) {
			const color = row[x];
			let end = x + 1;
			while (end < row.length && row[end] === color) end++;
			paths.set(color, (paths.get(color) ?? "") + `M${x} ${y}H${end}v1H${x}Z`);
			x = end;
		}
	});
	return Array.from(paths, ([fill, path]) => ({
		fill,
		path
	}));
}
function downloadAvatar(id) {
	const scale = 32;
	const canvas = (void 0).createElement("canvas");
	canvas.width = canvas.height = 768;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("Canvas unavailable");
	context.scale(scale, scale);
	for (const { fill, path } of avatarLayers(id)) {
		context.fillStyle = fill;
		context.fill(new Path2D(path));
	}
	const link = (void 0).createElement("a");
	link.download = "gora-avatar.png";
	link.href = canvas.toDataURL("image/png");
	link.click();
}
// ../../packages/web/PlayerAvatar.vue?vue&type=script&setup=true&lang.ts
var PlayerAvatar_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "PlayerAvatar",
	__ssrInlineRender: true,
	props: { id: {} },
	setup(__props) {
		const layers = computed(() => avatarLayers(__props.id));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<svg${ssrRenderAttrs(mergeProps({
				class: "player-avatar",
				viewBox: `0 0 ${unref(24)} ${unref(24)}`,
				"shape-rendering": "crispEdges",
				"aria-hidden": "true",
				focusable: "false"
			}, _attrs), "svg")} data-v-09073c9d><!--[-->`);
			ssrRenderList(layers.value, (layer) => {
				_push(`<path${ssrRenderAttr("fill", layer.fill)}${ssrRenderAttr("d", layer.path)} data-v-09073c9d></path>`);
			});
			_push(`<!--]--></svg>`);
		};
	}
});
// ../../packages/web/PlayerAvatar.vue
var _sfc_setup$1 = PlayerAvatar_vue_vue_type_script_setup_true_lang_default.setup;
PlayerAvatar_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../../packages/web/PlayerAvatar.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var PlayerAvatar_default = /*#__PURE__*/ _plugin_vue_export_helper_default(PlayerAvatar_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-09073c9d"]]);
// ../../packages/web/cosmetics.ts
var themes = {
	frost: {
		title: "Полярная ночь",
		frames: [
			"cut",
			"circle",
			"oct",
			"circle",
			"oct"
		],
		ink: "#49ebff",
		deep: "#1554ac",
		names: [
			"Иней",
			"Мята",
			"Айсберг",
			"Аврора",
			"Полярная звезда"
		],
		colors: [
			"#e0f4ff",
			"#74ffd2",
			"#61caff",
			"#bd9aff",
			"#ffde80"
		]
	},
	neon: {
		title: "Неон-сити",
		frames: [
			"cut",
			"square",
			"circle",
			"cut",
			"cut"
		],
		ink: "#ff80ed",
		deep: "#8421d9",
		names: [
			"Хром",
			"Матрица",
			"Импульс",
			"Ультрафиолет",
			"Сверхновая"
		],
		colors: [
			"#f8eaff",
			"#89ff80",
			"#8baaff",
			"#fa84ff",
			"#ffc058"
		]
	},
	sun: {
		title: "Затерянный храм",
		frames: [
			"square",
			"circle",
			"cut",
			"oct",
			"circle"
		],
		ink: "#ffb548",
		deep: "#cd4122",
		names: [
			"Кварц",
			"Нефрит",
			"Лазурит",
			"Аметист",
			"Сердце солнца"
		],
		colors: [
			"#fff2d8",
			"#c0ff78",
			"#63e0ff",
			"#e1a3ff",
			"#ffaf53"
		]
	},
	forest: {
		title: "Зачарованный лес",
		frames: [
			"cut",
			"square",
			"oct",
			"circle",
			"circle"
		],
		ink: "#82f6af",
		deep: "#075c43",
		names: [
			"Утренний туман",
			"Грибная поляна",
			"Водопад",
			"Глициния",
			"Древо жизни"
		],
		colors: [
			"#c5ded0",
			"#a0f451",
			"#42efff",
			"#f6a0ff",
			"#ffe879"
		]
	},
	racing: {
		title: "Гран-при",
		frames: [
			"cut",
			"circle",
			"oct",
			"square",
			"cut"
		],
		ink: "#54e9ff",
		deep: "#124db4",
		names: [
			"Гавань Монако",
			"Дождевые шины",
			"О Руж",
			"Пит-стоп",
			"Ночной финиш"
		],
		colors: [
			"#ff9b50",
			"#d2a2ff",
			"#56efa2",
			"#ff7277",
			"#2af5ff"
		]
	},
	newyear: {
		title: "Новый год",
		frames: [
			"circle",
			"circle",
			"circle",
			"circle",
			"circle"
		],
		ink: "#ff9dbf",
		deep: "#9e164f",
		names: [
			"Мандарины",
			"Ёлка на площади",
			"Пряничный город",
			"Бой курантов",
			"Новогодний салют"
		],
		colors: [
			"#ffa34d",
			"#53e6ac",
			"#ff829d",
			"#8ccaff",
			"#ff73d1"
		]
	},
	magic: {
		title: "Гарри Поттер",
		frames: [
			"circle",
			"circle",
			"circle",
			"circle",
			"circle"
		],
		ink: "#c4adff",
		deep: "#503395",
		names: [
			"Совиная почта",
			"Хогвартс-экспресс",
			"Зельеварение",
			"Большой зал",
			"Хогвартс"
		],
		colors: [
			"#ffcc89",
			"#ff7772",
			"#58f19c",
			"#c19aff",
			"#73fff2"
		]
	},
	citadel: {
		title: "Последний рейд",
		frames: [
			"circle",
			"circle",
			"circle",
			"circle",
			"circle"
		],
		ink: "#f99bff",
		deep: "#701693",
		names: [
			"Привал",
			"Стражи моста",
			"Горнило",
			"Врата Бездны",
			"Затмение дракона"
		],
		colors: [
			"#ffb96a",
			"#96caff",
			"#ff7452",
			"#4df2cf",
			"#f78bff"
		]
	},
	ruins: {
		title: "После людей",
		frames: [
			"circle",
			"circle",
			"circle",
			"circle",
			"circle"
		],
		ink: "#67ffcb",
		deep: "#064b58",
		names: [
			"Шоссе на рассвете",
			"Конечная станция",
			"Парк без билетов",
			"Последний сигнал",
			"Северное сияние"
		],
		colors: [
			"#ffa581",
			"#7feec0",
			"#ffe375",
			"#ff7a99",
			"#58ffdb"
		]
	},
	vhs: {
		title: "Видеопрокат 90-х",
		frames: [
			"circle",
			"circle",
			"circle",
			"circle",
			"circle"
		],
		ink: "#77f0ff",
		deep: "#a91b67",
		names: [
			"Второй джойстик",
			"Сторона Б",
			"На двое суток",
			"Антенны на крыше",
			"Ночной сеанс"
		],
		colors: [
			"#ffce87",
			"#ff89e6",
			"#77f4b2",
			"#ff905c",
			"#69eaff"
		]
	}
};
var rarities = {
	common: {
		label: "Обычный",
		color: "#e5ecf6"
	},
	uncommon: {
		label: "Необычный",
		color: "#73ef91"
	},
	rare: {
		label: "Редкий",
		color: "#70b6ff"
	},
	epic: {
		label: "Эпический",
		color: "#d79bff"
	},
	legendary: {
		label: "Легендарный",
		color: "#ffbb47"
	}
};
var slots = {
	frame: "Рамка",
	background: "Фон",
	nickname: "Цвет ника"
};
var tiers = Object.keys(rarities);
var collections = Object.keys(themes);
var slotKeys = Object.keys(slots);
var tier = (style) => tiers.indexOf(style.rarity);
var itemName = (style) => themes[style.theme].names[tier(style)];
var tint = (style) => themes[style.theme].colors[tier(style)];
var frameShape = (style) => themes[style.theme].frames[tier(style)];
var artPath = (style, kind) => `/cosmetics/${style.theme}-${style.rarity}-${kind}.png`;
function stackInventory(items, selected = {}) {
	const groups = /* @__PURE__ */ new Map();
	for (const item of items) {
		const key = `${item.theme}:${item.slot}:${item.rarity}`;
		const copies = groups.get(key);
		if (copies) copies.push(item);
		else groups.set(key, [item]);
	}
	return Array.from(groups, ([key, copies]) => {
		const picked = copies.find((copy) => copy.id === selected[key]);
		const worn = copies.find((copy) => copy.equipped);
		const item = picked ?? worn ?? copies[0];
		return {
			key,
			item,
			copies,
			keep: worn ?? item
		};
	});
}
function nickAttrs(style) {
	if (!style) return;
	const color = tint(style);
	return {
		style: {
			color,
			textShadow: style.rarity === "epic" ? "0 0 14px " + color + "88" : void 0
		},
		"data-legendary-nick": style.rarity === "legendary" ? style.theme : void 0
	};
}
// app/cosmetics.ts
function craftRecipes(items, rules) {
	const stacks = stackInventory(items);
	return tiers.flatMap((source) => {
		const target = rules.upgrades[source];
		if (!target) return [];
		const groups = stacks.filter(({ item }) => item.rarity === source).map(({ key, copies, keep }) => {
			const spares = copies.filter((copy) => !copy.equipped && copy.id !== keep.id);
			return {
				key,
				item: keep,
				available: keep.equipped ? spares : [...spares, keep],
				spares,
				total: copies.length
			};
		}).filter((group) => group.available.length);
		return [{
			source,
			target,
			groups,
			count: groups.reduce((sum, group) => sum + group.available.length, 0)
		}];
	});
}
function craftExtras(groups, selected, limit) {
	const used = new Set(selected.map((item) => item.id));
	return groups.flatMap((group) => group.spares).filter((item) => !used.has(item.id)).slice(0, Math.max(0, limit - used.size));
}
function isCollectionAchievement({ project }) {
	return project === "shop" || project === "inventory";
}
var key = ({ theme, slot, rarity }) => [
	theme,
	slot,
	rarity
].join(":");
function collectionAlbum(collected) {
	const found = new Set(collected.map(key));
	return collections.map((theme) => {
		const designs = slotKeys.flatMap((slot) => tiers.map((rarity) => {
			const item = {
				theme,
				slot,
				rarity
			};
			return {
				item,
				key: key(item),
				found: found.has(key(item))
			};
		}));
		return {
			theme,
			designs,
			count: designs.filter((d) => d.found).length
		};
	});
}
// app/components/StyledAvatar.vue?vue&type=script&setup=true&lang.ts
var StyledAvatar_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "StyledAvatar",
	__ssrInlineRender: true,
	props: {
		id: {},
		frame: {},
		levelFrame: {}
	},
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<span${ssrRenderAttrs(mergeProps({
				class: "styled-avatar",
				"data-shape": __props.levelFrame ? "circle" : __props.frame && unref(frameShape)(__props.frame),
				"data-frame": __props.frame?.theme
			}, _attrs))} data-v-8aa07220>`);
			_push(ssrRenderComponent(PlayerAvatar_default, {
				id: __props.id,
				class: "size-full"
			}, null, _parent));
			if (__props.levelFrame) _push(ssrRenderComponent(LevelFrame_default, { level: __props.levelFrame }, null, _parent));
			else if (__props.frame) {
				_push(`<span class="${ssrRenderClass([{
					legendary: __props.frame.rarity === "legendary",
					podium: __props.frame.theme === "racing"
				}, "rim"])}"${ssrRenderAttr("data-theme", __props.frame.theme)} style="${ssrRenderStyle({
					"--sprite": "url(" + unref(artPath)(__props.frame, "frame") + ")",
					"--rim": unref(tint)(__props.frame)
				})}" aria-hidden="true" data-v-8aa07220>`);
				if (__props.frame.rarity === "legendary") {
					_push(`<svg viewBox="0 0 96 96" fill="#fff" class="${ssrRenderClass(__props.frame.theme)}" data-v-8aa07220>`);
					if (__props.frame.theme === "frost") {
						_push(`<!--[-->`);
						ssrRenderList([
							48,
							14,
							82
						], (x) => {
							_push(`<path${ssrRenderAttr("transform", "translate(" + x + " " + (x === 48 ? 13 : 48) + ")")} d="M0-11 2-2 8 0 2 2 0 11-2 2-8 0-2-2Z" data-v-8aa07220></path>`);
						});
						_push(`<!--]-->`);
					} else if (__props.frame.theme === "neon") _push(`<path fill="none" stroke="currentColor" stroke-width="2" pathLength="100" stroke-dasharray="8 42" d="M25 15H71L81 25V71L71 81H25L15 71V25Z" data-v-8aa07220></path>`);
					else if (__props.frame.theme === "newyear" || __props.frame.theme === "magic") {
						_push(`<!--[-->`);
						ssrRenderList(__props.frame.theme === "newyear" ? [
							"21 22",
							"47 13",
							"73 22"
						] : [
							"32 12",
							"64 12",
							"48 84"
						], (at, i) => {
							_push(`<path${ssrRenderAttr("transform", "translate(" + at + ")")} style="${ssrRenderStyle({ animationDelay: -i * .8 + "s" })}" d="M0-7 1-1 6 0 1 1 0 7-1 1-6 0-1-1Z" data-v-8aa07220></path>`);
						});
						_push(`<!--]-->`);
					} else if (__props.frame.theme === "citadel") _push(`<!--[--><path class="eyes" d="M40 17l6 2-1 2-4-1zm16 0-6 2 1 2 4-1z" data-v-8aa07220></path><path class="jewel" d="M48 77l3 5-3 6-3-6z" data-v-8aa07220></path><!--]-->`);
					else if (__props.frame.theme === "ruins") {
						_push(`<g data-v-8aa07220><!--[-->`);
						ssrRenderList([
							"14 45",
							"80 51",
							"58 13"
						], (at) => {
							_push(`<path${ssrRenderAttr("transform", "translate(" + at + ")")} d="M0-8 1-1 6 0 1 1 0 8-1 1-6 0-1-1Z" data-v-8aa07220></path>`);
						});
						_push(`<!--]--></g>`);
					} else if (__props.frame.theme === "vhs") _push(`<g class="tracking" data-v-8aa07220><path d="M37 74h21v2H37zm2 3h7v1h-7zm8 1h10v1H47z" data-v-8aa07220></path><path fill="#48ffff" d="M40 82h17v2H40z" data-v-8aa07220></path></g>`);
					else if (__props.frame.theme === "racing") {
						_push(`<!--[-->`);
						ssrRenderList(5, (i) => {
							_push(`<rect${ssrRenderAttr("x", 25 + 7 * i)} y="5" width="4" height="7" style="${ssrRenderStyle({ animationDelay: i * .32 + "s" })}" data-v-8aa07220></rect>`);
						});
						_push(`<!--]-->`);
					} else if (__props.frame.theme === "forest") _push(`<!--[--><path fill="#beffac" d="M16 33q-10-4-7-13 9 2 7 13M80 63q10 4 7 13-9-2-7-13" data-v-8aa07220></path><path fill="#fffaac" d="M79 32q-1-11 9-12 0 10-9 12M17 64q1 11-9 12 0-10 9-12" data-v-8aa07220></path><!--]-->`);
					else _push(`<path d="M48 1l2 5-2 5-2-5zM48 85l2 5-2 5-2-5zM1 48l5-2 5 2-5 2zM85 48l5-2 5 2-5 2z" data-v-8aa07220></path>`);
					_push(`</svg>`);
				} else _push(`<!---->`);
				_push(`</span>`);
			} else _push(`<!---->`);
			_push(`</span>`);
		};
	}
});
// app/components/StyledAvatar.vue
var _sfc_setup = StyledAvatar_vue_vue_type_script_setup_true_lang_default.setup;
StyledAvatar_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/StyledAvatar.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var StyledAvatar_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(StyledAvatar_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-8aa07220"]]), { __name: "StyledAvatar" });

export { PlayerAvatar_default as P, StyledAvatar_default as S, artPath as a, slotKeys as b, themes as c, downloadAvatar as d, itemName as e, collections as f, collectionAlbum as g, craftRecipes as h, isCollectionAchievement as i, craftExtras as j, stackInventory as k, nickAttrs as n, rarities as r, slots as s, tiers as t };
//# sourceMappingURL=StyledAvatar-B1e_2h1h.mjs.map
