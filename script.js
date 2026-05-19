//  AUTO RPG v2 · CHAOS ARENA
// ─────────────────────────────────────────────

const ASSET_PATH = 'assets/Tiny RPG Character Asset Pack v1.03 -Free Soldier&Orc/Characters(100x100)/Soldier/Soldier with shadows/';
const SPRITES = {
    soldier: {
        idle: new Image(),
        walk: new Image(),
        attack: new Image(),
        hurt: new Image(),
        death: new Image()
    }
};
SPRITES.soldier.idle.src = ASSET_PATH + 'Soldier-Idle.png';
SPRITES.soldier.walk.src = ASSET_PATH + 'Soldier-Walk.png';
SPRITES.soldier.attack.src = ASSET_PATH + 'Soldier-Attack01.png';
SPRITES.soldier.hurt.src = ASSET_PATH + 'Soldier-Hurt.png';
SPRITES.soldier.death.src = ASSET_PATH + 'Soldier-Death.png';

const ORC_PATH = 'assets/Tiny RPG Character Asset Pack v1.03 -Free Soldier&Orc/Characters(100x100)/Orc/Orc with shadows/';
SPRITES.orc = {
    idle: new Image(),
    walk: new Image(),
    attack: new Image(),
    hurt: new Image(),
    death: new Image()
};
SPRITES.orc.idle.src = ORC_PATH + 'Orc-Idle.png';
SPRITES.orc.walk.src = ORC_PATH + 'Orc-Walk.png';
SPRITES.orc.attack.src = ORC_PATH + 'Orc-Attack01.png';
SPRITES.orc.hurt.src = ORC_PATH + 'Orc-Hurt.png';
SPRITES.orc.death.src = ORC_PATH + 'Orc-Death.png';

const TILE_PATH = 'assets/Cute_Fantasy_Free/Tiles/';
const DIRT_TILE = new Image();
DIRT_TILE.src = 'assets/dirt/Dirt_09-128x128.png';

const OAK_TREE = new Image();
OAK_TREE.src = 'assets/Cute_Fantasy_Free/Outdoor decoration/Oak_Tree.png';

const CHEST_SPRITE = new Image();
CHEST_SPRITE.src = 'assets/chest/RPG Chests.png';
const CHEST_W = 32;
const CHEST_H = 32;

const NEBULA_SPRITE = new Image();
NEBULA_SPRITE.src = 'assets/Free Pixel Effects Pack/12_nebula_spritesheet.png';

const PIPO_LIGHT_PILLAR = new Image();
PIPO_LIGHT_PILLAR.src = 'assets/Pipoya VFX LightPillar/192x192/pipo-mapeffect013a-front.png';

const PIPO_REVIVE_PILLAR = new Image();
PIPO_REVIVE_PILLAR.src = 'assets/Pipoya VFX LightPillar/192x192/pipo-mapeffect013c-front.png';

const RETRO_IMPACT = new Image();
RETRO_IMPACT.src = 'assets/Retro Impact Effect Pack 5/Retro Impact Effect Pack 5 F.png';

const RETRO_CRIT = new Image();
RETRO_CRIT.src = 'assets/Retro Impact Effect Pack 5/Retro Impact Effect Pack 5 A.png';

const DEATH_EFFECT = new Image();
DEATH_EFFECT.src = 'assets/Effect and FX Pixel Part 12 Free/568.png';

const BLOOD_EFFECT = new Image();
BLOOD_EFFECT.src = 'assets/blood/4_100x100px.png';

const REVIVE_ICON = new Image();
REVIVE_ICON.src = 'assets/revive%20icon/439.png';

const BOSS_PATH = 'assets/Free-Top-Down-Orc-Game-Character-Pixel-Art/PNG/Orc3/';
SPRITES.boss = {
    idle: new Image(),
    walk: new Image(),
    attack: new Image(),
    hurt: new Image(),
    death: new Image()
};
SPRITES.boss.idle.src = BOSS_PATH + 'orc3_idle/orc3_idle_full.png';
SPRITES.boss.walk.src = BOSS_PATH + 'orc3_walk/orc3_walk_full.png';
SPRITES.boss.attack.src = BOSS_PATH + 'orc3_attack/orc3_attack_full.png';
SPRITES.boss.hurt.src = BOSS_PATH + 'orc3_hurt/orc3_hurt_full.png';
SPRITES.boss.death.src = BOSS_PATH + 'orc3_death/orc3_death_full.png';

// ─── Visual Effects Class ───────────────────
class CombatEffect {
    constructor(x, y, color, type = 'spark') {
        this.x = x;
        this.y = y;
        this.color = color;
        this.life = 1.0;
        this.decay = 0.02 + Math.random() * 0.04;
        this.size = 2 + Math.random() * 3;
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 3;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.type = type;
    }

    update(dt = 1 / 60) {
        this.x += this.vx * (dt * 60);
        this.y += this.vy * (dt * 60);
        this.life -= 0.02 * (dt * 60);
        return this.life > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        if (this.type === 'spark') {
            ctx.arc(this.x, this.y, this.size * this.life, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 'levelup') {
            // Subtle golden glow
            const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, (1 - this.life) * 30);
            grad.addColorStop(0, this.color);
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.arc(this.x, this.y, (1 - this.life) * 30, 0, Math.PI * 2);
            ctx.fill();

            ctx.font = `${this.size * 1.2}px serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('✨', this.x + (Math.random() - 0.5) * 8, this.y + (Math.random() - 0.5) * 8);
        } else if (this.type === 'revive') {
            ctx.font = `${this.size * 2}px serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('✨', this.x, this.y);
        } else if (this.type === 'crit') {
            // Central flash only (rays removed as requested)

            // Central flash
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, (1 - this.life) * 15, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Impact
            ctx.arc(this.x, this.y, (this.size + 10) * (1 - this.life), 0, Math.PI * 2);
            ctx.lineWidth = 2;
            ctx.strokeStyle = this.color;
            ctx.stroke();
            ctx.fill();
        }
        ctx.restore();
    }
}

// ─── Sprite Effect Class ────────────────────
class SpriteEffect {
    constructor(x, y, spriteSheet, scale = 1.0, loop = false, frameW = 100, frameH = 100, targetEntity = null, offsetY = 0, forceRow = null, frameCount = null) {
        this.x = x;
        this.y = y;
        this.sprite = spriteSheet;
        this.scale = scale;
        this.scaleX = scale;
        this.scaleY = scale;
        this.loop = loop;
        this.frame = 0;
        this.frameTimer = 0;
        this.frameWidth = frameW;
        this.frameHeight = frameH;
        this.isDead = false;
        this.totalFrames = frameCount || 61; // Optional override for total frames
        this.targetEntity = targetEntity;
        this.offsetY = offsetY;
        this.renderY = y;
        this.forceRow = forceRow;
    }

    update(dt = 1 / 60) {
        if (this.targetEntity) {
            this.x = this.targetEntity.x;
            this.y = this.targetEntity.y + 0.1; // Sort right after the entity (above it)
            this.renderY = this.targetEntity.y + this.offsetY; // Visually apply offset
        } else {
            this.renderY = this.y;
        }
        this.frameTimer += dt * 60; // Use dt for time-based animation
        if (this.frameTimer >= 4) { // Next frame every 4 logic-frames (~15fps)
            this.frame++;
            this.frameTimer = 0;

            if (this.sprite.complete && this.sprite.naturalWidth > 0 && !this.forceRow && !this.totalFramesOverride) {
                const cols = Math.floor(this.sprite.naturalWidth / this.frameWidth);
                const rows = Math.floor(this.sprite.naturalHeight / this.frameHeight);
                this.totalFrames = cols * rows;
            }

            if (this.frame >= this.totalFrames) {
                if (this.loop) {
                    this.frame = 0;
                } else {
                    this.isDead = true;
                }
            }
        }
        return !this.isDead;
    }

    draw(ctx, dt = 1 / 60) {
        if (!this.sprite.complete || this.sprite.naturalWidth === 0) return;

        const cols = Math.floor(this.sprite.naturalWidth / this.frameWidth);
        const col = this.frame % cols;
        const row = this.forceRow !== null ? this.forceRow : Math.floor(this.frame / cols);

        const sx = col * this.frameWidth;
        const sy = row * this.frameHeight;

        ctx.save();
        ctx.translate(this.x, this.renderY);
        ctx.scale(this.scaleX, this.scaleY);

        ctx.drawImage(
            this.sprite,
            sx, sy, this.frameWidth, this.frameHeight,
            -this.frameWidth / 2, -this.frameHeight / 2 - 10,
            this.frameWidth, this.frameHeight
        );
        ctx.restore();
    }
}

