import type { Bi, Kitty, SayOptions } from "../../kit/index.ts";

/**
 * Says `line`, then runs `next` once: when the line is over, or a little after the time it would take if
 * another line took its place (KI-tty's help button says its line with `k.say`, which drops the pending
 * `then`). Use it wherever the next thing changes the screen (KI-tty's own moves, the way on to the next
 * step), so a pressed help button never leaves her with locked pieces or a finished board and nothing to do.
 */
export function sayThen(k: Kitty, line: Bi, opts: Omit<SayOptions, "then">, next: () => void): void {
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    next();
  };
  k.say(line, { ...opts, then: go });
  k.later(Math.round((700 + line[k.lang].length * 65) * 1.25) + 2000, go);
}
