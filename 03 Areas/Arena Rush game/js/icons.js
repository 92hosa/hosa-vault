'use strict';
/* =========================================================
   ICONS: drawn in code, used by the in-game buttons and menus.
   drawIcon(ctx, name, cx, cy, size, colour)
   iconURL(name, size, colour) -> image link for HTML menus
   ========================================================= */
const ICON_COL = {
  frag: '#ffa23a', cryo: '#9ad9ff', shock: '#8fb4ff', cluster: '#ff6b5a', toxic: '#9dff5a', void: '#c77dff',
  heal: '#4cd97b', turret: '#ffd23f', shield: '#3dfcff', wave: '#8fb4ff', roll: '#2ec4b6', decoy: '#c77dff',
  time: '#9ad9ff', strike: '#ff6b5a', drone: '#52d6ff', rage: '#ff3d3d', overdrive: '#ffd23f', orbital: '#6ff7ff',
  swap: '#ffffff', coin: '#ffd23f', shard: '#c77dff', gun: '#ffffff', armor: '#9fb3ff', mod: '#ff9ac0', tree: '#4cd97b',
  lock: '#9aa3b8', star: '#ffd23f', box: '#ffb020', trophy: '#ffd23f', gear: '#cfd6e6', play: '#ffffff', skull: '#ff3d81',
};
function drawIcon(x, name, cx, cy, s, col) {
  col = col || ICON_COL[name] || '#fff';
  x.save(); x.translate(cx, cy); x.scale(s / 100, s / 100);
  x.lineCap = 'round'; x.lineJoin = 'round';
  const ink = 'rgba(8,10,16,.9)';
  const fillStroke = (f, w = 7) => { x.lineWidth = w; x.strokeStyle = ink; x.stroke(); x.fillStyle = f; x.fill(); };
  const P = pts => { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); };
  const C = (px, py, r) => { x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); };
  const line = (pts, w, c) => { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.lineWidth = w + 6; x.strokeStyle = ink; x.stroke(); x.lineWidth = w; x.strokeStyle = c || col; x.stroke(); };
  switch (name) {
    case 'frag':
      C(0, 8, 30); fillStroke(col); x.fillStyle = 'rgba(0,0,0,.25)'; for (let i = -1; i <= 1; i++) { x.fillRect(-28, i * 14 + 4, 56, 3); x.fillRect(i * 14 - 1.5, -20, 3, 56); }
      x.beginPath(); x.rect(-10, -34, 20, 14); fillStroke('#6a7080'); line([10, -30, 26, -40, 30, -28], 5, '#cfd6e6'); break;
    case 'cryo':
      C(0, 6, 30); fillStroke(col); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line([Math.cos(a) * -20, 6 + Math.sin(a) * -20, Math.cos(a) * 20, 6 + Math.sin(a) * 20], 4, '#fff'); }
      x.beginPath(); x.rect(-10, -36, 20, 14); fillStroke('#6a7080'); break;
    case 'shock':
      C(0, 6, 30); fillStroke('#2a3450'); P([6, -20, -12, 10, 0, 10, -6, 32, 14, 0, 2, 0]); fillStroke(col, 5);
      x.beginPath(); x.rect(-10, -36, 20, 14); fillStroke('#6a7080'); break;
    case 'cluster':
      for (const [px, py, r] of [[0, 10, 22], [-26, -12, 13], [24, -16, 13], [-22, 30, 11], [26, 28, 11]]) { C(px, py, r); fillStroke(col); } break;
    case 'toxic':
      for (const [px, py, r] of [[-16, 10, 22], [14, 4, 26], [0, -16, 20], [-28, -6, 14]]) { C(px, py, r); fillStroke(col, 6); }
      x.fillStyle = 'rgba(10,30,0,.7)'; C(-6, 2, 5); x.fill(); C(10, 2, 5); x.fill(); x.fillRect(-8, 14, 20, 4); break;
    case 'void':
      C(0, 0, 34); fillStroke('#140022'); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(0, 0, 14 + i * 8, i, i + 4); x.lineWidth = 5; x.strokeStyle = col; x.stroke(); } C(0, 0, 8); x.fillStyle = '#fff'; x.fill(); break;
    case 'heal':
      P([-12, -34, 12, -34, 12, -12, 34, -12, 34, 12, 12, 12, 12, 34, -12, 34, -12, 12, -34, 12, -34, -12, -12, -12]); fillStroke(col); break;
    case 'turret':
      x.beginPath(); x.rect(-26, 16, 52, 14); fillStroke('#6a7080'); line([-20, 30, -30, 40], 6, '#6a7080'); line([20, 30, 30, 40], 6, '#6a7080');
      x.beginPath(); x.arc(0, 8, 22, Math.PI, 0); x.closePath(); fillStroke(col); x.beginPath(); x.rect(10, -10, 30, 10); fillStroke('#4b5160'); break;
    case 'shield':
      P([0, -36, 30, -24, 28, 6, 0, 36, -28, 6, -30, -24]); fillStroke(col); P([0, -24, 18, -16, 17, 4, 0, 24]); x.fillStyle = 'rgba(255,255,255,.45)'; x.fill(); break;
    case 'wave':
      for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(0, 0, 12 + i * 11, 0, Math.PI * 2); x.lineWidth = 11; x.strokeStyle = ink; x.stroke(); x.lineWidth = 5; x.strokeStyle = col; x.globalAlpha = 1 - i * .25; x.stroke(); x.globalAlpha = 1; } C(0, 0, 7); x.fillStyle = '#fff'; x.fill(); break;
    case 'roll':
      x.beginPath(); x.arc(0, 0, 26, -2.6, 1.9); x.lineWidth = 16; x.strokeStyle = ink; x.stroke(); x.lineWidth = 9; x.strokeStyle = col; x.stroke();
      P([-24, 30, -6, 30, -16, 12]); P([-32, 18, -4, 36, -6, 14]); fillStroke(col); break;
    case 'decoy':
      x.globalAlpha = .45; C(10, -18, 12); fillStroke(col, 4); x.beginPath(); x.roundRect(-6, -4, 32, 36, 10); fillStroke(col, 4); x.globalAlpha = 1;
      C(-10, -14, 13); fillStroke('#fff'); x.beginPath(); x.roundRect(-28, 2, 36, 36, 10); fillStroke(col); break;
    case 'time':
      P([-24, -34, 24, -34, 4, 0, 24, 34, -24, 34, -4, 0]); fillStroke('rgba(154,217,255,.35)'); P([-16, -26, 16, -26, 0, -4]); x.fillStyle = col; x.fill(); P([-14, 30, 14, 30, 0, 14]); x.fill();
      line([-28, -36, 28, -36], 5, '#cfd6e6'); line([-28, 36, 28, 36], 5, '#cfd6e6'); break;
    case 'strike':
      for (let i = 0; i < 3; i++) { const px = -22 + i * 22, py = -18 + i * 6; P([px - 6, py - 18, px + 6, py - 18, px + 6, py + 6, px + 12, py + 6, px, py + 22, px - 12, py + 6, px - 6, py + 6]); fillStroke(col, 5); }
      x.beginPath(); x.ellipse(0, 34, 34, 7, 0, 0, Math.PI * 2); x.fillStyle = 'rgba(255,107,90,.5)'; x.fill(); break;
    case 'drone':
      line([-30, -6, 30, -6], 5, '#cfd6e6'); x.beginPath(); x.ellipse(-30, -10, 14, 4, 0, 0, Math.PI * 2); fillStroke('#cfd6e6', 4); x.beginPath(); x.ellipse(30, -10, 14, 4, 0, 0, Math.PI * 2); fillStroke('#cfd6e6', 4);
      x.beginPath(); x.ellipse(0, 6, 22, 14, 0, 0, Math.PI * 2); fillStroke(col); C(0, 8, 6); x.fillStyle = '#ff3d3d'; x.fill(); break;
    case 'rage':
      P([0, -38, 10, -14, 30, -26, 20, -2, 38, 6, 16, 14, 22, 36, 0, 20, -22, 36, -16, 14, -38, 6, -20, -2, -30, -26, -10, -14]); fillStroke(col); C(0, 2, 10); x.fillStyle = '#ffd23f'; x.fill(); break;
    case 'overdrive':
      P([8, -38, -22, 6, -2, 6, -10, 38, 22, -8, 2, -8]); fillStroke(col); break;
    case 'orbital':
      C(0, 0, 30); x.lineWidth = 12; x.strokeStyle = ink; x.stroke(); x.lineWidth = 6; x.strokeStyle = col; x.stroke();
      for (const [a, b, c2, d] of [[0, -40, 0, -18], [0, 18, 0, 40], [-40, 0, -18, 0], [18, 0, 40, 0]]) line([a, b, c2, d], 6);
      C(0, 0, 7); x.fillStyle = '#fff'; x.fill(); break;
    case 'swap':
      line([-26, -12, 22, -12], 8); P([18, -24, 34, -12, 18, 0]); fillStroke(col, 5);
      line([26, 14, -22, 14], 8); P([-18, 2, -34, 14, -18, 26]); fillStroke(col, 5); break;
    case 'coin':
      C(0, 0, 32); fillStroke(col); C(0, 0, 22); x.lineWidth = 4; x.strokeStyle = 'rgba(140,90,0,.6)'; x.stroke(); x.fillStyle = 'rgba(140,90,0,.8)'; x.font = '900 34px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('H', 0, 2); break;
    case 'shard':
      P([0, -38, 24, -8, 0, 38, -24, -8]); fillStroke(col); P([0, -38, 8, -8, 0, 38]); x.fillStyle = 'rgba(255,255,255,.35)'; x.fill(); break;
    case 'gun':
      P([-36, -10, 26, -10, 26, -16, 38, -16, 38, 0, 10, 0, 6, 8, -6, 8, -10, 28, -24, 28, -20, 2, -36, 2]); fillStroke(col); break;
    case 'armor':
      P([-30, -30, -12, -36, 0, -28, 12, -36, 30, -30, 34, -4, 22, -4, 22, 34, -22, 34, -22, -4, -34, -4]); fillStroke(col); break;
    case 'mod':
      x.beginPath(); x.rect(-24, -24, 48, 48); fillStroke(col); for (let i = -1; i <= 1; i++) { line([i * 14, -24, i * 14, -34], 4, '#cfd6e6'); line([i * 14, 24, i * 14, 34], 4, '#cfd6e6'); } C(0, 0, 9); x.fillStyle = '#fff'; x.fill(); break;
    case 'tree':
      line([0, 30, 0, 0], 7, '#a07a4a'); line([0, 4, -22, -18], 6, '#a07a4a'); line([0, 4, 22, -18], 6, '#a07a4a');
      for (const [px, py] of [[-22, -20], [22, -20], [0, -26]]) { C(px, py, 12); fillStroke(col, 5); } C(0, 32, 8); fillStroke(col, 5); break;
    case 'lock':
      x.beginPath(); x.arc(0, -10, 16, Math.PI, 0); x.lineWidth = 14; x.strokeStyle = ink; x.stroke(); x.lineWidth = 7; x.strokeStyle = col; x.stroke();
      x.beginPath(); x.roundRect(-24, -10, 48, 40, 6); fillStroke(col); C(0, 8, 5); x.fillStyle = ink; x.fill(); break;
    case 'star':
      x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 15 : 36, a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r + 3); } x.closePath(); fillStroke(col); break;
    case 'box':
      x.beginPath(); x.rect(-30, -10, 60, 40); fillStroke(col); x.beginPath(); x.rect(-34, -24, 68, 16); fillStroke('#ffd23f'); x.fillStyle = '#c0392b'; x.fillRect(-6, -24, 12, 54); break;
    case 'trophy':
      x.beginPath(); x.moveTo(-24, -32); x.lineTo(24, -32); x.lineTo(20, 0); x.quadraticCurveTo(0, 16, -20, 0); x.closePath(); fillStroke(col);
      x.beginPath(); x.rect(-6, 10, 12, 14); fillStroke(col); x.beginPath(); x.rect(-20, 24, 40, 10); fillStroke('#a07a4a'); break;
    case 'gear':
      x.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 26 : 36, a = i * Math.PI / 8; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); fillStroke(col); C(0, 0, 10); x.fillStyle = ink; x.fill(); break;
    case 'play':
      P([-18, -30, 30, 0, -18, 30]); fillStroke(col); break;
    case 'skull':
      x.beginPath(); x.arc(0, -6, 30, Math.PI * .85, Math.PI * .15); x.lineTo(16, 30); x.lineTo(-16, 30); x.closePath(); fillStroke(col);
      x.fillStyle = ink; C(-12, -4, 8); x.fill(); C(12, -4, 8); x.fill(); P([0, 6, 5, 16, -5, 16]); x.fill(); break;
    default: C(0, 0, 28); fillStroke(col);
  }
  x.restore();
}
const ICON_CACHE = {};
function iconURL(name, size = 64, col) {
  const k = name + size + (col || '');
  if (!ICON_CACHE[k]) { const c = document.createElement('canvas'); c.width = c.height = size * 2; const x = c.getContext('2d'); drawIcon(x, name, size, size, size * 1.7, col); ICON_CACHE[k] = c.toDataURL(); }
  return ICON_CACHE[k];
}
const icon = (name, cls = 'ic', col) => `<img class="${cls}" src="${iconURL(name, 64, col)}" alt="">`;