// ─── Entity Base Class ───────────────────────
class Entity {
    constructor(x, y, radius, color, spriteSet = SPRITES.soldier) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.spriteSet = spriteSet;
        this.hp = 100;
        this.maxHp = 100;
        this.isDead = false;
        this.baseSpeed = 1;
        this.target = null;
        this.isFleeing = false;
        this.fleeTarget = null;  // entity to flee FROM
        this.fleeTimer = 0;     // frames remaining in flee state
        this.hurtTimer = 0;     // frames to flash when hit
        this.ignoredTargets = new Set(); // Temporarily ignore certain targets if stuck
        this.stuckTimer = 0;
        this.teamId = null;   // Add team support
        this.teamColor = null; // Add team color

        // Animation state
        this.frame = 0;
        this.frameTimer = 0;
        this.state = 'idle'; // idle, walk, attack, hurt, death
        this.facing = 1; // 1 for right, -1 for left
    }

    get speed() { return this.baseSpeed; }

    updateAnimation(frameCount, dt = 1 / 60) {
        this.frameTimer += dt * 60;
        if (this.frameTimer >= 6) { // Change frame every 6 frames (~10fps)
            this.frame = (this.frame + 1) % frameCount;
            this.frameTimer = 0;
        }
    }

    draw(ctx, dt = 1 / 60) {
        if (this.isDead && this.state !== 'death') {
            this.state = 'death';
            this.frame = 0;
        }

        // Determine state and frame count
        let sprite = null;
        let frames = 1;

        if (this.isDead) {
            sprite = this.spriteSet.death;
            frames = 4;
            if (this.frame === frames - 1) {
                // Stay on last frame of death
            } else {
                this.updateAnimation(frames, dt); // Use dt
            }
        } else if (this.hurtTimer > 0) {
            sprite = this.spriteSet.hurt;
            frames = 4;
            this.updateAnimation(frames, dt); // Use dt
        } else if (this.target && Math.hypot(this.target.x - this.x, this.target.y - this.y) < this.radius + this.target.radius + 10) {
            // Very close to target, probably attacking
            sprite = this.spriteSet.attack;
            frames = 6;
            this.updateAnimation(frames, dt); // Use dt
        } else if (Math.abs(this.vx || 0) > 0.01 || Math.abs(this.vy || 0) > 0.01 || this.target) { // Changed 0.1 to 0.01
            sprite = this.spriteSet.walk;
            frames = 8;
            this.updateAnimation(frames, dt); // Use dt
        } else {
            sprite = this.spriteSet.idle;
            frames = 6;
            this.updateAnimation(frames, dt); // Use dt
        }

        if (sprite && sprite.complete) {
            ctx.save();
            ctx.translate(this.x, this.y);

            // Flip based on facing
            if (this.target) {
                this.facing = (this.target.x > this.x) ? 1 : -1;
            }
            ctx.scale(this.facing, 1);

            // Draw team indicator if in a team
            if (this.teamColor && !this.isDead) {
                ctx.beginPath();
                ctx.arc(0, 0, this.radius + 2, 0, Math.PI * 2);
                ctx.strokeStyle = this.teamColor;
                ctx.lineWidth = 2;
                ctx.setLineDash([4, 4]);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.lineWidth = 1;
            }

            const sw = 100, sh = 100;
            // Mega Scale: 14 radius -> 140px size (was 80px)
            const size = (this.radius / 14) * 140;
            const dw = size, dh = size;

            ctx.drawImage(
                sprite,
                this.frame * sw, 0, sw, sh,
                -dw / 2, -dh / 2 - (size * 0.12), dw, dh
            );
            ctx.restore();
        } else {
            // Fallback to circle
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            if (this.hurtTimer > 0) {
                ctx.fillStyle = this.hurtTimer % 4 < 2 ? 'white' : this.color;
            } else {
                ctx.fillStyle = this.color;
            }
            ctx.fill();
            ctx.closePath();
        }

        this.drawHpBar(ctx);
    }

    drawHpBar(ctx) {
        const bw = 32, bh = 4;
        // Lowered further (from 82 to 65)
        const yo = (this.radius / 14) * 65;
        const pct = Math.max(0, this.hp / this.maxHp);
        const barX = this.x - bw / 2;
        const barY = this.y - yo;

        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(barX, barY, bw, bh);

        let barColor = '#00ff9d';
        if (pct < 0.5) barColor = '#ffb830';
        if (pct < 0.25) barColor = '#ff3b5c';

        ctx.fillStyle = barColor;
        ctx.fillRect(barX, barY, bw * pct, bh);
    }

    moveTowardsTarget(dt = 1 / 60) {
        if (!this.target || this.isDead || this.target.isDead) {
            this.target = null;
            if (this.stuckTimer > 0) this.stuckTimer--;
            else this.ignoredTargets.clear(); // Clear memory when freely roaming

            if (Math.random() < 0.04) {
                this.x += (Math.random() - 0.5) * this.speed * 3 * (dt * 60);
                this.y += (Math.random() - 0.5) * this.speed * 3 * (dt * 60);
            }
            return;
        }
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const dist = Math.hypot(dx, dy);
        const range = this.radius + this.target.radius + 5;
        if (dist > range) {
            const vx = (dx / dist) * this.speed * (dt * 60);
            const vy = (dy / dist) * this.speed * (dt * 60);
            this.x += vx;
            this.y += vy;
            this.vx = vx;
            this.vy = vy;
        } else {
            this.vx = 0;
            this.vy = 0;
        }
    }

    pushAwayFromTrees(trees) {
        if (!trees) return false;
        let collided = false;
        for (const tree of trees) {
            const dx = this.x - tree.x;
            const dy = this.y - tree.y;
            const dist = Math.hypot(dx, dy);
            const minDist = this.radius + tree.radius;
            if (dist < minDist && dist > 0) {
                const push = (minDist - dist) / dist;
                this.x += dx * push;
                this.y += dy * push;
                collided = true;
            }
        }
        return collided;
    }

    // Move AWAY from a threat entity at boosted speed
    // cvw, cvh = canvas width/height for wall detection
    fleeFrom(threat, cvw, cvh, dt = 1 / 60) {
        if (!threat) return;
        let dx = this.x - threat.x;
        let dy = this.y - threat.y;
        const dist = Math.hypot(dx, dy);

        if (dist === 0) {
            const angle = Math.random() * Math.PI * 2;
            dx = Math.cos(angle);
            dy = Math.sin(angle);
        } else {
            dx /= dist;
            dy /= dist;
        }

        const moveSpeed = this.speed * 1.6;
        let nextX = this.x + dx * moveSpeed * (dt * 60);
        let nextY = this.y + dy * moveSpeed * (dt * 60);

        // Wall detection & Sliding logic
        const margin = this.radius + 5;
        const hitLeft = nextX < margin;
        const hitRight = nextX > cvw - margin;
        const hitTop = nextY < margin;
        const hitBottom = nextY > cvh - margin;

        if (hitLeft || hitRight || hitTop || hitBottom) {
            // Check if we can slide horizontally or vertically
            const canSlideX = !hitLeft && !hitRight;
            const canSlideY = !hitTop && !hitBottom;

            if (canSlideX && !canSlideY) {
                // Hitting top/bottom wall, slide horizontally
                this.x += dx * moveSpeed * (dt * 60);
            } else if (!canSlideX && canSlideY) {
                // Hitting left/right wall, slide vertically
                this.y += dy * moveSpeed * (dt * 60);
            } else {
                // Stuck in a corner or hitting both axes
                // Move towards center slightly to escape pinning
                const centerX = cvw / 2;
                const centerY = cvh / 2;
                const toCenterX = (centerX - this.x) > 0 ? 1 : -1;
                const toCenterY = (centerY - this.y) > 0 ? 1 : -1;
                this.x += toCenterX * moveSpeed * 0.5;
                this.y += toCenterY * moveSpeed * 0.5;
            }
        } else {
            // Normal flee
            this.x = nextX;
            this.y = nextY;
        }
    }

    // Draw the panic ring + emoji indicator (called from subclasses when fleeing)
    drawFleeIndicator(ctx) {
        const pulse = (Date.now() % 600) / 600; // 0-1 oscillating
        const alpha = 0.4 + Math.sin(pulse * Math.PI * 2) * 0.3;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + 5 + pulse * 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,60,60,${alpha})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.closePath();
        ctx.lineWidth = 1;
        // Floating emoji above entity
        ctx.font = '13px serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'white';
        ctx.fillText('💨', this.x, this.y - this.radius - 24);
    }
}

// ─── Tree (Obstacle) ────────────────────────
class Tree {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 20; // collision radius
        this.crownRadius = 30; // used for boundary logic
    }

    draw(ctx) {
        // shadow
        ctx.globalAlpha = 0.2;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + 10, 25, 12, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#000';
        ctx.fill();
        ctx.globalAlpha = 1;

        if (OAK_TREE.complete && OAK_TREE.naturalWidth > 0) {
            // Oak tree sprite proportions
            const w = 96;
            const h = 120;
            // Draw anchored mostly at the bottom (trunk)
            ctx.drawImage(OAK_TREE, this.x - w / 2, this.y - h + 30, w, h);
        } else {
            ctx.fillStyle = '#1e8036';
            ctx.beginPath();
            ctx.arc(this.x, this.y - 20, 30, 0, Math.PI * 2);
            ctx.fill();
            ctx.closePath();
        }
    }
}

