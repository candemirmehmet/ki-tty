> **Archived 2026-12-04.** Superseded by [SPEC.md v0.4](../../SPEC.md) and the [catalogue](../../catalogue.md). Where this file disagrees with them (names, family, rules, scope), they win. Kept as source material and history.

# KI-tty proposal: Science modules and the Muster-Detektiv

Status: **proposal, for discussion** (not part of Spec v0.2)
Date: 2026-12-03
Scope: content and interaction design only. Nothing here changes SPEC.md.

---

## 0. Summary

| Part | Module | Scenarios | "KI-tty is wrong" |
|---|---|---|---|
| A | S1 Water, ice and vapour | 6 | 1.2 |
| A | S2 Does it float or sink? | 6 | 2.1, 2.4 |
| A | S3 Light and shadows | 5 | 3.2, 3.4 |
| A | S4 What do plants need? | 5 | 4.1 |
| A | S5 Magnets | 5 | 5.1, 5.5 |
| A | S6 My body, KI-tty's body | 5 | 6.2 |
| B | T1 Muster-Detektiv (patterns and rules) | 6 | 7.1, 7.5 |
| B | T2 How does it connect? (analogies, cause and effect) | 4 | 8.2, 8.4 |

Total: 32 science scenarios, 10 thinking scenarios.

Every science scenario can be done fully on screen. The home experiment is an invitation, never a gate.

---

## 1. Design principles carried over from the spec

All five spec principles apply unchanged. Science and thinking add four of their own:

1. **A guess is a tool, not a test.** A prediction is never marked wrong. KI-tty says: "Scientists are surprised all the time. Surprise means we learned something."
2. **Real life first, then the idea, then back to life.** Every scenario starts with something the child has seen (snow on the windowsill, a long evening shadow) and ends with a "Look for it this week" prompt that sends her back into her day.
3. **Wrong ideas are tested, not corrected.** When the child picks a misconception, KI-tty does not say it is wrong. She offers a **counter-example to try**: "Hmm, if heavy things always sink, what happens to a big apple? Let's look."
4. **Ideas connect across modules.** The mitten that keeps ice cold (S1) is the same idea as KI-tty's winter fur (S6). Ice that floats (S2) is the same water that grew bigger in the freezer (S1). These links are called out in section 9, because seeing the same idea in two places is how a child learns to think in analogies.

---

## 2. The science story flow: Predict, Try, Explain

The Predict-Observe-Explain pattern is an established primary science teaching method (White and Gunstone, *Probing Understanding*, 1992). Here it is mapped onto the spec's 6 steps, so the same engine and data structure can drive it.

| Spec step (Module 1) | Science step | What happens |
|---|---|---|
| 1. Scene | **1. Notice** | KI-tty shows an everyday observation as a picture and asks a wondering question. |
| 2. Do | **2. Predict** | The child picks a prediction from 2 or 3 picture options. KI-tty also makes a prediction, sometimes a wrong one on purpose. Both predictions stay visible. |
| (new) | **3. Try** | Two buttons: **"We try it at home"** and **"Show me on screen"**. Home shows an experiment card for the parent (materials, steps, safety). Screen runs the simulation. After a home experiment the child taps what she saw. |
| 3. Compare | **4. Compare** | Side by side: "What we guessed" and "What happened". |
| 4. Decide | (folded into 4) | "Was it what you guessed?" Yes / No / A bit. No wrong answer. |
| 5. Why | **5. Explain** | The child picks an explanation from 2 or 3 options: one correct, the others real child misconceptions. |
| 6. React | **6. React + Look for it** | KI-tty reacts. A misconception leads to a counter-example retry, never a penalty. Ends with one "Look for it this week" prompt. |

### When home and screen disagree

The app cannot see the real experiment. If the child reports a result that differs from the expected one, KI-tty says: "Real things are sometimes different! What might have changed?" and offers 2 or 3 pre-written reasons per scenario (for example: "the water was warmer", "we waited a shorter time", "our magnet was a different kind"). Then she shows the simulation: "Here is what usually happens. Want to try again another day?" This teaches that real experiments are messy, which is true science.

### The experiment card (parent-facing)

Shown after "We try it at home". It also appears in the parent corner, so a parent can prepare materials in advance.

- **Materials**: only things found in a Swiss household or a supermarket (Migros, Coop, Denner).
- **Steps**: 3 to 6 short steps.
- **Safety level** (icon plus words, never colour alone):
  - **Together**: a grown-up is nearby; everyday materials.
  - **Grown-up step**: one step must be done by the adult (marked in the steps, for example "Grown-up: cut the celery").
- **Waiting**: written as "after dinner", "tomorrow morning", "in a few days". **No timers**, in line with the spec.
- **Mess note**: "Do this in the kitchen sink" or "Put a towel under the bowl".

### House safety rules (apply to every experiment)

1. **No heat** beyond warm tap water. No stove, oven, kettle, candles, matches or hair dryer.
2. **No chemicals** beyond kitchen salt, cooking oil, honey and food colouring.
3. **Nothing goes in the mouth**, except in the tasting scenario (6.4), which the adult prepares.
4. **Sharp things** (knife, needle, scissors beyond child scissors) are always a grown-up step.
5. **Magnets**: use large fridge magnets, bar magnets or wooden-train magnets only. **Never small strong magnets or magnetic balls**: if a younger child swallows two, it is a medical emergency. Keep magnets away from the laptop and bank cards.
6. **Never test on pets.** KI-tty says: "Real cats are friends, not experiments."
7. **Water on the floor is slippery**: towel under the bowl, wipe up straight away.
8. **Glass**: use plastic cups where the steps say so; never put a glass bottle in the freezer.
9. **Never look at the sun**, and never shine a torch into anyone's eyes.
10. Wash hands after every experiment.

---

## 3. Lehrplan 21 alignment (please verify)

An 8-year-old in Switzerland is usually in 2nd or 3rd class, at the end of Zyklus 1 or the start of Zyklus 2. The modules fit the NMG subject (Natur, Mensch, Gesellschaft). I am confident about the broad areas below. **I am not sure about the exact sub-competence codes**, so none are quoted. Please check against lehrplan21.ch or the cantonal version before using them in any parent-facing text.

| Module | Likely NMG area (verify) |
|---|---|
| S1 Water, ice and vapour | NMG.3 (materials and how they change) and NMG.4 (natural phenomena, weather) |
| S2 Float or sink | NMG.3 (materials and their properties) |
| S3 Light and shadows | NMG.4 (natural phenomena) |
| S4 Plants | NMG.2 (animals, plants and habitats) |
| S5 Magnets | NMG.3 or NMG.4 (unsure which one holds magnetism) |
| S6 Body and animals | NMG.1 (identity, body, health) and NMG.2 |
| T1, T2 Thinking | Not an NMG topic; supports "Forschen und Erkunden" style skills across NMG and the math curriculum's "Erforschen und Argumentieren" (verify wording) |

The misconceptions used below come from well-known primary science research, for example Driver, Guesne and Tiberghien, *Children's Ideas in Science* (1985), and Michael Allen, *Misconceptions in Primary Science*.

---

# Part A: Science modules

Scenario format:

- **Notice**: the everyday observation.
- **Predict**: KI-tty's question and the options.
- **Try at home**: materials and steps. **Safety** follows.
- **On screen**: what the simulation shows and what the child does.
- **Explain**: options. (✔) marks the correct one; the others are misconceptions.
- **KI-tty**: reaction to the correct answer, and the counter-example retry for a misconception.
- **Look for it**: the prompt back into everyday life.

