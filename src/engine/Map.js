class GameMap {
    constructor() {
        this.tileSize = 64;
        this.sourceTileSize = 16;
        this.currentZoneData = null;
        this.width = 0;
        this.height = 0;

        this.tileSheets = {}; // url -> Image
        this.sheetsLoaded = 0;
        this.totalSheets = 0;
    }

    getTileSheet(url) {
        if (this.tileSheets[url]) return this.tileSheets[url];

        this.totalSheets++;
        const img = new Image();
        img.src = url;
        img.onload = () => {
            this.sheetsLoaded++;
        };
        this.tileSheets[url] = img;
        return img;
    }

    loadZone(zoneId) {
        if (!ZONE_MAPS[zoneId]) {
            console.error(`Zone ${zoneId} not found!`);
            return;
        }
        this.currentZoneData = ZONE_MAPS[zoneId];

        if (this.currentZoneData.layers) {
            this.height = this.currentZoneData.layers[0].length * this.tileSize;
            this.width = this.currentZoneData.layers[0][0].length * this.tileSize;
        } else {
            this.height = this.currentZoneData.grid.length * this.tileSize;
            this.width = this.currentZoneData.grid[0].length * this.tileSize;
        }

        // Preload sheets if defined
        if (this.currentZoneData.tilemap) {
            this.getTileSheet(this.currentZoneData.tilemap);
        }
    }

    // Helper to get tile based on world coordinates
    getTileAt(worldX, worldY) {
        if (!this.currentZoneData) return null;

        const tx = Math.floor(worldX / this.tileSize);
        const ty = Math.floor(worldY / this.tileSize);

        if (this.currentZoneData.layers) {
            // Check top-most layer first for collision or properties
            for (let l = this.currentZoneData.layers.length - 1; l >= 0; l--) {
                const tile = this.currentZoneData.layers[l][ty]?.[tx];
                if (tile) return tile; // {x, y, url} or [x, y]
            }
            return null;
        } else {
            if (ty < 0 || ty >= this.currentZoneData.grid.length ||
                tx < 0 || tx >= this.currentZoneData.grid[0].length) {
                return TILE.VOID;
            }
            return (this.currentZoneData.grid[ty]?.[tx]) || TILE.VOID;
        }
    }

    isSolid(worldX, worldY, width, height) {
        const corners = [
            { x: worldX, y: worldY },
            { x: worldX + width, y: worldY },
            { x: worldX, y: worldY + height },
            { x: worldX + width, y: worldY + height }
        ];

        for (let corner of corners) {
            const tile = this.getTileAt(corner.x, corner.y);
            if (!tile) continue;

            if (this.currentZoneData.layers) {
                // Determine sx, sy based on format
                const sx = tile.url ? tile.x : tile[0];
                const sy = tile.url ? tile.y : tile[1];

                // Check if this [sx, sy] matches any solid TILE
                for (let tId in TILE_MAP_COORDS) {
                    const coords = TILE_MAP_COORDS[tId];
                    if (coords.x === sx && coords.y === sy) {
                        if (TILE_SOLID[tId]) return true;
                    }
                }
            } else {
                if (TILE_SOLID[tile]) return true;
            }
        }
        return false;
    }

    getPortalAt(worldX, worldY, width, height) {
        const cx = worldX + width / 2;
        const cy = worldY + height / 2;
        const tx = Math.floor(cx / this.tileSize);
        const ty = Math.floor(cy / this.tileSize);

        if (this.currentZoneData && this.currentZoneData.portals) {
            return this.currentZoneData.portals.find(p => p.x === tx && p.y === ty);
        }
        return null;
    }

    draw(ctx, camera) {
        if (!this.currentZoneData) return;

        const startCol = Math.floor(camera.x / this.tileSize);
        const endCol = startCol + (camera.width / this.tileSize) + 1;
        const startRow = Math.floor(camera.y / this.tileSize);
        const endRow = startRow + (camera.height / this.tileSize) + 1;

        if (this.currentZoneData.layers) {
            this.currentZoneData.layers.forEach(layer => {
                this.drawLayer(ctx, layer, startRow, endRow, startCol, endCol);
            });
        } else {
            const grid = this.currentZoneData.grid;
            for (let y = startRow; y <= endRow; y++) {
                for (let x = startCol; x <= endCol; x++) {
                    if (y >= 0 && y < grid.length && x >= 0 && x < grid[0].length) {
                        const tile = grid[y][x];
                        this.drawTile(ctx, tile, x, y);
                    }
                }
            }
        }
    }

    drawLayer(ctx, layer, startRow, endRow, startCol, endCol) {
        for (let y = startRow; y <= endRow; y++) {
            if (y < 0 || y >= layer.length) continue;
            for (let x = startCol; x <= endCol; x++) {
                if (x < 0 || x >= layer[y].length) continue;
                const tile = layer[y][x];
                if (tile) {
                    const url = tile.url || this.currentZoneData.tilemap || 'assets/Tiny Wonder Forest 1.0/tilemaps/spring tilemap.png';
                    const sheet = this.getTileSheet(url);
                    const sx = tile.url ? tile.x : tile[0];
                    const sy = tile.url ? tile.y : tile[1];

                    ctx.drawImage(
                        sheet,
                        sx * this.sourceTileSize, sy * this.sourceTileSize, this.sourceTileSize, this.sourceTileSize,
                        x * this.tileSize, y * this.tileSize, this.tileSize, this.tileSize
                    );
                }
            }
        }
    }

    drawTile(ctx, tile, x, y) {
        if (TILE_MAP_COORDS[tile]) {
            const sheet = this.getTileSheet(this.currentZoneData.tilemap || 'assets/Tiny Wonder Forest 1.0/tilemaps/spring tilemap.png');
            const sX = TILE_MAP_COORDS[tile].x * this.sourceTileSize;
            const sY = TILE_MAP_COORDS[tile].y * this.sourceTileSize;
            ctx.drawImage(
                sheet,
                sX, sY, this.sourceTileSize, this.sourceTileSize,
                x * this.tileSize, y * this.tileSize, this.tileSize, this.tileSize
            );
        } else {
            ctx.fillStyle = TILE_COLORS[tile] || '#000';
            ctx.fillRect(x * this.tileSize, y * this.tileSize, this.tileSize, this.tileSize);
        }

        if (tile === TILE.PORTAL) {
            ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
            ctx.beginPath();
            ctx.arc(x * this.tileSize + this.tileSize / 2, y * this.tileSize + this.tileSize / 2, 16, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