// ─── Airdrop ─────────────────────────────────
class Airdrop extends Entity {
    constructor(x, y, id) {
        super(x, y, 12, '#fbbf24');
        this.id = `airdrop-${id}`;
        this.name = 'Airdrop';
        this.isAirdrop = true;
        this.maxHp = 9999;
        this.hp = this.maxHp;
        this.pulse = 0;
        
        // Animation states
        this.isOpening = false;
        this.openFrame = 0;
        this.openTimer = 0;
        this.claimCallback = null;
    }

    open(callback) {
        if (this.isOpening) return;
        this.isOpening = true;
        this.claimCallback = callback;
    }

    draw(ctx, dt = 1 / 60) {
        if (this.isDead) return;

        // Visual feedback (glow)
        this.pulse = (this.pulse + 0.08 * (dt * 60)) % (Math.PI * 2);
        const glowSize = 3 + Math.sin(this.pulse) * 2;
        ctx.shadowColor = 'rgba(251,191,36,0.9)';
        ctx.shadowBlur = 10 + glowSize;

        if (CHEST_SPRITE.complete && CHEST_SPRITE.naturalWidth > 0) {
            // Animation logic
            if (this.isOpening) {
                this.openTimer += dt * 60;
                if (this.openTimer >= 8) { // Frame change every 8 ticks
                    this.openFrame++;
                    this.openTimer = 0;
                    if (this.openFrame > 3) {
                        this.isDead = true;
                        if (this.claimCallback) this.claimCallback();
                    }
                }
            }

            const frame = Math.min(3, this.openFrame);
            const col = 2; // Column 3 (index 2)
            
            const sw = CHEST_W;
            const sh = CHEST_H;
            const dw = 40; // Slightly larger draw size
            const dh = 40;

            ctx.drawImage(
                CHEST_SPRITE,
                col * sw, frame * sh, sw, sh,
                this.x - dw / 2, this.y - dh + 10, dw, dh
            );
        } else {
            // Fallback square
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(this.x - this.radius, this.y - this.radius, this.radius * 2, this.radius * 2);
        }

        ctx.shadowColor = 'transparent';
    }
}

// ─── Monster ──────────────────────────────────
class Monster extends Entity {
    constructor(x, y, id, level = 1) {
        super(x, y, 15, '#ef4444', SPRITES.orc); // Increased radius to 15 (was 10)
        this.id = `monster-${id}`;
        this.level = level;
        this.name = `Orc Lv${level}`;
        this.maxHp = Math.floor((40 + Math.random() * 25) * (1 + (level - 1) * 0.3));
        this.hp = this.maxHp;
        this.baseAtk = Math.floor((5 + Math.random() * 5) * (1 + (level - 1) * 0.3));
        this.baseDef = 2 + (level - 1);
        this.expValue = Math.floor((15 + Math.random() * 10) * (1 + (level - 1) * 0.5));
        this.attackCooldown = 0;
    }

    get atk() { return this.baseAtk; }
    get def() { return this.baseDef; }

    draw(ctx, dt = 1 / 60) {
        if (this.isDead) return;
        super.draw(ctx, dt);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.level, this.x, this.y);
        ctx.textBaseline = 'alphabetic';
    }

    attackTarget(target, logCallback, currentPhase, game) {
        if (this.attackCooldown > 0) return;
        const damage = Math.floor(this.atk * (0.8 + Math.random() * 0.4));
        if (target instanceof Player) {
            target.takeDamage(damage, this, logCallback, currentPhase, game);
            this.attackCooldown = 60;
        }
    }
}

// ─── Boss ─────────────────────────────────────
class Boss extends Monster {
    constructor(x, y, id, level = 30) {
        super(x, y, id, level);
        this.spriteSet = SPRITES.boss; // Use premium Orc3 assets
        this.id = `boss-${id}`;
        this.name = `☠ BOSS Lv${level}`;
        this.color = '#c084fc';
        this.radius = 18; // Reduced 50% as requested
        this.isBoss = true;

        // Bosses are much stronger
        this.maxHp = Math.floor((500 + Math.random() * 100) * (1 + (level - 30) * 0.1));
        this.hp = this.maxHp;
        this.baseAtk = Math.floor((25 + Math.random() * 10) * (1 + (level - 30) * 0.05));
        this.baseDef = 15 + Math.floor((level - 30) * 0.5);
        this.expValue = Math.floor(200 + level * 5);
        this.baseSpeed = 0.8;
        this.attackCooldown = 0;
        this.pulse = 0;
    }

    draw(ctx, dt = 1 / 60) {
        if (this.isDead) return;
        this.pulse = (this.pulse + 0.05 * (dt * 60)) % (Math.PI * 2);

        // Enhanced Elliptical Boss Aura
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(1.4, 0.7); // Make it elliptical (wider than tall)

        ctx.beginPath();
        const auraRadius = this.radius + 15 + Math.sin(this.pulse) * 10;
        const grad = ctx.createRadialGradient(0, 0, this.radius * 0.5, 0, 0, auraRadius);
        grad.addColorStop(0, 'rgba(192,132,252,0.4)');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.closePath();
        ctx.restore();

        ctx.shadowColor = 'transparent';

        // Render the actual Orc sprite
        if (this.spriteSet.idle.complete && this.spriteSet.idle.naturalWidth > 0) {
            // Orc3 specialized 64x64 Grid Sheet Logic
            let sprite = null;
            let frames = 4;

            if (this.isDead) {
                sprite = this.spriteSet.death;
                frames = 8; // 8 frames in death
            } else if (this.hurtTimer > 0) {
                sprite = this.spriteSet.hurt;
                frames = 6; // 6 frames in hurt
            } else if (this.target && Math.hypot(this.target.x - this.x, this.target.y - this.y) < this.radius + this.target.radius + 10) {
                sprite = this.spriteSet.attack;
                frames = 8; // 8 frames in attack
            } else if (Math.abs(this.vx || 0) > 0.01 || Math.abs(this.vy || 0) > 0.01 || this.target) {
                sprite = this.spriteSet.walk;
                frames = 6; // 6 frames in walk
            } else {
                sprite = this.spriteSet.idle;
                frames = 4; // 4 frames in idle
            }

            if (sprite && sprite.complete) {
                this.updateAnimation(frames, dt);

                // Orc3 frames are exactly 64x64
                const sw = 64, sh = 64;

                ctx.save();
                ctx.translate(this.x, this.y);
                if (this.target) this.facing = (this.target.x > this.x) ? 1 : -1;
                ctx.scale(this.facing, 1);

                const size = (this.radius / 14) * 140;
                const dw = size, dh = size;

                ctx.drawImage(
                    sprite,
                    (this.frame % frames) * sw + 1, 1, sw - 2, sh - 2, // Inset by 1px to prevent bleeding
                    -dw / 2, -dh / 2 - (size * 0.12), dw, dh
                );
                ctx.restore();
            }
        } else {
            super.draw(ctx, dt);
        }

        // Boss label
        ctx.fillStyle = '#ff3b5c';
        ctx.font = 'black 16px Orbitron';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 4;
        ctx.fillText('☠ GIGA ORC BOSS ☠', this.x, this.y - (this.radius / 14) * 95); // Lowered from 112
        ctx.shadowColor = 'transparent';
        ctx.textBaseline = 'alphabetic';

        this.drawHpBar(ctx);
    }

    drawHpBar(ctx) {
        // Wider bar for boss
        const bw = 60, bh = 6;
        const yo = (this.radius / 14) * 75; // Lowered from 92
        const pct = Math.max(0, this.hp / this.maxHp);
        const barX = this.x - bw / 2;
        const barY = this.y - yo;

        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        ctx.fillRect(barX, barY, bw, bh);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(barX, barY, bw * pct, bh);
    }
}

// ─── Player ───────────────────────────────────
class Player extends Entity {
    constructor(id, x, y, teamId = null, teamColor = null) {
        super(x, y, 14, '#00c8ff');
        this.id = id;
        this.teamId = teamId;
        this.teamColor = teamColor;
        this.name = teamId !== null ? `T${teamId} P${id}` : `Player ${id}`;
        this.level = 1;
        this.exp = 0;
        this.expToNext = 25;
        this.kills = 0;
        this.damageDealt = 0;
        this.pulse = 0; // For level 99 aura pulse

        this.baseMaxHp = 100 + Math.floor(Math.random() * 20);
        this.maxHp = this.baseMaxHp;
        this.hp = this.maxHp;
        this.baseAtk = 15 + Math.floor(Math.random() * 5);
        this.baseDef = 5 + Math.floor(Math.random() * 5);
        this.baseSpeed = 1.5 + Math.random() * 1;

        this.buffTimers = {
            atk: 0,
            def: 0,
            speed: 0,
            expBonus: 0,
            invincible: 0,
            xpDouble: 0,
            lifesteal: 0
        };
        this.hasRevive = false;
        this.critRate = 0.15;
        this.dodgeRate = 0.15;
        this.counterRate = 0.05;
    }