---

## S1. Water, ice and vapour

Working titles: *Wasser, Eis und Dampf* / *Su, buz ve buhar*

**Big idea:** Water can be ice, water or invisible vapour, and warmth decides which one it is.

### 1.1 Snow on the windowsill

- **Notice:** After a snowy night, the snow on the windowsill melts, but the snow in the garden stays white.
- **Predict:** "Two ice cubes: one near the warm heater, one in a cold place. Which melts first?" Options: the warm one / the cold one / both at the same time.
- **Try at home:** 2 ice cubes, 2 small plates. Put one plate in a warm spot near (not on) the heater; put the other on the balcony, or in the fridge. Look again after a snack.
- **Safety:** Together. Heaters can be hot: the plate goes near, not on top.
- **On screen:** Two windows side by side, one with a warm house wall behind it. The child drags a heat slider. Little red arrows of warmth flow into the snow; the warm one melts first.
- **Explain:**
  - The house is warm, and warmth goes from the window into the snow. (✔)
  - Snow melts by itself after a while, wherever it is.
  - The garden snow is a different, stronger kind of snow.
- **KI-tty:** "Yes! Warmth moves into the ice, and the ice turns into water." Retry for "melts by itself": "Hmm, then why is the garden snow still there? Let's put one ice cube in the freezer and see if it melts by itself."
- **Look for it:** Where does snow melt first on your street? Near houses? On dark roads?

### 1.2 The woolly sock (KI-tty is wrong)

- **Notice:** KI-tty puts on her scarf: "My scarf makes me warm. So if I wrap an ice cube in a woolly sock, it will melt super fast!"
- **Predict:** "Ice cube in a woolly sock, ice cube without. Which melts first?" Options: in the sock / without the sock / the same.
- **Try at home:** 2 ice cubes, 2 small zip bags, 1 woolly sock or mitten, 2 bowls. Put each ice cube in a zip bag (so the sock stays dry). Put one bag inside the sock. Leave both in the same room. Check after a snack, then again later.
- **Safety:** Together.
- **On screen:** Two ice cubes; one gets wrapped by dragging the sock onto it. Warmth arrows from the room bounce off the wool. The unwrapped cube melts first.
- **Explain:**
  - The sock keeps warmth from getting in, just like it keeps your warmth from getting out. (✔)
  - The sock makes warmth, so the ice should melt faster.
  - Wool is cold, so it froze the ice more.
- **KI-tty (confused):** "Wait, my scarf doesn't make warmth? Then where does my warmth come from?" Correct answer: "From you! Your body is the heater. The scarf just keeps the warmth in. Thank you for fixing my idea!"
- **Look for it:** Why do ice cream shops use thick cool boxes? Why does a cat get fluffy fur in winter? (link to S6)

### 1.3 Where did the puddle go?

- **Notice:** After the rain there was a big puddle in the playground. The next day it was gone.
- **Predict:** "Same amount of water in a flat plate and in a tall narrow glass. Tomorrow, which has less water?" Options: the plate / the glass / both the same.
- **Try at home:** 1 flat plate, 1 narrow glass, a measuring spoon, a small piece of tape. Put 3 spoons of water in each. Mark the water line on the glass with tape. Leave both on a shelf until tomorrow.
- **Safety:** Together.
- **On screen:** Zoom in on the water surface: tiny water dots jump into the air. The flat plate has a wide surface, so more dots jump out.
- **Explain:**
  - The water went into the air as tiny invisible bits (vapour). More water surface means faster. (✔)
  - The water disappeared and is gone forever.
  - The plate drank the water.
- **KI-tty:** "The water is still here, it's just flying in the air, too small to see!" Retry for "gone forever": "Hmm, can water really vanish? Breathe on a cold window: where do those drops come from?" (link to 1.5)
- **Look for it:** Why does wet laundry dry faster when it is spread out on the line?

### 1.4 The ice that grew

- **Notice:** Papa forgot a full plastic bottle in the freezer. In the morning the bottle was fat and bent.
- **Predict:** "We fill a cup with water and mark the line. After freezing, where will the ice be?" Options: lower than the line / on the line / higher than the line.
- **Try at home:** 1 plastic cup (not glass), tape, water. Fill the cup halfway, mark the water line with tape, freeze overnight. Compare in the morning.
- **Safety:** Together. **Plastic only, never glass in the freezer**: glass can crack.
- **On screen:** Water dots move freely; as they freeze they hold hands in a pattern with gaps, so they need more space and the level rises.
- **Explain:**
  - Water takes more space when it turns into ice. (✔)
  - The freezer added more water.
  - Cold things always get smaller, so the ice must be lower. (Child may predict this; the result surprises.)
- **KI-tty:** "Ice is water holding hands with gaps in between. So it needs more room!"
- **Look for it:** In spring, look for holes in the road. Water got into cracks in winter, froze, grew and broke the road.

### 1.5 The sweating glass

- **Notice:** Mama takes a cold drink out of the fridge. Soon the outside of the glass is covered with drops.
- **Predict:** "A cold glass from the fridge and a glass from the cupboard, both dry. Which one gets wet on the outside?" Options: the cold one / the cupboard one / both.
- **Try at home:** 2 empty glasses or plastic cups, a fridge. Put one in the fridge until dinner. Take it out, dry it with a towel, stand both on the table. Watch.
- **Safety:** Together. Use plastic cups if the floor is hard.
- **On screen:** Invisible water dots float in the air (shown faintly). When they touch the cold glass, they slow down, join up and become drops.
- **Explain:**
  - Water from the air turns back into drops on the cold glass. (✔)
  - Water leaks through the glass from inside.
  - The glass sweats like we do.
- **KI-tty:** "The glass is empty, so the water must come from the air!" Retry for "leaks through": "Hmm, our glass is empty. Can water leak out of nothing? Let's try the empty one."
- **Look for it:** Breathe on a cold window in winter. Look at the mirror after a hot shower.

### 1.6 Salt on the winter road

- **Notice:** In winter, a truck drives through the village and throws salt on the road. The ice goes away.
- **Predict:** "Salt on one ice cube, nothing on the other. What happens?" Options: the salty one melts faster / slower / the same.
- **Try at home:** 2 ice cubes, 2 plates, kitchen salt. Sprinkle a pinch of salt on one cube. Watch for a few minutes, then look again later. Bonus: lay a piece of string on the salty cube; it may freeze to the cube so you can lift it.
- **Safety:** Together. Salt stays in the kitchen; wash hands after.
- **On screen:** A road with ice; the child drags salt onto one half. That half turns to slush.
- **Explain:**
  - Salt makes it harder for water to stay ice, so the ice melts even when it's cold. (✔)
  - Salt is hot, like pepper.
  - Salt eats the ice.
- **KI-tty:** "Salt isn't hot at all. It just makes ice give up being ice!" Retry for "salt is hot": "Hmm, touch the salt. Is it warm?"
- **Look for it:** Next snowy day, compare a salted pavement and an unsalted path.

---

## S2. Does it float or sink?

Working titles: *Schwimmt es oder sinkt es?* / *Yüzer mi, batar mı?*

**Big idea:** Floating does not depend only on how heavy something is, but on how heavy it is for its size, and on its shape.

### 2.1 The big apple and the tiny coin (KI-tty is wrong)

