// The apples story's own rules, shared by the scene, the examples and practice.
export const LOOK = `
.ap-panels { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.ap-givers { display: grid; gap: 8px; }
.ap-giver { display: flex; align-items: center; gap: 10px; padding: 4px 10px; border-radius: 20px; min-height: 60px; }
.ap-givers[data-done="true"] { grid-template-columns: 1fr 1fr; gap: 6px; }
.ap-givers[data-done="true"] .ap-giver { min-height: 0; padding: 2px 6px; justify-content: center; }
.ap-givers[data-done="true"] .ap-apples { display: none; }
.ap-giver[data-turn="true"] { background: #fff7d1; }
.ap-avatar { position: relative; display: flex; flex-direction: column; align-items: center; width: 60px; }
.ap-name { font-size: 15px; }
.ap-order { position: absolute; top: -6px; left: -4px; z-index: 1; display: grid; place-items: center; width: 22px; height: 22px; font-size: 13px; color: #fff; background: var(--violet); border-radius: 50%; }
.ap-apples { display: flex; flex-wrap: wrap; gap: 6px; }
.ap-basket { display: block; width: 100%; max-width: 300px; margin: 4px auto 0; padding: 50px 20px 0; }
.ap-pile { position: absolute; left: 0; right: 0; top: 4px; display: flex; justify-content: center; flex-wrap: wrap-reverse; gap: 0 2px; padding: 0 30px; }
.ap-pile-groups { gap: 4px 14px; align-items: flex-end; }
.ap-in { position: relative; }
.ap-group { position: relative; max-width: 46%; padding: 2px 4px; border-radius: 14px; }
.ap-group[data-giver="papa"] { background: #e6f8f6; }
.ap-group[data-giver="mama"] { background: #ffe9e6; }
.ap-group-n { position: absolute; top: -14px; left: 50%; margin-left: -16px; display: grid; place-items: center; width: 32px; height: 32px; font-size: 18px; color: #fff; background: var(--violet); border-radius: 50%; }
.ap-bags { display: flex; justify-content: center; gap: 16px; min-height: 96px; }
.ap-bag { position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px 10px; max-width: 46%; background: #fff7e6; border: 3px solid #d99a55; border-radius: 22px; }
.ap-bag[aria-disabled="true"] { background: #f4f1ec; border-color: #d8d2c8; }
.ap-bag-slot { width: 46%; }
.ap-equations { display: flex; justify-content: center; align-items: center; gap: 16px; flex-wrap: wrap; margin-top: 6px; }
.ap-round-actions { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.ap-round-actions > div { display: flex; justify-content: center; gap: 24px; }
.ap-back { display: inline-flex; align-items: center; gap: 10px; min-height: 64px; padding: 12px 28px; font: inherit; font-size: 24px; color: var(--ink); background: #fff; border: 3px solid #b9bff0; border-radius: 999px; box-shadow: 0 4px 0 #0002; cursor: pointer; }
@media (hover: hover) { .ap-back:hover { background: #f4f5ff; } }
`;