    get atk() { return this.buffTimers.atk > 0 ? Math.floor(this.baseAtk * 1.5) : this.baseAtk; }
    get def() { return this.buffTimers.def > 0 ? Math.floor(this.baseDef * 1.5) : this.baseDef; }
    get speed() { return this.buffTimers.speed > 0 ? this.baseSpeed * 1.6 : this.baseSpeed; }

    draw(ctx, dt = 1 / 60) {
        // Level 99+ Aura (Draw BEFORE super.draw to be underneath)
        if (this.level >= 99 && !this.isDead) {
            if (!this.auraEffect) {
                this.auraEffect = new SpriteEffect(this.x, this.y, NEBULA_SPRITE, 1.1, true); // Reduced size 50% (was 2.2)
            }
            this.auraEffect.x = this.x;
            this.auraEffect.y = this.y;
            this.auraEffect.update(dt);
            this.auraEffect.draw(ctx, dt);
        } else {
            this.auraEffect = null;
        }

        // super.draw handles the sprite and HP bar
        super.draw(ctx, dt);

        // Tick hurt timer
        if (this.hurtTimer > 0) this.hurtTimer -= dt * 60;

        // Revive effect (row 5)
        if (this.hasRevive && !this.isDead) {
            if (!this.reviveEffect) {
                // Using 64x64 frame size based on image dimensions 640x576 (10x9 grid)
                // Row 5 is index 4, frameCount = 10
                // Adjusted: higher (-40 offset) and narrower (scaleX 0.6, scaleY 1.4)
                this.reviveEffect = new SpriteEffect(this.x, this.y, REVIVE_ICON, 1.2, true, 64, 64, this, -40, 4, 10);
                this.reviveEffect.scaleX = 0.6;
                this.reviveEffect.scaleY = 1.4;
            }
            this.reviveEffect.update(dt);
            this.reviveEffect.draw(ctx, dt);
        } else {
            this.reviveEffect = null;
        }

        // Name tag
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.font = '9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.name, this.x, this.y - (this.radius / 14) * 82); // Lowered from 102

        // Level number
        ctx.fillStyle = 'white';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.level, this.x, this.y);
        ctx.textBaseline = 'alphabetic';
    }

    createDOM(container) {
        const div = document.createElement('div');
        div.className = 'player-card no-avatar'; // Added no-avatar class
        div.id = `player-${this.id}`;
        div.innerHTML = `
            <div class="card-content">
            <div class="player-header">
                <span class="player-name">${this.name}</span>
                <span class="player-level" id="lvl-${this.id}">Lv 1</span>
            </div>
            <div class="hp-text" id="hp-text-${this.id}">${this.hp}/${this.maxHp}</div>
            <div class="player-stats">
                <span class="stat-atk" id="atk-${this.id}">⚔ ${this.atk}</span>
                <span class="stat-def" id="def-${this.id}">🛡 ${this.def}</span>
                <div class="buff-container" id="buffs-${this.id}"></div>
            </div>
            <div class="exp-container">
                <div class="exp-fill" id="exp-bar-${this.id}"></div>
            </div>
            </div>
        `;
        container.appendChild(div);
        this.element = div;
        this.updateDOM();
    }

    updateDOM() {
        if (!this.element) return;

        const lvlEl = document.getElementById(`lvl-${this.id}`);
        const atkEl = document.getElementById(`atk-${this.id}`);
        const defEl = document.getElementById(`def-${this.id}`);
        const hpText = document.getElementById(`hp-text-${this.id}`);
        const expBar = document.getElementById(`exp-bar-${this.id}`);
        const buffs = document.getElementById(`buffs-${this.id}`);

        if (lvlEl) lvlEl.innerText = `Lv ${this.level}`;
        if (atkEl) atkEl.innerText = `⚔ ${this.atk}`;
        if (defEl) defEl.innerText = `🛡 ${this.def}`;

        if (buffs) {
            let html = '';
            if (this.buffTimers.atk > 0) html += '<span class="buff-icon" title="ATK+50%">⚔️</span>';
            if (this.buffTimers.def > 0) html += '<span class="buff-icon" title="DEF+50%">🛡️</span>';
            if (this.buffTimers.speed > 0) html += '<span class="buff-icon" title="SPD+60%">👟</span>';
            if (this.buffTimers.expBonus > 0) html += '<span class="buff-icon" title="EXP+10%">✨</span>';
            if (this.buffTimers.invincible > 0) html += '<span class="buff-icon" title="Invincible">⭐</span>';
            if (this.buffTimers.xpDouble > 0) html += '<span class="buff-icon" title="2x EXP">💫</span>';
            if (this.buffTimers.lifesteal > 0) html += '<span class="buff-icon" title="Lifesteal">🩸</span>';
            if (this.hasRevive) html += '<span class="buff-icon" title="Revive Token">👼</span>';
            buffs.innerHTML = html;
        }

        const pct = Math.max(0, (this.hp / this.maxHp) * 100);
        const hpColor = pct < 30 ? 'rgba(255, 59, 92, 0.2)' : pct < 60 ? 'rgba(255, 184, 48, 0.15)' : 'rgba(0, 255, 157, 0.1)';
        this.element.style.setProperty('--hp-pct', `${pct}%`);
        this.element.style.setProperty('--hp-color', hpColor);

        if (hpText) {
            if (this.isDead) hpText.innerText = '☠ DEAD';
            else hpText.innerText = `${Math.floor(this.hp)} / ${Math.floor(this.maxHp)}`;
        }

        if (expBar) {
            expBar.style.width = `${Math.min(100, (this.exp / this.expToNext) * 100)}%`;
        }

        if (this.isDead && this.element) {
            this.element.classList.add('dead');
        }
    }

    tickBuffs() {
        if (this.isDead) return;
        for (const key in this.buffTimers) {
            if (this.buffTimers[key] > 0) {
                this.buffTimers[key]--;
                if (this.buffTimers[key] === 0) this.updateDOM();
            }
        }
    }

    gainExp(amount, logCallback, game) {
        let final = amount;
        if (this.buffTimers.xpDouble > 0) final *= 2;
        else if (this.buffTimers.expBonus > 0) final = Math.floor(final * 1.1);
        this.exp += final;
        this.showFloatingText(`+${final} XP`, 'float-exp');
        while (this.exp >= this.expToNext) {
            this.levelUp(logCallback, game);
        }
        this.updateDOM();
    }

    levelUp(logCallback, game) {
        this.level++;
        this.exp -= this.expToNext;
        this.expToNext = Math.floor(20 + this.level * 5);
        this.baseMaxHp += Math.floor(Math.random() * 15) + 10;
        this.maxHp = this.baseMaxHp;
        this.hp = this.maxHp;
        this.baseAtk += Math.floor(Math.random() * 5) + 3;
        this.baseDef += Math.floor(Math.random() * 3) + 2;
        this.radius = Math.min(22, 14 + this.level * 0.4);
        if (this.element) this.element.classList.add('level-up');
        setTimeout(() => { if (this.element) this.element.classList.remove('level-up'); }, 1200);

        if (game) game.spawnLevelUpEffect(this);
        this.showFloatingText('LEVEL UP!', 'float-levelup');

        logCallback(`🌟 ${this.name} reached Level ${this.level}!`, 'levelup');
    }

    findItem(logCallback) {
        const roll = Math.random();
        if (roll < 0.18) {
            const n = Math.floor(Math.random() * 4) + 1;
            this.baseAtk += n;
            logCallback(`${this.name} found a weapon! +${n} ATK`, 'farm');
        } else if (roll < 0.36) {
            const n = Math.floor(Math.random() * 4) + 1;
            this.baseDef += n;
            logCallback(`${this.name} found armor! +${n} DEF`, 'farm');
        } else if (roll < 0.55) {
            const heal = Math.floor(Math.random() * 35) + 10;
            this.hp = Math.min(this.maxHp, this.hp + heal);
            this.showFloatingText(`+${heal}`, 'float-heal');
            logCallback(`${this.name} drank a potion! +${heal} HP`, 'farm');
        } else {
            const br = Math.random();
            if (br < 0.25) { this.buffTimers.atk = 10; logCallback(`${this.name} got ATK Buff (10s)!`, 'farm'); }
            else if (br < 0.5) { this.buffTimers.def = 10; logCallback(`${this.name} got DEF Buff (10s)!`, 'farm'); }
            else if (br < 0.75) { this.buffTimers.speed = 10; logCallback(`${this.name} got SPEED Buff (10s)!`, 'farm'); }
            else { this.buffTimers.expBonus = 10; logCallback(`${this.name} got EXP+10% (10s)!`, 'farm'); }
        }
        if (this.element) {
            this.element.classList.add('healing');
            setTimeout(() => { if (this.element) this.element.classList.remove('healing'); }, 500);
        }
        this.updateDOM();
    }

    claimAirdrop(logCallback) {
        const roll = Math.random();
        if (roll < 0.25) {
            this.hp = this.maxHp;
            logCallback(`🎁 ${this.name} claimed Airdrop: FULL HEAL!`, 'levelup');
        } else if (roll < 0.5) {
            this.buffTimers.invincible = 5; // 5s
            logCallback(`🎁 ${this.name} claimed Airdrop: INVINCIBLE (5s)!`, 'levelup');
        } else if (roll < 0.75) {
            this.hasRevive = true;
            logCallback(`🎁 ${this.name} claimed Airdrop: REVIVE TOKEN!`, 'levelup');
        } else {
            this.buffTimers.xpDouble = 10; // 10s
            logCallback(`🎁 ${this.name} claimed Airdrop: DOUBLE EXP (10s)!`, 'levelup');
        }
        this.updateDOM();
    }

    // Added attacker object and phase for counter logic
    takeDamage(damage, attacker, logCallback, phase, game, isCounter = false) {
        if (this.isDead) return;
        if (this.buffTimers && this.buffTimers.invincible > 0) {
            this.showFloatingText('IMMUNE', 'float-heal');
            return;
        }

        // 15% Chance to Dodge
        if (Math.random() < this.dodgeRate) {
            this.showFloatingText('DODGE', 'float-heal');
            logCallback(`💨 ${this.name} dodged the attack!`, 'farm');
            return;
        }

        const actual = Math.max(1, damage - Math.floor(this.def / 2));
        this.damageDealt = (this.damageDealt || 0); // no-op so field exists
        this.hp -= actual;
        this.hurtTimer = 12; // Flash for 12 frames

        if (game) {
            game.spawnHitEffect(this.x, this.y, this.color);
        }

        this.showFloatingText(`-${actual}`, 'float-damage');
        if (this.element) {
            this.element.classList.add('taking-damage');
            setTimeout(() => { if (this.element) this.element.classList.remove('taking-damage'); }, 350);
        }

        const sourceName = attacker ? attacker.name : 'Unknown';
        logCallback(`⚔️ ${sourceName} hit ${this.name} for ${actual}!`, 'combat');

        // 5% Chance to Counter Attack (Only Players in FIGHTING Phase)
        if (!isCounter && phase === 'FIGHTING' && this instanceof Player && attacker instanceof Player && !attacker.isDead) {
            if (Math.random() < this.counterRate) {
                this.showFloatingText('COUNTER', 'float-counter');
                logCallback(`⚡ ${this.name} countered ${attacker.name} for ${actual} damage!`, 'combat');
                attacker.takeDamage(actual, this, logCallback, phase, game, true); // Deal 'actual' damage back
            }
        }

        if (this.hp <= 0) {
            if (this.hasRevive) {
                this.hp = Math.floor(this.maxHp * 0.5);
                this.hasRevive = false;
                this.buffTimers.invincible = 3; // 3s invincible on revive
                logCallback(`👼 ${this.name} triggered their Revive Token!`, 'levelup');
                this.showFloatingText('REVIVED', 'float-heal');
                if (game) game.spawnReviveEffect(this);
                if (this.element) {
                    this.element.classList.add('reviving');
                    setTimeout(() => { if (this.element) this.element.classList.remove('reviving'); }, 1500);
                }
            } else {
                this.hp = 0;
                this.isDead = true;
                this.color = '#334155';
                logCallback(`💀 ${this.name} was slain by ${sourceName}!`, 'death');
                if (game) game.spawnDeathEffect(this.x, this.y);
            }
        }
        this.updateDOM();
    }

    attackTarget(target, logCallback, currentPhase, game) {
        if (this.attackCooldown > 0) return;
        if (this.element) {
            this.element.classList.add('attacking');
            setTimeout(() => { if (this.element) this.element.classList.remove('attacking'); }, 250);
        }

        let damage = Math.floor(this.atk * (0.8 + Math.random() * 0.4));
        let isCrit = false;

        // 15% Chance to Critical Hit
        if (Math.random() < this.critRate) {
            damage *= 2;
            isCrit = true;
            this.showFloatingText('CRIT! x2', 'float-crit');
            if (game) game.shake = 8;
        }

        if (target instanceof Monster) {
            target.hp -= damage;
            this.damageDealt = (this.damageDealt || 0) + damage;

            if (game) {
                if (isCrit) game.spawnCritEffect(target.x, target.y, target.color);
                else game.spawnHitEffect(target.x, target.y, target.color, 5);
            }

            // Lifesteal
            if (this.buffTimers.lifesteal > 0) {
                const heal = Math.floor(damage * 0.3);
                this.hp = Math.min(this.maxHp, this.hp + heal);
                this.showFloatingText(`+${heal}`, 'float-heal');
                if (game) {
                    game.effects.push(new SpriteEffect(target.x, target.y, BLOOD_EFFECT, 1.2, false, 100, 100));
                }
            }

            if (target.hp <= 0) {
                target.hp = 0;
                target.isDead = true;
                this.kills = (this.kills || 0) + (target.isBoss ? 1 : 0);
                this.gainExp(target.expValue, logCallback, game);
                logCallback(`🗡️ ${this.name} killed ${target.name} (+${target.expValue} XP)`, 'farm');

                // Boss kill reward
                if (target.isBoss) {
                    this.buffTimers.lifesteal = 30;
                    this.baseAtk += 10;
                    logCallback(`🩸 ${this.name} SLEW THE BOSS! +10 ATK & Lifesteal (15s)!`, 'boss');
                    if (game) {
                        game.showAnnouncement("BOSS DEFEATED!", `${this.name} ได้ทำการสยบบอสลงแล้ว!`);
                    }
                    this.updateDOM();
                } else if (Math.random() < 0.35) {
                    this.findItem(logCallback);
                }
                if (game) game.spawnDeathEffect(target.x, target.y);
                this.target = null;
            }
        } else if (target instanceof Airdrop) {
            if (!target.isOpening) {
                target.open(() => this.claimAirdrop(logCallback));
                this.target = null;
            }
        } else if (target instanceof Player) {
            target.takeDamage(damage, this, logCallback, currentPhase, game);
            this.damageDealt = (this.damageDealt || 0) + damage;

            if (this.buffTimers.lifesteal > 0) {
                const heal = Math.floor(damage * 0.3);
                this.hp = Math.min(this.maxHp, this.hp + heal);
                this.showFloatingText(`+${heal}`, 'float-heal');
                if (game) {
                    game.effects.push(new SpriteEffect(target.x, target.y, BLOOD_EFFECT, 1.2, false, 100, 100));
                }
            }

            if (target.isDead) {
                this.target = null;
                this.baseAtk += 2;
                this.baseMaxHp += 20;
                this.maxHp = this.baseMaxHp;
                this.hp = Math.min(this.maxHp, this.hp + 50);
                logCallback(`🩸 ${this.name} devours ${target.name}'s power!`, 'levelup');
                this.updateDOM();
            }
        }
        this.attackCooldown = 60;
    }

    showFloatingText(text, className) {
        if (!this.element) return;
        const el = document.createElement('div');
        el.className = `floating-text ${className}`;
        el.innerText = text;
        el.style.left = `${40 + Math.random() * 40}%`;
        el.style.top = `${15 + Math.random() * 40}%`;
        this.element.appendChild(el);
        setTimeout(() => { if (el.parentNode === this.element) this.element.removeChild(el); }, 900);
    }
}

