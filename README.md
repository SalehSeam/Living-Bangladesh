# Living Bangladesh (first release)
## Run
Install Node.js (LTS), open a terminal in this folder, then `npm install` and `npm run dev`. Open the address shown.
Build: `npm run build`. Deploy: drag the `dist` folder onto Netlify, or upload it to Cloudflare Pages. Opening index.html by double-click will not work.

## Controls
WASD move, Shift sprint, Space jump, mouse camera (click to lock, or drag), E interact, F fish, Q change seed, I inventory, P or Esc pause (save/load).

## Mechanics and design
- Farm (west of home): E to plough, E to sow, E to water. Water daily (rain counts). Crops only grow in season. Harvest when gold.
- Fishing: stand by the river, press F, press F again within a second of BITE. Ilish appear in Monsoon and Autumn.
- Market: sell crops and fish (prices fall as you sell, then recover); buy bread.
- Sleep at your home (centre) to advance a day and save. One day lasts 4 minutes (`dt/240` in src/main.js).
- Calendar: 365 days, 12 Bengali months, six seasons.

## Implemented
Terrain, river, swimming, village, forest, third-person movement and collision, day/night, rain, fog, seasons, 7 crops, rod fishing, market, 5 wandering villagers, 4 missions, hunger/health/stamina, mini-map, local save.

## Not yet built
Hunting and wildlife, crafting, building, nets and traps, pond/canal/wetland, boats and carts, silver coins, buying seeds/tools/materials (seeds are free), cooking, full NPC jobs/trading/reputation, XP, missions Lost Farmer, Forest Expedition, New Home and The Flood, audio, settings (graphics, volume), credits screen, large world map, calendar screen, item icons/drop/equip, chunk loading, offline caching.

## Testing done
Production build; headless Chromium check of new game, movement, save, no page errors. Farming, fishing, market, missions, loading and Windows have not been play-tested.

## Graphics upgrade
Added: generated colour and normal textures, filmic tone mapping, soft shadows, sunrise/sunset and moonlight, river mist and fog, wind-swayed grass and leaves, falling leaves (autumn to winter), rain streaks, splashes, puddles and wet surfaces, jointed characters with blended animations, camera zoom (mouse wheel) and house collision, Low/Medium/High/Ultra graphics (pause menu; default Medium). New controls: C crouch, hold Alt to walk. These replace the "no graphics settings" item above.

Not done: skinned skeletal model (the character is jointed parts), axe and bow animations, separate landing and turning animations, foot IK, ambient occlusion maps, shadow cascades, true volumetric light, mirror-like scene reflections, cinematic camera moments, building interiors.

Checked: production build and one headless morning screenshot with no console errors. Midday, sunset, night, rain, wet surfaces, falling leaves, graphics switching and frame rate are not yet checked.