- **Notice:** In the bath, KI-tty says: "Easy! Heavy things sink, light things float. Always."
- **Predict:** For each object, the child sorts it into "float" or "sink" before testing: apple, 5-Rappen coin, cork, key, small Lego brick, grape.
- **Try at home:** A big bowl or the sink filled with water, the objects above. Predict each one aloud, then test it.
- **Safety:** Together. Towel under the bowl.
- **On screen:** A water tank with a balance scale beside it. The child weighs the apple (heavy) and the coin (light), then drops them in. The big heavy apple floats; the tiny light coin sinks.
- **Explain:**
  - It depends on how heavy it is **for its size**. The apple is big and quite light for its size. (✔)
  - Heavy things sink, light things float.
  - Small things sink, big things float.
- **KI-tty (confused):** "But the apple is heavier than the coin! And it floats? My rule is broken!" Correct answer: "Heavy for its size. That's a better rule. You're a real scientist!"
- **Look for it:** A huge ship is heavier than a coin, but it floats. Logs float on the Aare or the Rhine.

### 2.2 The clay boat

- **Notice:** A stone sinks in the lake. But big boats are made of metal, and metal is heavy. How?
- **Predict:** "A ball of modelling clay sinks. If we make the same clay into a boat, will it float?" Options: yes / no / only if it's small.
- **Try at home:** A piece of modelling clay (Knete, about the size of a walnut), a bowl of water. Roll it into a ball and drop it in: it sinks. Take it out, flatten it into a bowl shape with high sides, put it on the water gently.
- **Safety:** Together.
- **On screen:** The child shapes the clay by dragging a slider from "ball" to "boat". Blue arrows show the water pushing up. The boat pushes a lot of water aside, so the water pushes back hard enough.
- **Explain:**
  - The boat shape pushes away lots of water, and the water pushes back up. (✔)
  - The clay got lighter when we made it flat.
  - Boats float because they're happy on water. (playful distractor)
