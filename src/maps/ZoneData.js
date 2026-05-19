const TILE = {
    GRASS: 0,
    WATER_RIVER: 1,
    WATER_SEA: 2,
    DIRT: 3,
    STONE: 4,
    WOOD: 5,
    WALL: 6,
    TREE: 7,
    ROCK: 8,
    SAND: 9,
    PORTAL: 99
};

const TILE_COLORS = {
    [TILE.GRASS]: '#7bc150', // light green
    [TILE.WATER_RIVER]: '#4fa4f7', // light blue
    [TILE.WATER_SEA]: '#1a6bd9', // dark blue
    [TILE.DIRT]: '#8b5a2b', // brown
    [TILE.STONE]: '#808080', // gray
    [TILE.WOOD]: '#a0522d', // wood color
    [TILE.WALL]: '#404040', // dark gray
    [TILE.TREE]: '#2d5a27', // dark green tree
    [TILE.ROCK]: '#595959', // grey rock
    [TILE.SAND]: '#e0cd98', // beige sand
    [TILE.PORTAL]: '#ffff00' // yellow transition point
};

const TILE_MAP_COORDS = {
    [TILE.GRASS]: { x: 0, y: 0 },
    [TILE.WATER_RIVER]: { x: 1, y: 4 }, // Approximate water tile
    [TILE.WATER_SEA]: { x: 1, y: 4 },
    [TILE.DIRT]: { x: 2, y: 0 }, // Approximate dirt tile
    [TILE.STONE]: { x: 4, y: 0 }, // Approximate stone floor
    [TILE.WOOD]: { x: 3, y: 2 }, // Approximate wood floor
    [TILE.WALL]: { x: 1, y: 7 }, // Approximate wall
    [TILE.TREE]: { x: 0, y: 5 }, // Approximate tree top/bottom
    [TILE.ROCK]: { x: 6, y: 3 }, // Approximate rock
    [TILE.SAND]: { x: 2, y: 1 }, // Approximate sand
    [TILE.PORTAL]: { x: 0, y: 0 } // Uses grass base, portal shape drawn on top
};


const TILE_SOLID = {
    [TILE.GRASS]: false,
    [TILE.WATER_RIVER]: true,
    [TILE.WATER_SEA]: true,
    [TILE.DIRT]: false,
    [TILE.STONE]: false,
    [TILE.WOOD]: false,
    [TILE.WALL]: true,
    [TILE.TREE]: true,
    [TILE.ROCK]: true,
    [TILE.SAND]: false,
    [TILE.PORTAL]: false
};

const ZONES = {
    PRIVATE: 'PRIVATE',
    TOWN: 'TOWN',
    FOREST: 'FOREST',
    MINE: 'MINE',
    DUNGEON: 'DUNGEON',
    SEA: 'SEA'
};

