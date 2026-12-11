// Saves the whole game on the phone so it works with no internet.
// Bump the version number whenever the game files change.
const CACHE = 'arena-rush-v25';
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-512.png',
  './lib/three.module.js', './lib/jsm/loaders/GLTFLoader.js', './lib/jsm/utils/BufferGeometryUtils.js', './lib/jsm/utils/SkeletonUtils.js', './js/assets.js', './js/systems.js', './js/pets.js', './lib/jsm/postprocessing/EffectComposer.js', './lib/jsm/postprocessing/RenderPass.js', './lib/jsm/postprocessing/UnrealBloomPass.js', './lib/jsm/postprocessing/OutputPass.js', './lib/jsm/postprocessing/ShaderPass.js', './lib/jsm/postprocessing/MaskPass.js', './lib/jsm/postprocessing/Pass.js', './lib/jsm/shaders/CopyShader.js', './lib/jsm/shaders/LuminosityHighPassShader.js', './lib/jsm/shaders/OutputShader.js', './assets/chars/Skeleton_Axe.gltf', './assets/chars/Skeleton_Axe.bin', './assets/chars/Skeleton_Blade.gltf', './assets/chars/Skeleton_Blade.bin', './assets/chars/Skeleton_Staff.gltf', './assets/chars/Skeleton_Staff.bin', './assets/chars/Skeleton_Shield_Small_A.gltf', './assets/chars/Skeleton_Shield_Small_A.bin', './assets/chars/skeleton_texture.png', ./assets/chars/Barbarian.glb
./assets/chars/Knight.glb
./assets/chars/Rogue.glb
./assets/chars/Skeleton_Mage.glb
./assets/chars/Skeleton_Minion.glb
./assets/chars/Skeleton_Rogue.glb
./assets/props/bags.glb
./assets/props/barrierLarge.glb
./assets/props/barrierTrash.glb
./assets/props/cone.glb
./assets/props/container.glb
./assets/props/containerGreen.glb
./assets/props/containerRed.glb
./assets/props/debris.glb
./assets/props/dumpster.glb
./assets/props/fence.glb
./assets/props/metalFence.glb
./assets/props/pallet.glb
./assets/props/pickup.glb
./assets/props/policecar.glb
./assets/props/policecar2.glb
./assets/props/sackTrench.glb
./assets/props/streetLight.glb
./assets/props/streetLight2.glb
./assets/props/tires.glb
./assets/props/trashBags.glb
./assets/props/trashOpen.glb
./assets/aliens/alienA.glb
./assets/aliens/alienB.glb
./assets/aliens/flyer.glb
./assets/humans/hoodie.glb
./assets/humans/casual.glb
./assets/humans/hosa.glb
./assets/humans/hosa_hd.glb
./assets/humans/business.glb
./assets/humans/adventurer.glb
./assets/humans/swat.glb
./assets/humans/woman1.glb
./assets/humans/woman2.glb
./assets/humans/punk.glb
./assets/chars/Skeleton_Warrior.glb
'./assets/space/basemodule_A.bin','./assets/space/basemodule_A.gltf','./assets/space/basemodule_C.bin','./assets/space/basemodule_C.gltf','./assets/space/cargo_A.bin','./assets/space/cargo_A.gltf','./assets/space/cargo_A_stacked.bin','./assets/space/cargo_A_stacked.gltf','./assets/space/cargo_B.bin','./assets/space/cargo_B.gltf','./assets/space/cargodepot_A.bin','./assets/space/cargodepot_A.gltf','./assets/space/containers_A.bin','./assets/space/containers_A.gltf','./assets/space/containers_B.bin','./assets/space/containers_B.gltf','./assets/space/drill_structure.bin','./assets/space/drill_structure.gltf','./assets/space/lander_A.bin','./assets/space/lander_A.gltf','./assets/space/landingpad_small.bin','./assets/space/landingpad_small.gltf','./assets/space/lights.bin','./assets/space/lights.gltf','./assets/space/rock_A.bin','./assets/space/rock_A.gltf','./assets/space/rocks_A.bin','./assets/space/rocks_A.gltf','./assets/space/rocks_B.bin','./assets/space/rocks_B.gltf','./assets/space/solarpanel.bin','./assets/space/solarpanel.gltf','./assets/space/spacebits_texture.png','./assets/space/spacetruck.bin','./assets/space/spacetruck.gltf','./assets/space/structure_tall.bin','./assets/space/structure_tall.gltf',
  './js/data.js', './js/data2.js', './js/icons.js', './js/combat.js', './js/meta.js', './js/models.js', './js/armor.js', './js/engine.js
./js/mood.js', './js/ui.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