// ─── Game Controller ──────────────────────────
class Game {
    constructor(playerCount, teamMode = false, teamCount = 2, playersPerTeam = 5) {
        this.players = [];
        this.monsters = [];
        this.airdrops = [];
        this.phase = 'FARMING';
        this.timeRemaining = 60;
        this.airdropTimer = 15;
        this.bossTimer = 30;
        this.bossCount = 0;
        this.entityIdCounter = 1;
        this.logicInterval = null;
        this.animationFrame = null;
        this.lastTime = performance.now();

        this.gameMode = teamMode ? 'TEAM' : 'FFA';
        this.teamCount = teamCount;
        this.playersPerTeam = playersPerTeam;
        this.teamColors = ['#00c8ff', '#ff3b5c', '#00ff9d', '#ffb830', '#c084fc', '#fbbf24'];

        // DOM refs
        this.logContainer = document.getElementById('log-container');
        this.gridContainer = document.getElementById('player-grid');
        this.phaseBadge = document.getElementById('phase-badge');
        this.timerValue = document.getElementById('timer');
        this.airdropText = document.getElementById('airdrop-timer');
        this.bossText = document.getElementById('boss-timer');
        this.aliveCountEl = document.getElementById('alive-count');
        this.totalCountEl = document.getElementById('total-count');
        this.bossHpbarWrap = document.getElementById('boss-hpbar-wrap');
        this.bossHpbarFill = document.getElementById('boss-hpbar-fill');
        this.bossHpbarName = document.getElementById('boss-hpbar-name');
        this.bossHpbarHpText = document.getElementById('boss-hpbar-hptext');
        this.announcementLayer = document.getElementById('announcement-layer');

        // Canvas
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        // Map generator canvas
        this.mapCanvas = document.createElement('canvas');
        this.mapCtx = this.mapCanvas.getContext('2d', { alpha: false });
        this.tileSize = 64;

        this.trees = [];
        this.effects = [];
        this.shake = 0;
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    spawnHitEffect(x, y, color = '#ffeb3b', count = 5) {
        // Retro Impact Effect (Row 14 -> index 13, 64x64 frame size probably, let's assume standard grid)
        // Usually impact packs are 64x64 or similar. Assuming 64x64 with 6-8 frames. Let's use 64x64 frameW/H and 7 total frames for row.
        this.effects.push(new SpriteEffect(x, y, RETRO_IMPACT, 1.2, false, 64, 64, null, 0, 13, 7));

        // Small fallback particles just in case or for extra juice
        for (let i = 0; i < 3; i++) {
            this.effects.push(new CombatEffect(x, y, color, 'spark'));
        }
    }

    showAnnouncement(text, subtext) {
        if (!this.announcementLayer) return;

        const el = document.createElement('div');
        el.className = 'boss-kill-announcement';
        el.innerHTML = `
            <div class="announcement-title">🏆 ${text}</div>
            <div class="announcement-sub">${subtext}</div>
        `;

        this.announcementLayer.innerHTML = '';
        this.announcementLayer.appendChild(el);

        setTimeout(() => {
            if (el.parentNode === this.announcementLayer) {
                el.classList.add('fade-out');
                setTimeout(() => el.remove(), 300);
            }
        }, 1000);
    }

    spawnLevelUpEffect(entity) {
        // Dynamic scale based on entity's radius, but reduced by 10x
        const scale = (entity.radius / 14) * 0.28;

        // Light Pillar Animation tracks the entity (offset Y by -5 to move up)
        this.effects.push(new SpriteEffect(entity.x, entity.y - 5, PIPO_LIGHT_PILLAR, scale, false, 192, 192, entity, -15));

        // Add some small gold spark particles
        this.spawnHitEffect(entity.x, entity.y - 5, '#fbbf24', 6);
    }

    spawnDeathEffect(x, y) {
        // Using 568.png, 64x64 dimensions, 12 frames per row
        // Locked to Row 9 (index 8) as requested
        const row = 8;
        this.effects.push(new SpriteEffect(x, y, DEATH_EFFECT, 2.0, false, 64, 64, null, 0, row, 12));

        // Extra smoke/dust
        this.spawnHitEffect(x, y, '#666', 3);
    }

    spawnCritEffect(x, y, color = '#ffeb3b') {
        // Red Retro Impact for Critical (Row 2 -> index 1)
        this.effects.push(new SpriteEffect(x, y, RETRO_CRIT, 1.8, false, 64, 64, null, 0, 1, 10));

        // One main sharp burst
        this.effects.push(new CombatEffect(x, y, color, 'crit'));
        // Plus some fast exploding sparkles
        for (let i = 0; i < 12; i++) {
            const eff = new CombatEffect(x, y, color, 'spark');
            eff.decay = 0.05 + Math.random() * 0.05;
            this.effects.push(eff);
        }
    }

    spawnReviveEffect(entity) {
        // Dynamic scale based on entity's radius, but reduced by 10x
        const scale = (entity.radius / 14) * 0.28;

        // Light Pillar Animation tracks the entity (offset Y by -15 to move up)
        this.effects.push(new SpriteEffect(entity.x, entity.y - 5, PIPO_REVIVE_PILLAR, scale, false, 192, 192, entity, -15));

        // Add some small gold spark particles
        this.spawnHitEffect(entity.x, entity.y - 5, '#fbbf24', 6);
    }

    resizeCanvas() {
        const c = this.canvas.parentElement;
        this.canvas.width = c.clientWidth;
        this.canvas.height = c.clientHeight;
        [...this.players, ...this.monsters].forEach(e => {
            e.x = Math.max(20, Math.min(this.canvas.width - 20, e.x));
            e.y = Math.max(20, Math.min(this.canvas.height - 20, e.y));
        });
        if (this.trees) {
            this.trees.forEach(t => {
                t.x = Math.max(t.crownRadius, Math.min(this.canvas.width - t.crownRadius, t.x));
                t.y = Math.max(t.crownRadius, Math.min(this.canvas.height - t.crownRadius, t.y));
            });
        }

        // Re-generate map on resize to fill new areas
        this.mapCanvas.width = this.canvas.width;
        this.mapCanvas.height = this.canvas.height;
        this.generateMap();
    }

    generateMap() {
        if (!this.mapCtx) return;

        // Base background to avoid empty pixels
        this.mapCtx.fillStyle = '#0a4221';
        this.mapCtx.fillRect(0, 0, this.mapCanvas.width, this.mapCanvas.height);

        // Dirt Tile repeating pattern
        if (DIRT_TILE.complete && DIRT_TILE.naturalWidth > 0) {
            const pattern = this.mapCtx.createPattern(DIRT_TILE, 'repeat');
            if (pattern) {
                this.mapCtx.fillStyle = pattern;
                this.mapCtx.fillRect(0, 0, this.mapCanvas.width, this.mapCanvas.height);
            }
        } else {
            DIRT_TILE.addEventListener('load', () => {
                const pattern = this.mapCtx.createPattern(DIRT_TILE, 'repeat');
                if (pattern) {
                    this.mapCtx.fillStyle = pattern;
                    this.mapCtx.fillRect(0, 0, this.mapCanvas.width, this.mapCanvas.height);
                }
            }, { once: true });
        }
    }

    spawnTrees(count) {
        this.trees = [];
        const margin = 60;
        for (let i = 0; i < count; i++) {
            let attempts = 0, placed = false;
            while (attempts++ < 30 && !placed) {
                const x = margin + Math.random() * (this.canvas.width - margin * 2);
                const y = margin + Math.random() * (this.canvas.height - margin * 2);
                // keep trees separated from each other
                const tooClose = this.trees.some(t => Math.hypot(t.x - x, t.y - y) < 60);
                if (!tooClose) {
                    this.trees.push(new Tree(x, y));
                    placed = true;
                }
            }
        }
    }

    init(count) {
        this.gridContainer.innerHTML = '';
        this.logContainer.innerHTML = '';
        this.players = [];
        this.monsters = [];
        this.airdrops = [];
        this.trees = [];

        if (this.gameMode === 'TEAM') {
            let pId = 1;
            for (let t = 1; t <= this.teamCount; t++) {
                const color = this.teamColors[(t - 1) % this.teamColors.length];
                for (let p = 0; p < this.playersPerTeam; p++) {
                    const x = 50 + Math.random() * (this.canvas.width - 100);
                    const y = 50 + Math.random() * (this.canvas.height - 100);
                    const player = new Player(pId++, x, y, t, color);
                    player.createDOM(this.gridContainer);
                    this.players.push(player);
                }
            }
            count = this.players.length;
        } else {
            for (let i = 1; i <= count; i++) {
                const x = 50 + Math.random() * (this.canvas.width - 100);
                const y = 50 + Math.random() * (this.canvas.height - 100);
                const p = new Player(i, x, y, i); // Pass i as teamId for unique targeting in FFA mode
                p.createDOM(this.gridContainer);
                this.players.push(p);
            }
        }

        this.spawnMonsters(Math.max(5, Math.floor(count / 2)));
        this.spawnTrees(Math.min(12, 8 + Math.floor(count / 4)));
        this.totalCountEl.innerText = count;
        this.updateAliveCount();
        this.log(`⚔️ Welcome to Auto RPG v2 · Chaos Arena! [${this.gameMode} MODE]`, 'levelup');
        this.log(`🌲 ${this.trees.length} trees block the battlefield!`, 'farm');
        this.setPhase('FARMING');

        this.lastTime = performance.now();
        this.logicInterval = setInterval(() => this.tick(), 1000);
        this.renderLoop();
    }

    // ── helpers ──────────────────────────────

    nextId() { return this.entityIdCounter++; }

    getAlivePlayers() { return this.players.filter(p => !p.isDead); }
    getAliveMonsters() { return this.monsters.filter(m => !m.isDead); }

    updateAliveCount() {
        this.aliveCountEl.innerText = this.getAlivePlayers().length;
    }

    log(msg, type = 'farm') {
        const el = document.createElement('div');
        el.className = `log-entry ${type}`;
        el.innerText = msg;
        this.logContainer.appendChild(el);
        if (this.logContainer.children.length > 60) {
            this.logContainer.removeChild(this.logContainer.firstChild);
        }
        this.logContainer.scrollTop = this.logContainer.scrollHeight;
    }

    // ── spawns ───────────────────────────────

    spawnMonsters(count) {
        const alive = this.getAlivePlayers();
        const maxLvl = alive.length > 0 ? Math.max(...alive.map(p => p.level)) : 1;
        for (let i = 0; i < count; i++) {
            const x = 20 + Math.random() * (this.canvas.width - 40);
            const y = 20 + Math.random() * (this.canvas.height - 40);
            const lvl = Math.floor(Math.random() * (maxLvl + 3)) + 1;
            this.monsters.push(new Monster(x, y, this.nextId(), lvl));
        }
    }

    spawnBoss() {
        const x = 50 + Math.random() * (this.canvas.width - 100);
        const y = 50 + Math.random() * (this.canvas.height - 100);
        const level = 30 + this.bossCount * 10;
        const boss = new Boss(x, y, this.nextId(), level);
        this.monsters.push(boss);
        this.bossCount++;
        this.log(`🚨 A BOSS (Lv${level}) HAS APPEARED! ALL PLAYERS BEWARE!`, 'boss');
        // Chance for players to retarget boss
        this.players.forEach(p => {
            if (Math.random() < 0.6) p.target = null;
        });
    }

    spawnAirdrop() {
        const x = 50 + Math.random() * (this.canvas.width - 100);
        const y = 50 + Math.random() * (this.canvas.height - 100);
        this.airdrops.push(new Airdrop(x, y, this.nextId()));
        this.log('🛬 AN AIRDROP HAS LANDED! Race to claim it!', 'levelup');
        this.players.forEach(p => {
            if (Math.random() < 0.4) p.target = null;
        });
    }

    // ── phase ────────────────────────────────

    setPhase(phase) {
        this.phase = phase;
        this.airdropTimer = 15;

        if (phase === 'FARMING') {
            this.timeRemaining = 60;
            this.phaseBadge.className = 'phase-badge';
            this.phaseBadge.innerText = 'FARMING';
            this.timerValue.className = 'timer-value';
            this.log('🌿 Farming Phase — hunt monsters and grow stronger!', 'farm');
            this.players.forEach(p => p.target = null);
        } else {
            this.timeRemaining = 10;
            this.phaseBadge.className = 'phase-badge fighting';
            this.phaseBadge.innerText = 'FIGHTING';
            this.timerValue.className = 'timer-value urgent';
            this.log('💀 Fighting Phase — players battle to the last!', 'death');
            this.monsters = [];
            this.airdrops = [];
            this.players.forEach(p => p.target = null);
        }
    }

    switchPhase() {
        this.setPhase(this.phase === 'FARMING' ? 'FIGHTING' : 'FARMING');
    }

    // ── tick (1Hz logic) ─────────────────────

    tick() {
        this.timeRemaining--;
        this.timerValue.innerText = `${this.timeRemaining}s`;

        if (this.timeRemaining <= 10) {
            this.timerValue.classList.add('urgent');
        } else if (this.phase === 'FARMING') {
            this.timerValue.classList.remove('urgent');
        }

        // Airdrop timer
        this.airdropTimer--;
        if (this.airdropTimer <= 0) {
            this.airdropTimer = 15;
            this.spawnAirdrop();
            this.airdropText.innerText = `🛬 Airdrop: 15s`;
        } else {
            this.airdropText.innerText = `🛬 Airdrop: ${this.airdropTimer}s`;
        }

        // Boss timer
        this.bossTimer--;
        if (this.bossTimer <= 0) {
            this.bossTimer = 30;
            this.spawnBoss();
            this.phaseBadge.className = 'phase-badge boss-active';
            this.bossText.innerText = `👹 Boss: 30s`;
        } else {
            this.bossText.innerText = `👹 Boss: ${this.bossTimer}s`;
        }

        // Tick buffs (per second — buffs are in frames, reduced here)
        // Note: buff timers are in frames (~60fps), decremented in renderLoop
        // Here we tick the second-based ones
        this.players.forEach(p => p.tickBuffs());

        // Check win condition
        const alive = this.getAlivePlayers();
        if (this.gameMode === 'TEAM') {
            const teamIds = new Set(alive.map(p => p.teamId));
            if (teamIds.size <= 1) {
                this.endGame(alive);
                return;
            }
        } else {
            if (alive.length <= 1) {
                this.endGame(alive);
                return;
            }
        }

        // Phase switch
        if (this.timeRemaining <= 0) {
            this.switchPhase();
            return;
        }

        // During farming: replenish monsters
        if (this.phase === 'FARMING') {
            const aliveMonsters = this.getAliveMonsters();
            if (aliveMonsters.length < alive.length * 1.5 && Math.random() < 0.7) {
                this.spawnMonsters(Math.floor(Math.random() * 3) + 1);
            }
        }

        this.updateAliveCount();
    }

    // ── render loop (~60fps) ─────────────────

    renderLoop() {
        if (!this.ctx) return;

        const now = performance.now();
        const deltaTime = Math.min(100, now - this.lastTime) / 1000;
        this.lastTime = now;
        const dt = deltaTime;

        // Screen shake
        this.ctx.save();
        if (this.shake > 0) {
            const sx = (Math.random() - 0.5) * this.shake;
            const sy = (Math.random() - 0.5) * this.shake;
            this.ctx.translate(sx, sy);
            this.shake *= Math.pow(0.9, dt * 60);
            if (this.shake < 0.1) this.shake = 0;
        }

        // We still clear just in case, but map draw will overwrite
        this.ctx.clearRect(-100, -100, this.canvas.width + 200, this.canvas.height + 200);

        // Draw cached terrain
        if (this.mapCanvas.width > 0) {
            this.ctx.drawImage(this.mapCanvas, 0, 0);
        }

        const alivePlayers = this.getAlivePlayers();
        const aliveMonsters = this.getAliveMonsters();

        // Clean collected airdrops
        this.airdrops = this.airdrops.filter(a => !a.isDead);

        // ── Player logic ──
        alivePlayers.forEach(player => {
            if (player.attackCooldown > 0) player.attackCooldown -= dt * 60;

            // ── Flee logic: only during FIGHTING phase, only from other players ──
            const playerHpPct = player.hp / player.maxHp;
            const playerInvincible = player.buffTimers && player.buffTimers.invincible > 0;
            const playerShouldFlee = this.phase === 'FIGHTING' && playerHpPct < 0.25 && !playerInvincible;

            if (playerShouldFlee) {
                // Find nearest enemy player to flee from
                let nearestThreat = null, minThreatDist = Infinity;
                alivePlayers.filter(p => p !== player && p.teamId !== player.teamId).forEach(t => {
                    const d = Math.hypot(t.x - player.x, t.y - player.y);
                    if (d < minThreatDist) { minThreatDist = d; nearestThreat = t; }
                });

                if (nearestThreat) {
                    if (!player.isFleeing) {
                        player.isFleeing = true;
                        player.showFloatingText('💨 FLEE!', 'float-damage');
                    }
                    player.fleeTarget = nearestThreat;
                    player.target = null;
                    player.fleeFrom(nearestThreat, this.canvas.width, this.canvas.height, dt);
                } else {
                    player.isFleeing = false;
                }
            } else {
                player.isFleeing = false;
                player.fleeTarget = null;

                if (!player.target || player.target.isDead) {
                    let candidates = [];
                    if (this.phase === 'FARMING') {
                        candidates = [...aliveMonsters, ...this.airdrops];
                    } else {
                        // In FIGHTING phase, target anyone NOT on the same team
                        candidates = [...alivePlayers.filter(p => p !== player && p.teamId !== player.teamId), ...this.airdrops];
                    }

                    // Filter out recently ignored targets
                    candidates = candidates.filter(c => !player.ignoredTargets.has(c));
                    if (candidates.length === 0) {
                        player.ignoredTargets.clear(); // Reset if everyone is ignored
                        if (this.phase === 'FARMING') candidates = [...aliveMonsters, ...this.airdrops];
                        else candidates = [...alivePlayers.filter(p => p !== player && p.teamId !== player.teamId), ...this.airdrops];
                    }

                    let nearest = null, minDist = Infinity;
                    candidates.forEach(t => {
                        const dist = Math.hypot(t.x - player.x, t.y - player.y);
                        const w = t instanceof Airdrop ? dist * 0.08 : dist;
                        if (w < minDist) { minDist = w; nearest = t; }
                    });
                    player.target = nearest;
                }

                player.moveTowardsTarget(dt);
            }

            const hitTree = player.pushAwayFromTrees(this.trees);
            if (hitTree && player.target) {
                // Ignore this target for a bit and find a new one
                player.ignoredTargets.add(player.target);
                player.target = null;
                player.stuckTimer = 60; // Wait ~1s before forgiving
            }
            player.x = Math.max(player.radius, Math.min(this.canvas.width - player.radius, player.x));
            player.y = Math.max(player.radius, Math.min(this.canvas.height - player.radius, player.y));

            // Only attack when NOT fleeing
            if (!player.isFleeing && player.target && !player.target.isDead) {
                const dist = Math.hypot(player.target.x - player.x, player.target.y - player.y);
                if (dist <= player.radius + player.target.radius + 5) {
                    player.attackTarget(player.target, (m, t) => this.log(m, t), this.phase, this);
                }
            }
        });

        // ── Monster logic ── (monsters never flee)
        aliveMonsters.forEach(monster => {
            if (monster.attackCooldown > 0) monster.attackCooldown -= dt * 60;

            if (!monster.target || monster.target.isDead) {
                let candidates = alivePlayers.filter(p => !monster.ignoredTargets.has(p));
                if (candidates.length === 0) {
                    monster.ignoredTargets.clear();
                    candidates = alivePlayers;
                }

                let nearest = null, minDist = Infinity;
                candidates.forEach(p => {
                    const dist = Math.hypot(p.x - monster.x, p.y - monster.y);
                    if (dist < minDist) { minDist = dist; nearest = p; }
                });
                monster.target = nearest;
            }

            monster.moveTowardsTarget(dt);
            const hitTree = monster.pushAwayFromTrees(this.trees);
            if (hitTree && monster.target) {
                monster.ignoredTargets.add(monster.target);
                monster.target = null;
                monster.stuckTimer = 60;
            }
            monster.x = Math.max(monster.radius, Math.min(this.canvas.width - monster.radius, monster.x));
            monster.y = Math.max(monster.radius, Math.min(this.canvas.height - monster.radius, monster.y));

            if (monster.target && !monster.target.isDead) {
                const dist = Math.hypot(monster.target.x - monster.x, monster.target.y - monster.y);
                if (dist <= monster.radius + monster.target.radius + 5) {
                    monster.attackTarget(monster.target, (m, t) => this.log(m, t), this.phase, this);
                }
            }
        });

        // ── Draw order: dead bodies first (ground), then Y-sorted entities ──
        this.players.filter(p => p.isDead).forEach(p => p.draw(this.ctx, dt));

        // ── Effects update ──
        this.effects = this.effects.filter(eff => eff.update(dt));

        const renderables = [
            ...this.trees,
            ...this.airdrops,
            ...aliveMonsters,
            ...alivePlayers,
            ...this.effects
        ];

        // Sort by Y-coordinate for proper depth perception
        renderables.sort((a, b) => a.y - b.y);

        renderables.forEach(item => {
            if (item.draw) item.draw(this.ctx, dt);
            if (item instanceof Player && item.isFleeing) {
                item.drawFleeIndicator(this.ctx);
            }
        });

        // Occasional dead-monster GC
        if (Math.random() < 0.008) {
            this.monsters = this.monsters.filter(m => !m.isDead);
        }

        // ── Boss HUD Update ──
        const boss = aliveMonsters.find(m => m.isBoss);
        if (boss && !boss.isDead) {
            if (this.bossHpbarWrap) {
                this.bossHpbarWrap.classList.remove('hidden');
                const pct = (boss.hp / boss.maxHp) * 100;
                if (this.bossHpbarFill) this.bossHpbarFill.style.width = `${pct}%`;
                if (this.bossHpbarName) this.bossHpbarName.innerText = boss.name;
                if (this.bossHpbarHpText) this.bossHpbarHpText.innerText = `${Math.floor(boss.hp)} / ${Math.floor(boss.maxHp)}`;
            }
        } else {
            if (this.bossHpbarWrap) this.bossHpbarWrap.classList.add('hidden');
        }

        this.ctx.restore();
        this.animationFrame = requestAnimationFrame(() => this.renderLoop());
    }

    cleanup() {
        if (this.logicInterval) clearInterval(this.logicInterval);
        if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
        this.logicInterval = null;
        this.animationFrame = null;
    }

    endGame(alive) {
        this.cleanup();

        // Final draw
        if (this.ctx) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.players.forEach(p => p.draw(this.ctx));
        }

        const gameOverScreen = document.getElementById('game-over-screen');
        const winnerNameEl = document.getElementById('winner-name');
        const winnerStatsEl = document.getElementById('winner-stats');

        if (alive.length > 0) {
            if (this.gameMode === 'TEAM') {
                const teamId = alive[0].teamId;
                winnerNameEl.innerText = `TEAM ${teamId} VICTORY!`;
                winnerNameEl.style.color = alive[0].teamColor;
                if (winnerStatsEl) {
                    const survivors = alive.length;
                    winnerStatsEl.innerHTML = `<p style="color:#e8f4ff">The battlefield belongs to Team ${teamId}!<br>${survivors} member(s) survived.</p>`;
                }
                this.log(`🏆 TEAM ${teamId} IS VICTORIOUS! 🏆`, 'levelup');
            } else {
                const w = alive[0];
                winnerNameEl.innerText = w.name;
                winnerNameEl.style.color = '';
                if (winnerStatsEl) {
                    winnerStatsEl.innerHTML = `
                        <div class="winner-stat-item"><strong>Lv ${w.level}</strong>Level</div>
                        <div class="winner-stat-item"><strong>${Math.floor(w.hp)} HP</strong>Remaining</div>
                        <div class="winner-stat-item"><strong>${w.baseAtk}</strong>Final ATK</div>
                        <div class="winner-stat-item"><strong>${w.baseDef}</strong>Final DEF</div>
                    `;
                }
                this.log(`🏆 CHAMPION: ${w.name} (Lv ${w.level}) 🏆`, 'levelup');
            }
        } else {
            winnerNameEl.innerText = 'NO SURVIVORS';
            winnerNameEl.style.color = '';
            if (winnerStatsEl) winnerStatsEl.innerHTML = '<p style="color:#6b8caa">Everyone perished...</p>';
            this.log('☠️ All contestants have been eliminated.', 'death');
        }

        gameOverScreen.classList.remove('hidden');
    }
}

