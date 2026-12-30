// money-point's look, mounted once per screen by Story.tsx. Every class starts with `mp-`; the bowl numbers sit
// under their own bowl so the Franken number and the Rappen number line up with the tag's two halves.
export const MP_CSS = `
.mp-counter { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; }
.mp-source { max-width: 100%; }
.mp-bowls { display: flex; justify-content: center; align-items: flex-start; gap: 28px; flex-wrap: nowrap; }
.mp-bowl { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.mp-tray { position: relative; min-width: 150px; min-height: 120px; }
.mp-num { min-width: 64px; padding: 2px 12px; font-size: 28px; font-weight: 800; text-align: center; border-radius: 10px; background: #f4efe6; transition: background 0.3s; }
.mp-num[data-lit] { background: #ffe27a; box-shadow: 0 0 0 3px #e0a800; }
.mp-tag { display: inline-flex; align-items: baseline; padding: 4px 16px; font-size: 26px; font-weight: 800; background: #fff8dd; border: 3px dashed #e0a800; border-radius: 12px; }
.mp-tag[data-small] { font-size: 20px; padding: 2px 12px; }
.mp-tag[data-lit] { background: #ffe27a; border-style: solid; }
.mp-tag-r { color: var(--violet); }
.mp-tag-u { margin-left: 0.3em; }
.mp-tag-chip { display: inline-block; padding: 4px 12px; font-size: 20px; font-weight: 700; background: #fff8dd; border: 2px dashed #e0a800; border-radius: 10px; white-space: nowrap; }
.mp-zero { color: #E4572E; font-weight: 900; }
.mp-tag-chip[data-pulse="a"] .mp-zero, .mp-tag-chip[data-pulse="b"] .mp-zero { display: inline-block; animation: mp-pulse var(--pl-emph-s) ease-in-out 2; }
.mp-tag-chip[data-pulse="b"] .mp-zero { animation-delay: calc(var(--pl-emph-s) * 2); }
@keyframes mp-pulse { 50% { transform: scale(var(--pl-emph)); } }
.pl-frame[data-calm="true"] .mp-tag-chip .mp-zero { animation: none; }
@media (prefers-reduced-motion: reduce) { .mp-tag-chip .mp-zero { animation: none !important; } }
.mp-intro { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.mp-intro-goods { display: flex; align-items: center; gap: 16px; }
.mp-piggy-row { display: flex; align-items: center; justify-content: center; gap: 12px; }
.mp-piggy { display: inline-flex; flex-direction: column; align-items: center; }
.mp-piggy-show { margin-top: -6px; padding: 2px 10px; font-size: 22px; font-weight: 800; white-space: nowrap; background: #fff; border: 2px solid var(--ink); border-radius: 8px; }
.mp-heap { display: flex; flex-wrap: wrap; max-width: 160px; gap: 2px; }
.mp-plates { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; }
.mp-plate-spot { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 180px; min-height: 120px; padding: 8px; border-radius: 16px; }
.mp-plate-money { display: inline-flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px; }
.mp-loose { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin-top: 14px; min-height: 56px; }
.mp-loose .pl-piece { min-width: 48px; min-height: 48px; }
.mp-claim, .mp-why, .mp-idea { display: flex; flex-direction: column; align-items: center; gap: 14px; }
.mp-signcard { display: flex; align-items: center; justify-content: center; gap: 16px; }
.mp-sign { padding: 6px 18px; font-size: 34px; font-weight: 800; font-family: "Comic Sans MS", "Chalkboard SE", cursive; background: #fff; border: 3px solid #333; border-radius: 6px; transform: rotate(-3deg); }
.mp-card { display: inline-flex; flex-direction: column; align-items: center; padding: 6px 14px; font-size: 28px; background: #fffaf0; border: 2px solid #c9a77a; border-radius: 8px; }
.mp-card-top { font-size: 30px; font-weight: 800; }
.mp-stand { display: inline-flex; flex-direction: column; align-items: center; min-width: 300px; background: #FFF8EE; border: 3px solid var(--ink); border-radius: 14px 14px 6px 6px; overflow: hidden; }
.mp-stand-awning { align-self: stretch; height: 22px; background: repeating-linear-gradient(90deg, #F7A8C4 0 26px, #FFF4E0 26px 52px); border-bottom: 3px solid var(--ink); }
.mp-stand-sign { padding: 14px 16px 8px; }
.mp-stand-board { display: flex; justify-content: flex-end; align-self: stretch; min-height: 26px; padding: 0 16px; background: #C98B5A; border-top: 3px solid var(--ink); }
.mp-stand-paw { margin-top: -18px; }
.mp-check-sign { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; justify-content: center; }
.mp-checks-in { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }
.mp-check { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 120px; min-height: 96px; padding: 10px; background: #fff; border: 3px solid #b9824a; border-radius: 16px; cursor: pointer; font: inherit; }
.mp-check[data-glow] { background: #ffe27a; border-color: #e0a800; }
.mp-digits { display: inline-flex; align-items: center; gap: 3px; font-size: 26px; font-weight: 800; }
.mp-box { display: inline-grid; place-items: center; min-width: 30px; height: 40px; padding: 0 4px; background: #fff; border: 2px solid #999; border-radius: 6px; }
.mp-box-major { min-width: 40px; }
.mp-box-sep { padding: 0 1px; }
.mp-digits[data-mark] .mp-box:nth-child(3) { background: #ffe27a; }
.mp-look { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
.mp-small-tags { display: flex; gap: 10px; }
.mp-idea-tag { display: flex; align-items: flex-end; gap: 4px; font-size: 44px; }
.mp-idea-part { display: flex; flex-direction: column; align-items: center; }
.mp-idea-part small { font-size: 18px; font-weight: 600; }
.mp-idea-unit { margin-left: 0.3em; }
.mp-idea-ten { display: flex; align-items: center; gap: 12px; font-size: 32px; }
.mp-idea-coins { display: grid; grid-template-columns: repeat(5, auto); gap: 2px; }
.mp-pour-plates { display: flex; justify-content: center; gap: 24px; min-height: 96px; }
.mp-pour-plate { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.mp-pour-gone { display: inline-block; width: 96px; }
.mp-plate-piece { min-width: 96px; min-height: 96px; }
.mp-theke { display: grid; place-items: center; width: min(420px, 90%); min-height: 56px; font-size: 26px; background: #f6e6cc; border: 4px dashed #b9824a; border-radius: 14px; }
.mp-round { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.mp-round-choices { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.mp-claim-round, .mp-pair-round { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.mp-claim-top { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; justify-content: center; }
.mp-pair-tags { display: flex; gap: 28px; justify-content: center; }
.mp-pair-tag { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.mp-slip { padding: 2px 10px; font-size: 18px; font-weight: 700; background: #fff; border: 2px solid var(--violet); border-radius: 6px; }
@media (max-width: 520px) { .mp-bowls { gap: 12px; } .mp-tray { min-width: 130px; } }
`;
