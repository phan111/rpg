const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const GAME_WIDTH = 800;
const GAME_HEIGHT = 600;

let lastTime = 0;
const input = new InputManager();

// Create instances
const gameMap = new GameMap();
gameMap.loadZone(ZONES.PRIVATE);

// Place player at private zone spawn
const startSpawn = gameMap.currentZoneData.spawn;
const player = new Player(startSpawn.x * gameMap.tileSize, startSpawn.y * gameMap.tileSize);

const camera = {
    x: 0, y: 0, width: GAME_WIDTH, height: GAME_HEIGHT
};

// Map Fade Transition state
let isTransitioning = false;
let transitionAlpha = 0;

function handleZoneTransition(portal) {
    if (isTransitioning) return;
    isTransitioning = true;
    
    // Quick fade implementation inside loop via state
    // For simplicity, we directly switch now but animate the fade 
    setTimeout(() => {
        gameMap.loadZone(portal.targetZone);
        player.x = portal.targetX * gameMap.tileSize + (gameMap.tileSize/2 - player.width/2);
        player.y = portal.targetY * gameMap.tileSize + (gameMap.tileSize/2 - player.height/2);
        setTimeout(() => {
            isTransitioning = false;
        }, 100);
    }, 100);
}

function resize() {
    const windowRatio = window.innerWidth / window.innerHeight;
    const gameRatio = GAME_WIDTH / GAME_HEIGHT;
    let newWidth, newHeight;
    if (windowRatio < gameRatio) {
        newWidth = window.innerWidth;
        newHeight = window.innerWidth / gameRatio;
    } else {
        newWidth = window.innerHeight * gameRatio;
        newHeight = window.innerHeight;
    }
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;
    canvas.style.width = `${newWidth}px`;
    canvas.style.height = `${newHeight}px`;
}
window.addEventListener('resize', resize);
resize();

function update(dt) {
    if (isTransitioning) return; // Freeze simulation during transition

    player.update(dt, input, gameMap);

    // Hard bounds just in case
    player.x = Math.max(0, Math.min(player.x, gameMap.width - player.width));
    player.y = Math.max(0, Math.min(player.y, gameMap.height - player.height));

    // Check Portals
    const portal = gameMap.getPortalAt(player.x, player.y, player.width, player.height);
    if (portal) {
        handleZoneTransition(portal);
    }

    // Camera follow
    camera.x = player.x + player.width / 2 - camera.width / 2;
    camera.y = player.y + player.height / 2 - camera.height / 2;
    camera.x = Math.max(0, Math.min(camera.x, gameMap.width - camera.width));
    camera.y = Math.max(0, Math.min(camera.y, gameMap.height - camera.height));
}

function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.save();
    ctx.translate(-Math.floor(camera.x), -Math.floor(camera.y));

    gameMap.draw(ctx, camera);
    player.draw(ctx);

    ctx.restore();

    // Fade effect logic
    if (isTransitioning) {
        transitionAlpha = Math.min(1, transitionAlpha + 0.1);
    } else {
        transitionAlpha = Math.max(0, transitionAlpha - 0.1);
    }

    if (transitionAlpha > 0) {
        ctx.fillStyle = `rgba(0, 0, 0, ${transitionAlpha})`;
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        // Show loading text
        if (transitionAlpha > 0.8) {
            ctx.fillStyle = 'white';
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Moving...', GAME_WIDTH/2, GAME_HEIGHT/2);
        }
    }
}

function gameLoop(timestamp) {
    const dt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    if (dt < 0.1) {
        update(dt);
        draw();
    }

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame((timestamp) => {
    lastTime = timestamp;
    gameLoop(timestamp);
});