// ─── Boot ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    const setupScreen = document.getElementById('setup-screen');
    const gameScreen = document.getElementById('game-screen');
    const gameOverScreen = document.getElementById('game-over-screen');
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');

    // Mode Toggles
    const modeFfaBtn = document.getElementById('mode-ffa');
    const modeTeamBtn = document.getElementById('mode-team');
    const ffaSettings = document.getElementById('ffa-settings');
    const teamSettings = document.getElementById('team-settings');
    let selectedMode = 'FFA';

    modeFfaBtn.addEventListener('click', () => {
        selectedMode = 'FFA';
        modeFfaBtn.classList.add('active');
        modeTeamBtn.classList.remove('active');
        ffaSettings.classList.remove('hidden');
        teamSettings.classList.add('hidden');
    });

    modeTeamBtn.addEventListener('click', () => {
        selectedMode = 'TEAM';
        modeTeamBtn.classList.add('active');
        modeFfaBtn.classList.remove('active');
        teamSettings.classList.remove('hidden');
        ffaSettings.classList.add('hidden');
    });

    // Handle all number inputs with +/- buttons
    document.querySelectorAll('.input-group').forEach(group => {
        const input = group.querySelector('input[type="number"]');
        const decBtn = group.querySelector('.dec-btn');
        const incBtn = group.querySelector('.inc-btn');
        if (!input || !decBtn || !incBtn) return;

        decBtn.addEventListener('click', () => {
            const v = parseInt(input.value);
            const min = parseInt(input.min);
            if (v > min) input.value = v - 1;
        });
        incBtn.addEventListener('click', () => {
            const v = parseInt(input.value);
            const max = parseInt(input.max);
            if (v < max) input.value = v + 1;
        });
    });

    let currentGame = null;

    startBtn.addEventListener('click', () => {
        if (currentGame) currentGame.cleanup();
        setupScreen.classList.add('hidden');
        gameScreen.classList.remove('hidden');

        const playerCount = parseInt(document.getElementById('player-count').value);
        const teamCount = parseInt(document.getElementById('team-count').value);
        const playersPerTeam = parseInt(document.getElementById('players-per-team').value);

        setTimeout(() => {
            currentGame = new Game(playerCount, selectedMode === 'TEAM', teamCount, playersPerTeam);
            currentGame.init(playerCount);
        }, 100);
    });

    restartBtn.addEventListener('click', () => {
        if (currentGame) currentGame.cleanup();
        gameOverScreen.classList.add('hidden');
        gameScreen.classList.add('hidden');
        setupScreen.classList.remove('hidden');
        currentGame = null;
    });
});