- **KI-tty:** "Same clay, same weight, different shape! Shape is a secret trick." Retry for "got lighter": "Hmm, let's put the ball and the boat on the scale. Same weight?"
- **Look for it:** Bonus challenge: how many 5-Rappen coins can your boat carry? Can you change its shape to carry more? (This is the child's own experiment, not a score.)

### 2.3 The egg in the sea

- **Notice:** Swimming in the sea is easier than in a Swiss lake. You float more easily in the sea. Why? (Optional personalisation: "on holiday at the sea in Turkey".)
- **Predict:** "An egg sinks in tap water. What happens if we add lots of salt?" Options: it floats / it still sinks / it breaks.
- **Try at home:** 1 raw egg, 2 tall glasses, warm tap water, salt, a spoon. Put the egg in plain water: it sinks. In the other glass, stir in salt one spoon at a time (often 3 to 6 heaped spoons) until it stops dissolving well. Gently put the egg in.
- **Safety:** Grown-up step: the grown-up handles the raw egg. Wash hands after touching it. Don't eat the egg afterwards.
- **On screen:** Two glasses. The child adds salt spoons with a click. The egg rises a little each time until it floats.
- **Explain:**
  - Salty water is heavier for its size, so it pushes up harder. (✔)
  - The salt makes the egg lighter.
  - The salt sticks to the egg like a swimming ring.
- **KI-tty:** "The water changed, not the egg! Salty water is a stronger pusher." Retry for "egg lighter": "Hmm, let's take the egg out and put it back in plain water. Does it still float?"
- **Look for it:** Where is it easier to float: the bath, a lake, or the sea?

### 2.4 The orange with its jacket (KI-tty is wrong)

- **Notice:** KI-tty peels an orange: "Without its heavy peel, it's lighter. So the peeled orange will float even better!"
- **Predict:** "Orange with peel, orange without peel. Which floats?" Options: with peel / without peel / both / neither.
- **Try at home:** 2 oranges of similar size, a bowl of water. Grown-up peels one. Put both in the water.
- **Safety:** Grown-up step: peeling (with a knife if needed). Towel under the bowl.
- **On screen:** Zoom into the peel: it is full of tiny air pockets, like a life jacket. The peeled orange sinks; the unpeeled one floats.
- **Explain:**
  - The peel is full of tiny air bubbles, like a life jacket. (✔)
  - The peeled orange is heavier, so it sinks. (It is actually lighter in total.)
  - Oranges don't like water without their jacket.
- **KI-tty (confused):** "But I made it lighter! And it sank?" Correct answer: "The peel was its swimming vest! Like your Schwimmflügeli. Thank you for explaining."
- **Look for it:** What else floats because it has air inside? A ball? A plastic bottle with the lid on?

### 2.5 Oil, water and honey

- **Notice:** Salad dressing has oil and vinegar. After a minute, the oil is on top again, even after shaking.
- **Predict:** "We pour a spoon of oil into water. Where will it go?" Then: "And a spoon of honey, which is even thicker?" Options for each: top / bottom / mixes in.
- **Try at home:** 1 clear glass, water, cooking oil, honey. Pour a spoon of oil in, watch. Then a spoon of honey, watch.
- **Safety:** Together. Do it in the sink; oil is slippery on the floor.
- **On screen:** Three layers form; the child can stir and watch them separate again.
- **Explain:**
  - Oil is lighter for its size than water, so it floats. Honey is heavier, so it sinks. (✔)
  - Thick things float. (Honey is thick and sinks: a good counter-example.)
  - Oil hates water, so it runs away to the top.
- **KI-tty:** "Thick or thin doesn't decide! Heavy for its size decides. Same rule as the apple!"
- **Look for it:** Look at a bowl of soup: where do the fat drops go?

### 2.6 Why does ice float? (link to S1)

- **Notice:** Ice cubes always float in a drink. But ice is just water. Shouldn't it sink?
- **Predict:** "Ice cube in a glass of water. Float or sink?" Options: float / sink / half and half.
- **Try at home:** 1 glass of water, 1 ice cube. Look from the side: how much of the cube is under water?
- **Safety:** Together.
- **On screen:** Recall the 1.4 animation: freezing water needs more room. Same weight, more room means lighter for its size, so it floats. Most of the cube stays underwater, like an iceberg.
- **Explain:**
  - Ice takes more space than the same water, so it is lighter for its size. (✔)
  - Ice is lighter because the cold made it lose weight.
  - Ice floats because it's slippery.
- **KI-tty:** "Remember the cup that grew in the freezer? That's why! Two experiments, one idea."
- **Look for it:** In winter, look at a frozen pond or the edge of a lake: the ice is on top. The fish live underneath.

---

## S3. Light and shadows

Working titles: *Licht und Schatten* / *Işık ve gölge*

**Big idea:** A shadow is the place where something blocks the light, so it changes when the light moves.

### 3.1 The long evening shadow

- **Notice:** At lunch your shadow is short. In the evening it is very long, like a giant.
- **Predict:** "We hold a torch high over a toy, then low. When is the shadow longer?" Options: torch high / torch low / the same.
- **Try at home:** A torch, a small toy figure, a table, a darkened room. Hold the torch high above the toy, then low and to the side.
- **Safety:** Together. Never shine the torch into anyone's eyes.
- **On screen:** The child drags a sun across a sky above a child figure. The shadow grows long when the sun is low.
- **Explain:**
  - When the light comes from low down, the toy blocks a long stripe of light. (✔)
  - Shadows grow in the evening because there is more darkness around.
  - The shadow is tired in the evening and stretches out.
- **KI-tty:** "The sun is low in the evening, so the shadow gets long!" Retry for "more darkness": "Hmm, let's do it in a bright room with the torch low. Is the shadow still long?"
- **Look for it:** At lunchtime and before dinner, look at your shadow. Long or short?

### 3.2 Is a shadow a part of me? (KI-tty is wrong)

- **Notice:** KI-tty chases her shadow: "My shadow is a dark copy of me. It follows me everywhere, even at night in the dark!"
- **Predict:** "In a completely dark room, will the toy have a shadow?" Options: yes / no / only a weak one.
- **Try at home:** A torch, a colourful toy, a dark room. Torch off: is there a shadow? Torch on: now? Bonus: is the shadow of a red toy red?
- **Safety:** Together. Keep a small light on near the door for walking.
- **On screen:** A light switch. Off: no light, no shadow. On: shadow appears. A red toy has a dark grey shadow, not a red one.
- **Explain:**
  - A shadow is the place where light can't reach. No light, no shadow. (✔)
  - A shadow is a dark copy that comes out of us.
  - Shadows are made of darkness.
- **KI-tty (confused):** "So my shadow isn't a piece of me? It's just the place where I'm blocking the light?" Correct answer: "That's why it's never red, even though my bow is red!"
- **Look for it:** On a cloudy day, do you have a shadow?

### 3.3 The shadow clock

- **Notice:** In the morning the shadow of the tree points one way, in the afternoon the other way.
- **Predict:** "We move the torch from left to right. Where does the shadow go?" Options: same side as the torch / opposite side / it stays.
- **Try at home:** Indoor version: torch and toy, move the torch around. Outdoor version on a sunny day: a pencil standing in a flower pot of soil on a sunny windowsill or balcony; when you think of it (breakfast, lunch, after school), put a small stone or tape where the shadow's tip is.
- **Safety:** Together. Never look at the sun.
- **On screen:** The child drags a torch around a toy and **places the shadow** herself before the app shows it. Then a sun moves across a Swiss garden and the shadow sweeps like a clock hand.
- **Explain:**
  - The shadow is always on the side away from the light. (✔)
  - Shadows always fall behind you.
  - Shadows always point the same way.
- **KI-tty:** "If you know where the shadow is, you know where the sun is, without looking at it!"
- **Look for it:** People made clocks from shadows long ago. Look for a sundial on an old church or building.

### 3.4 Thin paper, thick glass (KI-tty is wrong)

- **Notice:** The window lets light in, but the curtain doesn't. KI-tty: "Thin things let light through, thick things don't. Easy!"
- **Predict:** "Which ones make a dark shadow, a pale shadow, or almost none?" Child sorts: a sheet of paper, baking paper, a thick clear glass or jar of water, a piece of cardboard.
- **Try at home:** A torch, the items above, a white wall or paper. Hold each item between torch and wall.
- **Safety:** Together. Hold the glass over the table.
- **On screen:** Each item is dragged in front of a light; the shadow strength is shown. The thin paper makes a shadow; the thick glass hardly does.
- **Explain:**
  - It depends on what it's made of: clear things let light through, even when they're thick. (✔)
  - Thin things let light through, thick things don't.
  - Glass has an invisible shadow.
- **KI-tty (confused):** "The paper is so thin, and it blocks the light? And the thick glass doesn't? My rule is broken again!" Correct answer: "Not thin or thick. Clear or not clear. Thank you!"
- **Look for it:** Which things in your room let light through? Curtains, lampshade, your water bottle?

### 3.5 Winter shadows in Switzerland

- **Notice:** In winter, even at lunchtime, your shadow is long, and the sun hides behind the mountains early.
- **Predict:** "At lunchtime, is your shadow longer in winter or in summer?" Options: winter / summer / the same.
- **Try at home:** A sunny day around lunchtime. Stand still; the grown-up puts a stone at the tip of your shadow. Count how many of your own feet fit from your heels to the stone. The app saves the number (on the device only). In spring and summer, KI-tty asks to measure again.
- **Safety:** Together. Never look at the sun.
- **On screen:** A Swiss valley with mountains. A season slider: in winter the sun's path is low and short, shadows are long, and the valley floor gets sun only for a short time. In summer the sun climbs high.
- **Explain:**
  - In winter the sun stays low in the sky, so shadows are long. (✔)
  - In winter the sun is farther away and smaller.
  - In winter the sun is weaker, so shadows grow.
- **KI-tty:** "Long shadows are a winter clue! The sun stays low, like in the evening." (link to 3.1)
- **Look for it:** This week at lunchtime: whose shadow is longer, yours or a grown-up's? Why?

---

## S4. What do plants need?

Working titles: *Was brauchen Pflanzen?* / *Bitkilerin nelere ihtiyacı var?*

**Big idea:** Plants make their own food from light, water and air; soil is their home and gives a little extra.

### 4.1 Cress without soil (KI-tty is wrong)

- **Notice:** KI-tty waters a flower pot: "Plants eat soil. That's their food. Without soil, nothing can grow."
- **Predict:** "We put cress seeds on wet cotton wool, no soil at all. Will they grow?" Options: yes / no / a little, then stop.
- **Try at home:** Cress seeds (Kresse, from any supermarket), cotton pads or kitchen paper, a saucer, water. Wet the cotton, sprinkle seeds, keep it damp, put it near a window. Look every day: sprouts usually appear in 2 to 4 days.
- **Safety:** Together. Cress grown this way can be eaten on bread if the grown-up agrees and it was kept clean.
- **On screen:** Seeds sprout on cotton over a few "days" (the child clicks "next morning"). Then a story card: long ago, a scientist named van Helmont grew a tree in a pot for 5 years. The tree grew huge, but the soil was almost the same weight.
- **Explain:**
  - Plants make their own food with light, water and air. The seed brings a little lunchbox to start. (✔)
  - Plants eat soil.
  - Plants eat water only.
- **KI-tty (confused):** "No soil and it grows? So plants don't eat soil?" Correct answer: "They make food from sunlight! Like a tiny kitchen in every leaf."
- **Look for it:** Moss grows on stones and roofs. Where is the soil?

### 4.2 The plant in the cupboard

- **Notice:** The basil on the windowsill always leans towards the window.
- **Predict:** "Cress in a dark cupboard, cress at the window. What happens to the dark one?" Options: grows better / grows pale and tall / doesn't grow.
- **Try at home:** Two cress saucers from 4.1 (or start two). Put one in a cupboard, one at the window. Keep both damp. Compare after a few days. Bonus: shoebox with a hole cut in one side (grown-up cuts it): the cress leans towards the hole.
- **Safety:** Together. Grown-up step: cutting the hole in the box.
- **On screen:** Two plants grow over "days". The dark one stretches, thin and yellowish, searching for light. Arrows show light coming in.
- **Explain:**
  - Plants need light to make food, so they stretch to find it. (✔)
  - Plants grow better in the dark because it's cosy, like sleeping.
  - Plants don't need light, only water.
- **KI-tty:** "The dark cress was looking for the light! Plants can't walk, but they can lean."
- **Look for it:** Turn a house plant around. Look again in a week: has it turned back?

### 4.3 The thirsty celery

- **Notice:** When we forget to water the basil, it droops. After watering, it stands up again.
- **Predict:** "We put a celery stalk in coloured water. Where will the colour go?" Options: stays in the glass / climbs up the stalk / goes into the air.
- **Try at home:** A celery stalk with leaves (or a white flower or a Chinese cabbage leaf), a glass of water, red or blue food colouring. Grown-up cuts the bottom of the stalk fresh. Leave it overnight. In the morning, look at the leaves and the cut end.
- **Safety:** Grown-up step: cutting with a knife. Food colouring stains clothes and tables: use old clothes and a plate underneath.
- **On screen:** A see-through stalk. Coloured water rises through tiny tubes to the leaves.
- **Explain:**
  - Plants drink through tiny tubes from the bottom to the leaves. (✔)
  - Plants drink with their leaves when it rains.
  - The colour climbs up because it's lighter than water.
- **KI-tty:** "Plants have drinking straws inside! That's why we water the roots, not the leaves."
- **Look for it:** Look at the cut end of a carrot or a celery stalk. Can you see the little tubes?

### 4.4 Which way is up?

- **Notice:** When you plant a seed, you don't check which side is up. But the root always goes down. How does it know?
- **Predict:** "A bean has a root growing down. If we turn the jar upside down, where will the root grow?" Options: down again / up, the way it's pointing / it stops.
- **Try at home:** A clear plastic cup, kitchen paper, 2 or 3 dried beans (or chickpeas), water. Line the cup with wet paper, push the beans between paper and cup wall so you can see them. Keep the paper damp. When roots are about 2 cm long, turn the cup on its side or upside down (tape a lid on).
- **Safety:** Together. **Don't eat the experiment beans**: some raw beans make you sick.
- **On screen:** A seedling in a jar; the child rotates the jar with arrow keys. Over "days" the root bends back down and the shoot bends back up.
- **Explain:**
  - Roots can feel which way is down and grow down to find water. Shoots grow up to find light. (✔)
  - Roots just grow straight wherever they point.
  - Roots grow towards the smell of soil.
- **KI-tty:** "The root knows down, like you know down when you jump. That pull is called gravity."
- **Look for it:** Look at a tree on a steep hill in the mountains. Does it grow straight up or along the slope?

### 4.5 The fuzzy bread

- **Notice:** Bread left in its bag for too long gets green and white fuzzy spots.
- **Predict:** "Bread in a warm place and bread in the fridge. Where do fuzzy spots come first?" Options: warm place / fridge / both the same.
- **Try at home:** 2 slices of bread (homemade or bakery bread works fastest), 2 zip bags, a few drops of water. Sprinkle a few drops on each slice, seal each in a bag, label them. Put one in the fridge, one in a warm cupboard. Look **through the bag** every few days.
- **Safety:** **Grown-up step and supervision needed.** Never open the bags. Never sniff the bread. When finished, the grown-up throws the bags away sealed. **Skip the home version if anyone at home has asthma or a mould allergy**; use the screen version instead.
- **On screen:** Two slices over "days". Tiny invisible spores land on the bread; in the warm, damp one they grow into fuzzy spots. The fridge slice stays clean much longer.
- **Explain:**
  - Mould is a tiny living thing. It grows where it is warm, damp and has food. (✔)
  - Old bread turns into mould by itself.
  - Mould comes from dirt in the bag.
- **KI-tty:** "Mould isn't a plant, and it isn't the bread getting old. It's tiny living things that love warm, wet bread! That's why we keep bread dry and food in the fridge."
- **Look for it:** Which foods at home are kept in the fridge? Which in a dry cupboard? Why?

---

## S5. Magnets

Working titles: *Magnete* / *Mıknatıslar*

**Big idea:** A magnet pulls things made of iron, even through other things, and two magnets can pull or push each other.

**Module safety banner (shown on every experiment card):** Use big fridge magnets, bar magnets, or wooden-train magnets. Never small strong magnets or magnetic balls. Keep magnets away from the laptop, phones and bank cards.

### 5.1 The magnet hunt (KI-tty is wrong)

- **Notice:** Drawings stick to the fridge with magnets. KI-tty: "Magnets love all metal. Every metal thing will stick!"
- **Predict:** The child sorts objects into "sticks" and "doesn't stick": paperclip, Franken coin, aluminium foil, steel screw, key, spoon, (if available) a 1-cent euro coin.
- **Try at home:** One magnet and the objects above. Predict each one, then test.
- **Safety:** Together. Magnet banner above. Small items stay away from younger siblings.
- **On screen:** A magnet the child drags over a table of objects. Paperclip and screw jump to it; coins, foil and most keys don't.
- **Explain:**
  - Magnets pull only some metals, mostly iron and steel. (✔)
  - Magnets pull all metals.
  - Magnets pull shiny things.
- **KI-tty (confused):** "The coin is metal and it didn't stick? So magnets don't love all metal?" Correct answer: "Only iron things! Now I'll call it an iron-finder."
- **Unsure, please check at home:** Swiss Franken and Rappen coins are made of metals that should **not** stick, and euro 1, 2 and 5 cent coins are steel inside and **should** stick. This makes a nice surprise, but the parent should test the coins once before the scenario is written in final form.
- **Look for it:** At the recycling station, big magnets pull steel cans out of the rubbish. Which cans at home are steel?

### 5.2 Magic through the table

- **Notice:** The magnet holds a drawing on the fridge, even though the paper is in between.
- **Predict:** "A paperclip in a glass of water. Can a magnet outside the glass pull it?" Options: yes / no / only if the glass is empty.
- **Try at home:** A paperclip, a plastic cup of water, a magnet. Move the magnet along the outside of the cup. Bonus: put the paperclip on a piece of cardboard (or a thin table), move the magnet underneath.
- **Safety:** Together. Magnet banner.
- **On screen:** Invisible "pull lines" around the magnet are shown faintly. They go through paper, plastic, water and wood.
- **Explain:**
  - A magnet's pull goes through paper, plastic and water. (✔)
  - A magnet has to touch to pull.
  - Water stops magnets.
- **KI-tty:** "The pull is invisible and it goes right through! Can you make the paperclip dance?"
- **Look for it:** How many sheets of paper can a fridge magnet hold? Try 1, then 2, then more.

### 5.3 Push and pull

- **Notice:** Wooden train cars click together one way. Turn one around, and they push apart.
- **Predict:** "We turn one magnet around. Will they still stick?" Options: yes / no, they push away / only a little.
- **Try at home:** Two bar magnets, or two wooden-train cars with magnet couplings. Bring the ends together, then turn one around.
- **Safety:** Together. Magnet banner. Fingers out of the way when magnets snap.
- **On screen:** Two magnets with coloured ends (and letters N and S, so colour is not the only clue). Same ends: arrows push apart. Different ends: arrows pull together.
- **Explain:**
  - Every magnet has two different ends. Different ends pull, same ends push. (✔)
  - The magnet broke when we turned it.
  - One magnet is stronger, so it wins.
- **KI-tty:** "Magnets have two different ends! Same ends push away, different ends hug."
- **Look for it:** Some bags and pencil cases close with magnets. Can you find one?

### 5.4 The home-made compass

- **Notice:** On a hike in the mountains, people use a compass to find north. How does it know?
- **Predict:** "We magnetise a needle and float it on water. Will it stop in any direction, or always the same way?" Options: any way / always the same way / it keeps spinning.
- **Try at home:** A sewing needle (or a steel paperclip the grown-up straightens), a magnet, a small piece of cork or a leaf, a bowl of water. Grown-up strokes the needle along the magnet about 20 times in one direction. Lay it on the cork, float it. Turn the cork gently and let go. Do it again.
- **Safety:** **Grown-up step and supervision needed**: the needle is sharp; the grown-up handles it the whole time and puts it away afterwards. Magnet banner.
- **On screen:** A floating needle that always swings back to point north-south. Zoom out to show the Earth as a giant, weak magnet.
- **Explain:**
  - The Earth is like a giant magnet, and the needle lines up with it. (✔)
  - The needle points at the mountains.
  - The needle points at the sun.
- **KI-tty:** "The whole Earth is a magnet! Your little needle feels it."
- **Look for it:** Bonus: hold your fridge magnet near the floating needle. Who wins, the Earth or your magnet?

### 5.5 Strongest in the middle? (KI-tty is wrong)

- **Notice:** KI-tty holds a bar magnet: "The middle has the most magnet in it, so it's strongest in the middle."
- **Predict:** "We dip the magnet in paperclips. Where will most paperclips stick?" Options: the middle / the ends / everywhere the same.
- **Try at home:** A bar magnet, a small pile of paperclips. Dip the whole magnet in the pile, lift it, look where the paperclips hang.
- **Safety:** Together. Magnet banner.
- **On screen:** Paperclips gather at both ends; very few in the middle. Faint pull lines are thickest at the ends.
- **Explain:**
  - A magnet pulls hardest at its ends. (✔)
  - It's strongest in the middle because there's more magnet there.
  - It's the same everywhere.
- **KI-tty (confused):** "The middle is almost empty! So the ends are the strong parts?" Correct answer: "The ends are called poles. Like the North Pole on the Earth! Thank you."
- **Look for it:** Try a fridge magnet. Does it also have strong spots?

---

## S6. My body, KI-tty's body

Working titles: *Mein Körper, KI-ttys Körper* / *Benim vücudum, KI-tty'nin vücudu*

**Big idea:** Every body, human or animal, is built to sense the world and stay alive, and each animal's body fits the way it lives.

**Module rule:** No experiments on pets. Cat facts are shown on screen only.

### 6.1 The drum in my chest

- **Notice:** After running up the stairs or pulling a sledge uphill, your heart goes boom-boom-boom.
- **Predict:** "Feel your heart quietly. Then do 20 jumps. Will it beat slower, faster, or the same?" Options: slower / faster / the same.
- **Try at home:** No materials. Sit still, put a hand flat on your chest (or two fingers on the side of your neck with the grown-up's help). Feel the beat while the grown-up says a short rhyme; count beats if you like. Then 20 jumps, and feel again during the same rhyme.
- **Safety:** Together. Only jump if feeling well; stop if dizzy. Clear space, no furniture corners.
- **On screen:** A child figure and a heart. The child clicks "jump" a few times; the heart speeds up and little red dots (blood carrying air and food) race to the legs.
- **Explain:**
  - Working muscles need more air and food, so the heart pumps faster to bring it. (✔)
  - The heart beats faster because it's tired.
  - The heart beats faster because it's scared of jumping.
- **KI-tty:** "Your heart is a delivery truck! When legs work hard, it drives faster." Retry for "tired": "Hmm, if it were tired, wouldn't it go slower? Let's feel again."
- **Look for it:** After sport or sledging, feel your heart. How long until it is calm again?

### 6.2 Can cats see in the dark? (KI-tty is wrong)

- **Notice:** KI-tty boasts: "Cats can see in total darkness. Zero light, no problem!"
- **Predict:** "A toy inside a closed box with one tiny peek hole. Can you see it?" Then: "If we open a second hole for light?" Options: yes / no / only a little.
- **Try at home:** A shoebox with a lid, a small toy. Grown-up cuts one peek hole at one end. Put the toy inside, close the lid, look through the hole. Then the grown-up cuts a second hole in the lid, or lifts one corner of the lid. Look again.
- **Safety:** Grown-up step: cutting the holes. Use the box, never a closed cupboard or room.
- **On screen:** The child slides a "light" slider from zero upward. At zero, both the child's eyes and KI-tty's see nothing. KI-tty sees with much less light than the child, but not with none. Bonus: cat eyes shine in car lights because a mirror layer at the back of the eye bounces light.
- **Explain:**
  - Eyes need at least a little light. Cats need much less than we do, but not zero. (✔)
  - Cats' eyes make their own light.
  - Cats can see in total darkness.
- **KI-tty (confused):** "So in a box with no light at all, I'd see nothing too? I'm a little embarrassed. But I'm still better than you in the half-dark!"
- **Look for it:** When you go into a dim room, wait a moment. Can you see more after a little while?

### 6.3 The black window in my eye

- **Notice:** KI-tty's eyes have thin slits in the sun and big round black circles in the evening.
- **Predict:** "Look in the mirror in a dim room, then switch on the light. What happens to the black dot in your eye?" Options: gets smaller / gets bigger / stays the same.
- **Try at home:** A bathroom mirror. Switch the light off for a little while (a grown-up stays with you), then switch it on and watch your eyes closely in the mirror. Or the grown-up watches your eyes.
- **Safety:** Together. **Use the normal room light only. Never shine a torch into eyes.**
- **On screen:** A big eye with a light slider. The pupil opens wide in dim light and shrinks in bright light. Next to it, KI-tty's slit pupil does the same.
- **Explain:**
  - The black dot is a window that opens wide in the dark to let in more light, and closes in bright light. (✔)
  - The black dot is a painted spot that never changes.
  - The whole eye gets bigger in the dark.
- **KI-tty:** "Your eye has a window, and so do I! Mine closes to a thin line in bright sun."
- **Look for it:** Look at a family member's eyes by a sunny window and then in a dim hallway.

### 6.4 The pinched-nose taste test

- **Notice:** When you have a cold and a blocked nose, food tastes boring.
- **Predict:** "Eyes closed, nose pinched: can you tell apple from pear from cucumber?" Options: easily / hard / impossible.
- **Try at home:** Small pieces of apple, pear and cucumber (all the same size). Eyes closed, pinch your nose, the grown-up gives you one piece at a time. Guess. Then try again without pinching.
- **Safety:** **Grown-up step**: the grown-up cuts and gives the pieces. Check for food allergies first. Sit at the table while eating.
- **On screen:** A cartoon nose and tongue. Smell arrows travel from the food up into the nose at the back of the mouth. Pinching blocks the arrows.
- **Explain:**
  - Much of what we call taste is really smell. (✔)
  - The tongue does all the tasting.
  - Food loses its taste when you close your eyes.
- **KI-tty:** "Your nose is a secret taster! Fun fact: cats can't taste sweet things at all. That's why I never ask for cake."
- **Look for it:** Smell your dinner before eating. Can you guess what it is with your eyes closed?

### 6.5 Super feelers

- **Notice:** KI-tty pokes her head into a gap to check with her whiskers if she fits.
- **Predict:** "Where can your skin feel best: your fingertip or the back of your arm?" Options: fingertip / back of arm / the same.
- **Try at home:** No materials. Eyes closed. The grown-up touches your fingertip with either one fingertip or two fingertips close together. Say "one" or "two". Then do the same on the back of your arm or your back.
- **Safety:** Together. Use fingertips, never pencil points.
- **On screen:** A body outline; tiny feeler dots are shown close together on fingertips and lips, far apart on the back. KI-tty's whiskers light up as her super feelers, measuring a gap.
- **Explain:**
  - Fingertips have many more tiny feelers than the arm. (✔)
  - All skin feels the same.
  - Thick skin feels more.
- **KI-tty:** "My whiskers are my fingertips! They tell me if I fit, even in the dark."
- **Look for it:** Some people read with their fingertips (Braille). Find the bumps on the 5 key of a phone or on medicine boxes.

---

# Part B: Thinking skills

## 7. Flow for the thinking modules

These modules need no home materials and no simulation, so they fit the version 1 engine closely.

| Step | What happens |
|---|---|
| **1. Look** | KI-tty shows a row, a set or a pair of pictures. |
| **2. Guess** | The child picks what comes next, which one is odd, or where it goes. |
| **3. Check** | The app reveals it; KI-tty may disagree, on purpose. |
| **4. Say the rule** | The child builds the rule from word tiles ("Every / after / gets bigger / colour / repeats") or picks from 2 or 3 rule sentences. Optional prompt: "Tell Mama or Papa the rule in your own words." |
| **5. Your turn** | The child makes her own pattern, set or analogy. **KI-tty tries to guess it**, sometimes wrong on purpose, and the child explains. |

**How KI-tty guesses without AI:** every piece is pre-tagged (colour, shape, size, number of legs, lives in water, can fly, hot or cold, and so on). Simple code checks the child's pattern or sorting against these tags: repeating units (AB, ABB, ABC), counting steps (+1, +2, +4) and single-attribute sorting rules. If no rule fits, KI-tty says "This is a tricky one! Can you tell me the rule?" and the child picks it from tiles. No free text is needed.

**Multiple right answers are welcome.** Odd-one-out and sorting sets are built so that more than one answer can be right. KI-tty often picks a different right answer: "We're both right! There's more than one way to see it."

---

## T1. Muster-Detektiv (pattern detective)

Working titles: *Muster-Detektiv* / *Örüntü Dedektifi*

**Big idea:** Patterns are rules hiding in things. If you find the rule, you can see what comes next.

### 7.1 The autumn garland (KI-tty is wrong)

- **Look:** A garland of leaves: red, yellow, yellow, red, yellow, yellow, red, ?
- **Guess:** "What comes next?" Options: red / yellow / green.
- **KI-tty:** "Red! Because red came last time, and... no wait. Yellow! There are the most yellows, so yellow wins." She puts a yellow leaf, then a third yellow.
- **Say the rule:** Options:
  - The pattern is red, yellow, yellow, and then it starts again. (✔)
  - Yellow comes most often, so it comes next.
  - Leaves are red in autumn.
- **React:** "Oh! It's not about which colour is most. It's about the little group that repeats. Can you show me where each group starts?" The child clicks the start of each group; they get a soft outline.
- **Your turn:** The child builds a garland from 3 leaf colours. KI-tty continues it. Once in a while she makes a deliberate mistake; the child drags the wrong leaf out.

### 7.2 How many cat legs?

- **Look:** 1 cat: 4 legs. 2 cats: 8 legs. 3 cats: 12 legs. 4 cats: ?
- **Guess:** Options: 13 / 16 / 20.
- **Check:** The fourth cat walks in; the child clicks each leg to count.
- **Say the rule:** Options:
  - Add 4 each time, because each cat brings 4 legs. (✔)
  - Add 1 each time, because one more cat comes.
  - Double it each time.
- **React:** "Each cat brings 4 legs! Hey, that's like the chairs in rows from Module 1: groups of the same size." (link to multiplication)
- **Your turn:** The child picks an animal (bird: 2 legs, beetle: 6, spider: 8) and builds the first three steps. KI-tty guesses the rule ("add 6?") and the next number. **Life link:** "How many shoes are at the door when 4 people are home?"

### 7.3 Round or straight?

- **Look:** Picture cards of a Swiss year, shuffled: skiing, blossoms on a cherry tree, swimming in the lake, colourful leaves. Also a day: breakfast, school, dinner, sleeping.
- **Guess:** The child puts them in order on a path. KI-tty asks: "What comes after winter?" Options: spring / nothing, winter is the end / summer.
- **KI-tty:** "The calendar ends in December. So after winter... nothing?"
- **Say the rule:** Options:
  - Seasons go round in a circle. After winter comes spring again. (✔)
  - The year stops after winter.
  - The seasons come in any order.
- **React:** The path bends into a circle. "Some patterns go round and round: days, weeks, seasons. And some go on forever, like 1, 2, 3, 4... Which kind is your birthday?"
- **Your turn:** The child picks another cycle from cards and orders it (morning to night; seed, plant, flower, seed; egg, caterpillar, butterfly). She then sorts a few patterns into "goes round" and "goes on forever".

### 7.4 Which one doesn't belong?

- **Look:** Four pictures: a cat, a cow, a fish, a hen.
- **Guess:** "Which one doesn't belong?" Every choice is allowed.
- **Say the rule:** Depending on the choice, the child picks or builds a reason:
  - Fish: lives in water / has no legs.
  - Hen: has 2 legs / has feathers / lays eggs.
  - Cow: the biggest / we get milk from it.
  - Cat: lives in the house / is a pet.
- **KI-tty:** She always picks a different one from the child, with her own reason. "I picked the hen, because she has only 2 legs. You picked the fish, because it lives in water. We're both right!"
- **React:** "A good detective can find more than one rule. Can you find another reason for a different animal?"
- **Your turn:** The child picks four pictures so that a chosen one is odd, and selects her rule. KI-tty tries to find it from the tags. If KI-tty finds a different valid rule, the child learns her set has two answers, and may change it to make it clearer.

### 7.5 The secret sorting rule (KI-tty is wrong in her guess)

- **Look:** KI-tty sorts pictures into a "yes" basket and a "no" basket. Yes: lemon, sun, cheese, banana. No: strawberry, grass, sky.
- **Guess:** New pictures appear one at a time (a duck chick, a tomato, a corn cob). The child puts each in a basket. KI-tty says only "yes basket" or "no basket" after each one.
- **Say the rule:** Options:
  - Yellow things go in yes. (✔)
  - Food goes in yes. (The sun is not food: counter-example.)
  - Round things go in yes. (The banana is not round.)
- **Level 2:** A harder rule using science knowledge: "things that float" (from S2) or "things a magnet picks up" (from S5).
- **Your turn:** The child secretly picks a rule from rule cards (colour, has legs, can fly, lives in water, cold things) and sorts. KI-tty guesses. Her first guess is deliberately too narrow ("Is it red things?"), so the child gets to say "No, look at this one!" and point to the counter-example. This is the most important habit in the module: **one counter-example breaks a rule**.

### 7.6 Make your own: the Zopf and the bead necklace

- **Look:** A Sunday Zopf (braided bread) and a tiled bathroom floor. KI-tty: "Patterns are everywhere in your house!"
- **Guess:** On the tiles, "Which tile comes next?" (simple warm-up).
- **Your turn (main part):** The child builds a bead necklace with up to 4 colours and 2 sizes. When she clicks "done", KI-tty:
  1. Continues the necklace for 3 beads.
  2. Says the rule she found ("blue, blue, big red, and again").
  3. Asks: "Did I get it right?" Yes / No. If no, the child drags the beads to fix KI-tty's continuation, and KI-tty tries again.
- **Say the rule:** The child builds the rule from word tiles, so the rule becomes words, not only beads.
- **Pattern hunt (off screen):** "Find a pattern in your home: a tablecloth, a fence, a jumper, a Zopf. Tell a grown-up its rule." In the parent corner, the parent can tick "We found one", nothing more.

---

## T2. How does it connect?

Working titles: *Wie hängt das zusammen?* / *Bu nasıl bağlantılı?*

**Big idea:** Things are connected by links. If you can name the link, you can find the same link somewhere else.

**Key move in this module:** before answering an analogy, the child **names the link** by picking an arrow label (for example "is the baby of", "tells you how to", "keeps warm", "makes happen"). Then she uses the same arrow on the second pair. This is how good analogy thinking works: first the link, then the answer.

### 8.1 Kitten and cat

- **Look:** Kitten → cat. Puppy → ?
- **Name the link:** Arrow labels: "is the baby of" (✔) / "is smaller than" / "plays with".
- **Guess:** Options: dog (✔) / bone / kitten.
- **Say the rule:** "A kitten is the baby of a cat, so a puppy is the baby of a dog."
- **React:** "Same arrow, new animals!" Then 2 quick follow-ups using the same arrow: chick → ? (hen), calf → ? (cow).
- **Language link (optional, for the bilingual child):** In Turkish, one word works for every baby animal: *yavru kedi*, *yavru köpek*. In German each one has its own word: *Kätzchen*, *Welpe*, *Küken*, *Kalb*. "That's a pattern in language!"
- **Your turn:** The child picks two pictures and an arrow from the set, then a first picture for the second pair. KI-tty finds a matching picture using the arrow tag.

### 8.2 Recipe and map (KI-tty is wrong)

- **Look:** Recipe → cooking. Map → ?
- **KI-tty:** "Paper! Because maps are made of paper."
- **Name the link:** The child picks the arrow for recipe → cooking: "tells you how to do" (✔) / "is made of" / "is in the kitchen".
- **Guess:** Options: travelling or hiking (✔) / paper / the Alps.
- **Say the rule:** "A recipe tells you how to cook. A map tells you how to get somewhere."
- **React (KI-tty confused):** "I used a different arrow! I used 'is made of', but the first pair used 'tells you how to'. The arrow has to be the same. Good catch!"
- **Follow-ups:** Mitten → hand, fur → ? (KI-tty; arrow "keeps warm", link to S1 and S6). Shell → snail, house → ? (family; arrow "is the home of").
- **Your turn:** The child makes an analogy with a deliberately wrong arrow for KI-tty to catch, or a right one for KI-tty to solve.

### 8.3 Same kind of change: math meets life (link to Module 1)

- **Look:** Pairs of cards, each pair showing two orders of the same thing:
  - 2 + 3 and 3 + 2
  - socks then shoes, and shoes then socks
  - 7 − 3 and 3 − 7
  - apples then pears into the basket, and pears then apples
  - 3 rows of 2 chairs, and 2 rows of 3 chairs
  - brushing teeth then breakfast, and breakfast then brushing teeth
- **Guess:** The child drags each pair into one of two boxes: "Order doesn't matter" or "Order matters".
- **Say the rule:** "Which math pair is like the socks and shoes?" Options: 7 − 3 and 3 − 7 (✔) / 2 + 3 and 3 + 2 / 3 rows of 2 and 2 rows of 3.
- **KI-tty:** "The socks and the subtraction are the same kind! If you swap them, you get something different." For the breakfast pair, any choice is accepted with a reason: "Some people say it matters, some don't. What's your reason?"
- **React:** "Math is everywhere in your day! And your day is everywhere in math."
- **Your turn:** The child picks two everyday actions from cards and decides which box they go in, then tells a grown-up why.

### 8.4 The rooster and the sun (KI-tty is wrong): cause and effect

- **Look:** Every morning, the rooster on the farm crows, and then the sun comes up.
- **KI-tty:** "The rooster makes the sun come up! Every single time, first the rooster, then the sun."
- **Guess:** "One morning the rooster has a sore throat and doesn't crow. What happens?" Options: the sun comes up anyway (✔) / the sun stays down / the sun waits for the rooster.
- **Check:** A short animation: a quiet rooster with a scarf, and the sun rises anyway.
- **Say the rule:** Options:
  - Things that happen one after the other don't always make each other happen. The rooster crows because it sees the light coming. (✔)
  - The rooster is the boss of the sun.
  - The sun was just lucky that day.
- **React (KI-tty confused):** "So the sun makes the rooster crow, not the other way round? I mixed up which one was first!"
- **Part 2, a cause chain:** Snowy-day cards, shuffled: "It snowed all night", "The roads are slippery", "The bus drives slowly", "Papa is late for work". The child orders them with arrows, then answers: "What could make Papa on time again?" Options: the salt truck comes early (✔, link to 1.6) / Papa wears a warmer coat / it snows more.
- **Your turn:** The child builds her own 3-card chain from a set of picture cards (rain, umbrella, wet shoes, puddle, rainbow, sun). KI-tty reads it aloud with "so" between the cards ("It rained, so the puddle grew, so...") and the child checks whether each "so" makes sense.

---

## 9. Connections between modules

These links are where analogy thinking grows. KI-tty mentions them in the React step whenever the earlier scenario is already done.

| Idea | Seen in | Seen again in |
|---|---|---|
| Something that keeps warmth in, without making warmth | 1.2 woolly sock | 6 (cat winter fur), 8.2 mitten and fur |
| Heavy for its size | 2.1 apple and coin | 2.3 salt water, 2.5 oil and honey, 2.6 ice |
| Water takes more space as ice | 1.4 cup in the freezer | 2.6 ice floats, spring potholes |
| Light from low down makes long shadows | 3.1 evening | 3.5 winter in Switzerland |
| One counter-example breaks a rule | 2.1, 3.4, 5.1 (KI-tty's rules) | 7.5 secret sorting rule |
| Groups of the same size | 7.2 cat legs | Module 1 multiplication |
| Order matters or doesn't | Module 1 | 8.3 |
| Salt changes how water behaves | 1.6 winter road | 2.3 egg in salt water, 8.4 salt truck |

---

## 10. Implementation notes (for later)

- **Data model:** a science scenario extends the Module 1 story structure with: `predictOptions`, `kittyPrediction` (and whether it is wrong on purpose), `experimentCard` (materials, steps, `safetyLevel`: `together` | `grownUpStep`, `grownUpSteps`, `skipIf` such as asthma or allergy, `messNote`, `waitHint`), `simulationId`, `homeResultOptions`, `mismatchReasons`, `explainOptions` (each with `correct` and a `misconception` tag for the matching retry line), `lookForIt`.
- **Simulations** are small, scripted SVG animations driven by sliders, clicks or drags, with the same click-to-pick-up and keyboard rules as Module 1. They show the expected result, not a physics engine.
- **Long experiments** (cress, beans, mould, the winter shadow diary): the app stores only "started on" and "finished" locally, and KI-tty asks "How are your cress seeds?" on the next visit. No notifications, no reminders that create pressure.
- **Parent corner:** an "Experiment cards" page lists all cards with materials, so a parent can plan a weekend. Cards with a grown-up step are clearly marked.
- **Narration:** every experiment step on the card is narratable, but the card is written for the parent's eyes too.

---

## 11. Open questions for the parent

| Question | Notes |
|---|---|
| Should Muster-Detektiv join version 1? | It needs no home experiments or simulations and fits the current engine. This is a scope decision for the spec owner. |
| Which science module first? | S2 (float or sink) is the cheapest, most surprising and has two "KI-tty is wrong" moments, but this is a judgment call. |
| Is the bread-mould experiment wanted at all? | It is safe with sealed bags and an adult, but some families prefer the screen version only. |
| Personalisation such as "the sea in Turkey" (2.3)? | Optional; only if the family likes it. |
| Lehrplan 21 references | Only top-level NMG areas are named, and even those should be verified. |
| Swiss and euro coins in the magnet hunt (5.1) | Expected: Franken coins do not stick, euro 1, 2 and 5 cent coins do. Test once at home before finalising. |
| Weather and seasons | Covered inside S1 (snow, ice, salt) and S3 (winter shadows) rather than as a separate module. A dedicated module could follow later. |
