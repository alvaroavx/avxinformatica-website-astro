import { PixelSprites } from './pixel-sprites.js';
const TAU = Math.PI * 2;
const wrappedDelta = (value, origin, limit) => ((value - origin + limit / 2) % limit + limit) % limit - limit / 2;
/** Presentation only: reads the controller, never changes gameplay state. */
export class Renderer {
  constructor() { this.sprites = new PixelSprites(); }
  draw(g) {
    const c = g.ctx, camera = g.getCamera(); c.fillStyle = "#020711"; c.fillRect(0, 0, g.viewWidth, g.viewHeight); c.fillStyle = "#9ddcff";
    g.stars.forEach((star) => { const point = g.toScreen(star.x, star.y, camera); if (!g.isOnScreen(point, 4)) return; c.globalAlpha = star.z; c.fillRect(point.x, point.y, 1.2, 1.2); }); c.globalAlpha = 1; if (!g.ship) return; c.shadowColor = g.colors.glow; c.shadowBlur = 0; c.imageSmoothingEnabled = false;
    g.rocks.forEach((r) => this.rock(g, c, r, camera)); if (g.boss) this.boss(g, c, g.boss, camera); c.shadowColor = g.colors.bullet; c.strokeStyle = g.colors.bullet; c.lineWidth = 1.5; g.bullets.forEach((bullet) => { const point = g.toScreen(bullet.x, bullet.y, camera); if (!g.isOnScreen(point, 8)) return; c.fillStyle = g.colors.bullet; c.fillRect(Math.round(point.x)-2, Math.round(point.y)-2, 4, 4); }); c.strokeStyle = "#ffcf66"; g.enemyBullets.forEach((bullet) => { const point = g.toScreen(bullet.x, bullet.y, camera); if (!g.isOnScreen(point, 8)) return; c.fillStyle = "#ffcf66"; c.fillRect(Math.round(point.x)-3, Math.round(point.y)-3, 6, 6); });
    g.particles.forEach((particle) => { const point = g.toScreen(particle.x, particle.y, camera); if (!g.isOnScreen(point, 6)) return; c.globalAlpha = Math.max(0, particle.life * 1.5); c.fillStyle = particle.color; c.fillRect(point.x, point.y, 2, 2); }); c.globalAlpha = 1; this.indicators(g, c, camera); const s = g.ship; if (!s.safe || !Number.isFinite(s.safe) || Math.floor(s.safe * 10) % 2 === 0) { g.withWorldTransform(c, s.x, s.y, camera, () => { this.sprites.draw(c, "ship", 0, 0, 19, s.angle, g.colors.line); c.strokeStyle = g.colors.ship; c.lineWidth = 2; if (s.shield) { c.globalAlpha = .65; c.beginPath(); c.arc(0, 0, 27, 0, TAU); c.stroke(); } }); } c.shadowBlur = 0;
  }
  indicators(g, c, camera) {
    if (!g.isTouchViewport || g.state !== "playing") return;
    const sources = [...g.rocks.map((rock) => ({ ...rock, color: rock.typeId === "fortress" ? "#ffcf66" : rock.typeId === "intruder" ? "#ff6fae" : g.colors.line })), ...g.enemyBullets.map((bullet) => ({ ...bullet, color: "#ffcf66" })), ...(g.boss ? [{ ...g.boss, color: "#ffcf66" }] : [])]
      .map((threat) => ({ ...threat, point: g.toScreen(threat.x, threat.y, camera), distance: wrappedDelta(threat.x, camera.x, g.width) ** 2 + wrappedDelta(threat.y, camera.y, g.height) ** 2 }))
      .filter((threat) => !g.isOnScreen(threat.point, 30)).sort((a, b) => a.distance - b.distance).slice(0, 5);
    const centerX = g.viewWidth / 2, centerY = g.viewHeight / 2, edgeX = Math.max(42, centerX - 34), edgeY = Math.max(82, centerY - 78);
    sources.forEach((threat) => { const dx = threat.point.x - centerX, dy = threat.point.y - centerY, ratio = Math.min(edgeX / Math.max(1, Math.abs(dx)), edgeY / Math.max(1, Math.abs(dy))), x = centerX + dx * ratio, y = centerY + dy * ratio, angle = Math.atan2(dy, dx); c.save(); c.translate(x, y); c.rotate(angle); c.strokeStyle = threat.color; c.lineWidth = 1.6; c.shadowColor = threat.color; c.shadowBlur = 10; c.beginPath(); c.moveTo(10, 0); c.lineTo(-7, -7); c.lineTo(-2, 0); c.lineTo(-7, 7); c.closePath(); c.stroke(); c.restore(); });
  }
  rock(g, c, r, camera) {
    g.withWorldTransform(c, r.x, r.y, camera, () => {
      this.sprites.draw(c, r.typeId, 0, 0, r.radius, r.angle, g.colors.line);
      if (r.typeId === 'fortress') {
        c.fillStyle = '#ffcf66';
        for (let i = 0; i < r.hp; i++) c.fillRect(-r.radius / 2 + i * 7, r.radius + 4, 4, 3);
      }
    });
  }
  boss(g, c, boss, camera) {
    const exposed = boss.nodes.every(node => node.hp <= 0);
    const charging = boss.finalAttackState === 'charging';
    const progress = charging ? Math.max(0, Math.min(1, 1 - boss.finalAttackTimer / 1.35)) : 0;
    const pulse = (Math.sin((g.missionSeconds || 0) * Math.PI * 4) + 1) / 2;
    g.withWorldTransform(c, boss.x, boss.y, camera, () => {
      if (charging) {
        // Stepped corona, behind the hull: larger and brighter as energy builds.
        c.save();
        for (let y = -96; y <= 96; y += 8) for (let x = -96; x <= 96; x += 8) {
          const distance = Math.hypot(x, y), radius = 76 + progress * 20;
          if (distance < 45 || distance > radius) continue;
          c.globalAlpha = (.18 + progress * .24 + pulse * .08) * (1 - (distance - 45) / 60);
          c.fillStyle = distance > radius - 12 ? '#ff8547' : '#ffd26a';
          c.fillRect(x - 4, y - 4, 8, 8);
        }
        c.restore();
      }
      this.sprites.draw(c, exposed ? 'core' : 'boss', 0, 0, 50, 0, g.colors.line);
      if (charging) {
        c.save();
        c.fillStyle = '#fff3bd'; c.shadowColor = '#ffb347'; c.shadowBlur = 18 + progress * 18;
        const core = 12 + Math.round(progress * 2) * 4;
        c.globalAlpha = .55 + progress * .35;
        c.fillRect(-core, -core + 4, core * 2, core * 2 - 8);
        c.fillRect(-core + 4, -core, core * 2 - 8, core * 2);
        c.globalAlpha = 1;
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * TAU + progress * .3;
          const r = 92 - ((progress * 2 + i / 12) % 1) * 38;
          const size = progress > .7 ? 8 : 6;
          c.fillRect(Math.round(Math.cos(a) * r / 4) * 4 - size / 2, Math.round(Math.sin(a) * r / 4) * 4 - size / 2, size, size);
        }
        c.restore();
      }
    });
    for (const node of boss.nodes) if (node.hp > 0) g.withWorldTransform(c, node.x, node.y, camera, () => {
      this.sprites.draw(c, 'node', 0, 0, 22, 0, g.colors.line);
      c.fillStyle = '#f477b4';
      for (let i = 0; i < node.hp; i++) c.fillRect(-9 + i * 7, 28, 4, 3);
    });
  }
}