function createZoneData() {
    // Generate basic maps 30x20
    const w = 30;
    const h = 20;
    const maps = {};

    function makeEmpty(baseTile, borderTile) {
        const arr = [];
        for (let y = 0; y < h; y++) {
            const row = [];
            for (let x = 0; x < w; x++) {
                if (x === 0 || x === w - 1 || y === 0 || y === h - 1) {
                    row.push(borderTile); // default border
                } else {
                    row.push(baseTile);
                }
            }
            arr.push(row);
        }
        return arr;
    }

    // --- Private Zone ---
    maps[ZONES.PRIVATE] = {
        id: ZONES.PRIVATE,
        grid: makeEmpty(TILE.GRASS, TILE.TREE),
        portals: [{ x: 29, y: 10, targetZone: ZONES.TOWN, targetX: 1, targetY: 10 }],
        spawn: { x: 5, y: 5 }
    };
    for(let y=5; y<15; y++) for(let x=5; x<15; x++) maps[ZONES.PRIVATE].grid[y][x] = TILE.DIRT;
    for(let y=15; y<19; y++) for(let x=1; x<15; x++) maps[ZONES.PRIVATE].grid[y][x] = TILE.WATER_RIVER;
    maps[ZONES.PRIVATE].grid[10][29] = TILE.PORTAL; // Town portal
    maps[ZONES.PRIVATE].grid[10][28] = TILE.GRASS; // Ensure walkable space

    // --- Town Zone ---
    maps[ZONES.TOWN] = {
        id: ZONES.TOWN,
        grid: makeEmpty(TILE.STONE, TILE.WALL),
        portals: [
            { x: 0, y: 10, targetZone: ZONES.PRIVATE, targetX: 28, targetY: 10 },
            { x: 29, y: 10, targetZone: ZONES.FOREST, targetX: 1, targetY: 10 }
        ],
        spawn: { x: 15, y: 10 }
    };
    for(let y=1; y<19; y++) maps[ZONES.TOWN].grid[y][15] = TILE.WATER_RIVER;
    maps[ZONES.TOWN].grid[10][15] = TILE.WOOD; // Bridge
    maps[ZONES.TOWN].grid[11][15] = TILE.WOOD;
    for(let y=3; y<8; y++) for(let x=5; x<10; x++) maps[ZONES.TOWN].grid[y][x] = TILE.WALL; // House
    for(let y=3; y<8; y++) for(let x=20; x<25; x++) maps[ZONES.TOWN].grid[y][x] = TILE.WALL; // House
    maps[ZONES.TOWN].grid[10][0] = TILE.PORTAL; // Private portal
    maps[ZONES.TOWN].grid[10][1] = TILE.STONE;
    maps[ZONES.TOWN].grid[10][29] = TILE.PORTAL; // Forest portal
    maps[ZONES.TOWN].grid[10][28] = TILE.STONE;

    // --- Forest Zone ---
    maps[ZONES.FOREST] = {
        id: ZONES.FOREST,
        grid: makeEmpty(TILE.GRASS, TILE.TREE),
        portals: [
            { x: 0, y: 10, targetZone: ZONES.TOWN, targetX: 28, targetY: 10 },
            { x: 15, y: 0, targetZone: ZONES.MINE, targetX: 15, targetY: 18 },
            { x: 29, y: 18, targetZone: ZONES.SEA, targetX: 1, targetY: 1 },
            { x: 29, y: 5, targetZone: ZONES.DUNGEON, targetX: 1, targetY: 5 }
        ],
        spawn: { x: 5, y: 10 }
    };
    for(let i=0; i<40; i++) {
        const tx = Math.floor(Math.random()*(w-2))+1;
        const ty = Math.floor(Math.random()*(h-2))+1;
        // Don't overwrite portals or paths to portals
        if ((tx>20 && ty>15) || (tx>20 && ty<8) || (tx<5 && Math.abs(ty-10)<3) || (ty<5 && Math.abs(tx-15)<3)) continue;
        maps[ZONES.FOREST].grid[ty][tx] = Math.random() > 0.3 ? TILE.TREE : TILE.ROCK;
    }
    for(let x=1; x<20; x++) maps[ZONES.FOREST].grid[15][x] = TILE.WATER_RIVER;
    
    // Set Portals
    maps[ZONES.FOREST].grid[10][0] = TILE.PORTAL; maps[ZONES.FOREST].grid[10][1] = TILE.GRASS;
    maps[ZONES.FOREST].grid[0][15] = TILE.PORTAL; maps[ZONES.FOREST].grid[1][15] = TILE.GRASS;
    maps[ZONES.FOREST].grid[18][29] = TILE.PORTAL; maps[ZONES.FOREST].grid[18][28] = TILE.GRASS;
    maps[ZONES.FOREST].grid[5][29] = TILE.PORTAL; maps[ZONES.FOREST].grid[5][28] = TILE.GRASS;

    // --- Mine Zone ---
    maps[ZONES.MINE] = {
        id: ZONES.MINE,
        grid: makeEmpty(TILE.ROCK, TILE.WALL),
        portals: [{ x: 15, y: 19, targetZone: ZONES.FOREST, targetX: 15, targetY: 1 }],
        spawn: { x: 15, y: 15 }
    };
    for(let y=5; y<19; y++) for(let x=5; x<25; x++) maps[ZONES.MINE].grid[y][x] = TILE.DIRT;
    maps[ZONES.MINE].grid[19][15] = TILE.PORTAL; maps[ZONES.MINE].grid[18][15] = TILE.DIRT;

    // --- Dungeon Zone ---
    maps[ZONES.DUNGEON] = {
        id: ZONES.DUNGEON,
        grid: makeEmpty(TILE.WALL, TILE.WALL),
        portals: [{ x: 0, y: 5, targetZone: ZONES.FOREST, targetX: 28, targetY: 5 }],
        spawn: { x: 5, y: 5 }
    };
    for(let y=3; y<17; y++) for(let x=1; x<28; x++) maps[ZONES.DUNGEON].grid[y][x] = TILE.STONE;
    maps[ZONES.DUNGEON].grid[5][0] = TILE.PORTAL; maps[ZONES.DUNGEON].grid[5][1] = TILE.STONE;

    // --- Sea Zone ---
    maps[ZONES.SEA] = {
        id: ZONES.SEA,
        grid: makeEmpty(TILE.WATER_SEA, TILE.WATER_SEA),
        portals: [{ x: 0, y: 1, targetZone: ZONES.FOREST, targetX: 28, targetY: 18 }],
        spawn: { x: 2, y: 2 }
    };
    for(let y=1; y<8; y++) for(let x=1; x<5; x++) maps[ZONES.SEA].grid[y][x] = TILE.SAND;
    maps[ZONES.SEA].grid[1][0] = TILE.PORTAL;

    return maps;
}

const ZONE_MAPS = createZoneData();
