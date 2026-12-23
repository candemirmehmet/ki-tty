export const SPRING = { type: "spring", stiffness: 320, damping: 13 } as const;

export const LOOK = `
.aa-table { display: flex; align-items: center; justify-content: center; gap: 14px; }
.aa-side { flex: 1; max-width: 330px; min-height: 230px; }
.aa-basket { position: relative; padding-top: 70px; }
.aa-in { position: absolute; left: 0; right: 0; top: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; padding: 0 16px; }
.aa-ghost { opacity: 0.9; }
.aa-dede-head { display: flex; align-items: center; justify-content: center; gap: 10px; }
.aa-needs { font-size: 20px; font-weight: 600; }
.aa-dede-spot { display: block; width: 100%; margin-top: 6px; padding: 8px; min-height: 110px; background: #fff7e6; border: 3px dashed #d99a55; border-radius: 24px; }
.aa-slots { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; }
.aa-slot { opacity: 0.8; }
.aa-thermo { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.aa-thermo-value { font-size: 18px; font-weight: 700; color: #c43f30; white-space: nowrap; }
.aa-thermo-value[data-cold="true"] { color: #2f5fb3; }
.aa-under { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 64px; margin-top: 4px; border-top: 8px solid #b8763a; border-radius: 4px; padding-top: 6px; }
.aa-under[data-on="false"] { border-color: transparent; }
.aa-under-label { font-size: 18px; }
.aa-hole { position: relative; display: inline-flex; }
.aa-compare { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.aa-cmp h3 { font-size: 30px; }
.aa-cmp-row { display: flex; align-items: center; justify-content: center; gap: 10px; }
.aa-cmp-left { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.aa-count { position: relative; flex: 1; min-height: 56px; padding: 6px; border: 3px solid #e0b25a; border-radius: 20px; background: #fffaf0; box-shadow: 0 4px 0 #e0b25a; cursor: pointer; }
.aa-count:focus-visible { background: #fff1c2; }
@media (hover: hover) { .aa-count:hover { background: #fff1c2; } }
.aa-count .pl-pile { justify-content: center; }
.aa-holes { background: #f3e7dc; }
.aa-empty { opacity: 0.85; }
.aa-equations { display: flex; justify-content: center; align-items: center; gap: 18px; flex-wrap: wrap; }
.aa-small { flex-basis: 100%; margin: 0; font-size: 17px; text-align: center; }
.aa-rounds { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.aa-round { padding: 10px 12px 8px; }
.aa-round-h { font-size: 20px !important; }
.aa-round-row { display: flex; align-items: center; gap: 8px; }
.aa-round-row[data-quiet="true"] { opacity: 0.6; }
.aa-round-basket { position: relative; flex: 1; padding-top: 74px; min-width: 120px; }
.aa-round-in { position: absolute; left: 0; right: 0; top: 0; display: flex; flex-wrap: wrap-reverse; justify-content: center; align-items: flex-end; gap: 4px; padding: 0 8px; }
.aa-bundle { padding: 4px 6px; background: #fff7d1; border: 3px solid #ffd23f; border-radius: 16px; max-width: 100%; }
.aa-bundle[aria-disabled="true"] { background: #f4f1e8; border-color: #ddd6c4; }
.aa-round-dede { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px; min-height: 120px; background: #fff7e6; border: 3px dashed #d99a55; border-radius: 22px; }
.aa-round-slots { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; }
.aa-bundle-in { padding: 2px 4px; background: #e6f8f6; border-radius: 12px; }
.aa-round-under { display: flex; justify-content: center; min-height: 44px; }
.aa-ex-basket { padding-top: 112px; }
.aa-under .aa-equations { gap: 10px; margin-left: 12px; }
.aa-tap { display: inline-flex; border-radius: 999px; }
.aa-back { display: inline-flex; align-items: center; gap: 6px; min-width: 48px; min-height: 56px; padding: 8px 22px; font: inherit; font-size: 22px; color: inherit; background: #fff; border: 3px solid #e8d9bf; border-radius: 999px; box-shadow: 0 4px 0 #0001; cursor: pointer; }
`;

export const BIG_LOOK = `
.aa-big { display: flex; align-items: stretch; justify-content: center; gap: 10px; }
.aa-big-side { flex: 1; max-width: 290px; padding: 10px 12px 10px !important; }
.aa-big-side h3 { font-size: 20px !important; margin-bottom: 4px !important; }
.aa-big-have { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.aa-big-row { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 2px 4px; }
.aa-big-singles { max-width: 270px; }
.aa-big-crate { display: inline-flex; }
.aa-big-board { align-self: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; width: 110px; min-height: 120px; padding: 6px; background: #eef6e8; border: 3px dashed #7bb661; border-radius: 22px; }
.aa-big-board[data-open="false"] { opacity: 0.55; border-style: dotted; }
.aa-big-board.aa-big-busy { opacity: 1; background: #dff0d4; }
.aa-big-board-t { font-size: 16px; font-weight: 600; text-align: center; }
.aa-big-arrow { align-self: center; }
.aa-big-num { align-self: center; display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 100px; font-size: 16px; text-align: center; }
.aa-big-num strong { font-size: 24px; color: #c43f30; white-space: nowrap; }
.aa-big-num[data-cold="true"] strong { color: #2f5fb3; }
.aa-big-pit { display: inline-flex; padding: 2px 4px; background: #4a3324; border-radius: 12px; }
.aa-big-acts { display: flex; justify-content: center; align-items: center; gap: 12px; flex-wrap: wrap; }
`;
