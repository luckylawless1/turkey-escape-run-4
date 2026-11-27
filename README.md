# Turkey Run 4: The Great Thanksgiving Breakout — Harvest Dawn

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/luckylawless1/turkey-escape-run-4/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/luckylawless1/turkey-escape-run-4/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete, original turkey escape game that plays offline in a desktop browser from its own files. Built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC. Version 4 of the entry: five stages, stealth haystacks, a dash with stamina, a farmer who hunts, searches and chases, his dog Buster, his cat Mittens, river streams, irrigation ditches, cranberries that trigger a FEAST RUSH, and a GOBBLE BLAST charged by feathers.

Play on make.fun: https://make.fun/r/sv4ravjn — or play the game right here from this repo.

## The game

You are a turkey, and Thanksgiving is coming. The farmer is right behind you with his carving knife — his dog Buster is loose too, and now his cat Mittens is waiting ahead in the cornrows — and the only way out is the sunrise gate, 1800 metres across the farmyard, the kitchen yard, the forest edge, the moonlit river and the harvest dawn. Jump the fences and hay bales, time your jumps past the ovens' fire bursts, dodge the knives he throws (and the ones that rain from the sky), outrun the pumpkins rolling at you, jump Buster when he lunges, jump Mittens when she pounces, and glide over the irrigation ditches.

What v4 adds over v3:

- **Five stages that grow harder** — the farmyard (fences, hay bales), the barn & kitchen yard (ovens with telegraphed fire bursts, knife rain), the forest edge (rolling pumpkins, mud, faster knives), the moonlit river (streams to jump, reeds and willows, fireflies, the moon overhead), and the new harvest dawn stage (wide irrigation ditches, scarecrows with sweeping arms, rolling hay bales, cornrows and sunflowers, morning mist and a rising sun) — each with its own palette, a stage card and a stage bonus. The run is now 1800 metres.
- **Mittens, the farm cat** — a front ambusher, not a rear chaser like Buster: she stalks a few metres ahead of the turkey, hides in the cornrows, then crouches with a lashing tail and a "MEOW!" — and pounces across the turkey's path in a high arc. Be in the air when she lands where you were standing.
- **GOBBLE BLAST** — every feather pickup charges the meter; at 5 feathers, press G and the turkey lets out a shockwave that shoves the farmer back 12 metres, knocks Buster off his trail, sends Mittens scampering, clears every knife in the air, and leaves the turkey untouchable for 1.5 seconds.
- **Gliding** — after the mid-air flap, hold jump and the turkey spreads its wings and sinks slowly, sailing over the wide dawn ditches and scarecrow rows. Gliding costs stamina.
- **Golden corn and the dawn bonus** — rare golden corn (300 points) only grows in the dawn stage, and every pickup in stage 5 is worth double in the morning light.
- **New hazards** — irrigation ditches (5 m of water, wider than the river streams), scarecrows whose arms sweep up and down (jump when the arms are down), and hay bales rolling in at you, faster and taller than the pumpkins.
- **Hide in the haystacks** — dive in with ↓ when the farmer is far and he loses your trail; dive in under his nose and he stops, squints ("?"), walks up and searches the stack — burst out with Jump or Shift before he finishes digging, or you are dinner.
- **Dash with stamina** — Shift / X spends stamina for a burst of speed that opens the gap; sprinting with → drains it, easing off with ← refills it faster. Feathers top it up.
- **A farmer with a memory** — he trails, grows suspicious, searches, and gives chase for a few seconds when you burst out under his nose, throwing knives fast until he tires and falls back.
- **Combos and new pickups** — chained pickups multiply points up to x5; corn for score, feathers for stamina and the gobble meter, pie slices heal a heart, and a golden wishbone grants a shield that eats one hit.
- **More juice** — screen shake, dust and feather particles, floating score text, squash-and-stretch, speed lines while dashing, a feather trail while dashing, a red warning when he is right behind you, a "MITTENS IS ABOUT TO POUNCE" warning, fireflies and a moon in the river stage, morning mist and sun rays in the dawn stage, a golden shockwave ring on the gobble blast, and a synthesized music loop that quickens and brightens in the last stage.
- **HUD:** score, combo, 3 hearts, stamina bar, distance progress bar with stage ticks, the farmer's gap marker, the cat's marker ahead, the cranberry feast meter and the gobble meter, and the stage name.

**Controls:** Space / ↑ / click to jump (tap again mid-air to flap, hold after the flap to glide), Shift / X to dash, G / C for the GOBBLE BLAST (5 feathers), ↓ near a haystack to hide, ← / → to ease off / sprint, P to pause, R to restart, Enter to start, M to mute. Jump Buster when he winds up to lunge; jump Mittens when she crouches to pounce; glide over the ditches in stage 5.

**End screens:** ESCAPED when you reach the sunrise gate, CAUGHT when the farmer grabs you or you take three hits — both with your run stats and a restart button. Best score is kept on the machine.

**Sound:** synthesized WebAudio only — jump boop, flap, glide whoosh, dash whoosh, corn pops that rise with the combo, golden corn chime, feather chime, pie munch, wishbone fanfare, knife whoosh, hurt squawk, spotted sting, stage-clear jingle, dawn jingle and escape fanfare, a bark, a meow, a pounce whoosh and a gobble blast, over a plucked A-minor loop that brightens at dawn. No audio files.

## Play it

The game is static files under `game/` — no build step, no network. Serve the folder with anything static, for example:

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static server and open `index.html`.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` into the output directory and writes `dossier.json` with the vendored make.fun library.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/config.js` — every tuning number in one place
- `game/src/random.js` — seeded random generator
- `game/src/audio.js` — synthesized WebAudio sounds + music loop
- `game/src/input.js` — keyboard + mouse
- `game/src/farmer.js` — farmer AI: trail, suspicious, search, chase
- `game/src/dog.js` — Buster's AI: trail, windup, lunge, tired
- `game/src/cat.js` — Mittens' AI: stalk, crouch, pounce, retreat
- `game/src/world.js` — stage zones, spawn patterns, knives, pumpkins, ditches, scarecrows, particles
- `game/src/physics.js` — turkey movement, dash, glide, gobble blast, hide, collisions, pickups
- `game/src/render.js` — all canvas art: sky, farm, turkey, farmer, hazards
- `game/src/hud.js` — HUD, title, stage cards, pause and end screens
- `game/src/main.js` — state machine, frame loop, screenshot shot mode
- `main.ts` — the handover program; `vendor/makefun-game.ts` — the kit library, unchanged
- `screenshots/` — 4 real renders of the game (title, chase, dawn, escaped)
