const canvas = document.getElementById('map-canvas');
const ctx = canvas.getContext('2d');
const paletteContainer = document.getElementById('tile-palette');
const tilemapSelect = document.getElementById('tilemap-select');
const gridWInput = document.getElementById('grid-w');
const gridHInput = document.getElementById('grid-h');
const tileSizeSelect = document.getElementById('tile-size');
const coordDisplay = document.getElementById('coord-display');
const selectedTileInfo = document.getElementById('selected-tile-info');
const activeLayerInfo = document.getElementById('active-layer-info');
const exportBtn = document.getElementById('export-btn');
const clearBtn = document.getElementById('clear-btn');
const layerRadios = document.getElementsByName('layer');
const tilemapUpload = document.getElementById('tilemap-upload');
const uploadBtn = document.getElementById('upload-btn');
const jsonImport = document.getElementById('json-import');
const importBtn = document.getElementById('import-btn');

// State
let config = {
    gridW: parseInt(gridWInput.value) || 30,
    gridH: parseInt(gridHInput.value) || 20,
    renderTileSize: parseInt(tileSizeSelect.value) || 32,
    sourceTileSize: 16,
    activeLayer: 0
};

function saveState() {
    const state = {
        config,
        mapData,
        currentTilemapUrl
    };
    if (window.RPG_STORAGE) {
        RPG_STORAGE.saveMapData(state);
    }
}

let tilemaps = {}; // url -> Image
let currentTilemapUrl = '';
let selectedTile = { x: 0, y: 0 };
let isMouseDown = false;
let mapData = []; // [layer][y][x] = { x, y, url }

// Initialize Map Data
function initMapData() {
    mapData = [];
    for (let l = 0; l < 2; l++) {
        mapData[l] = [];
        for (let y = 0; y < config.gridH; y++) {
            mapData[l][y] = [];
            for (let x = 0; x < config.gridW; x++) {
                mapData[l][y][x] = null;
            }
        }
    }
}

// Load Tilemap and Palette
function loadTilemap(url) {
    currentTilemapUrl = url;
    if (!tilemaps[url]) {
        const img = new Image();
        img.src = url;
        img.onload = () => {
            tilemaps[url] = img;
            renderPalette();
            renderMap();
        };
    } else {
        renderPalette();
        renderMap();
    }
}

function renderPalette() {
    paletteContainer.innerHTML = '';
    const img = tilemaps[currentTilemapUrl];
    if (!img) return;

    const cols = img.width / config.sourceTileSize;
    const rows = img.height / config.sourceTileSize;

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const tileCanvas = document.createElement('canvas');
            tileCanvas.width = 32; // Fixed preview size
            tileCanvas.height = 32;
            tileCanvas.dataset.sx = x;
            tileCanvas.dataset.sy = y;

            const tCtx = tileCanvas.getContext('2d');
            tCtx.imageSmoothingEnabled = false;
            tCtx.drawImage(
                img,
                x * config.sourceTileSize, y * config.sourceTileSize, config.sourceTileSize, config.sourceTileSize,
                0, 0, 32, 32
            );

            tileCanvas.addEventListener('click', () => {
                document.querySelectorAll('#tile-palette canvas').forEach(c => c.classList.remove('selected'));
                tileCanvas.classList.add('selected');
                selectedTile = { x, y };
                selectedTileInfo.innerText = `${x}, ${y}`;
            });

            if (x === selectedTile.x && y === selectedTile.y) {
                tileCanvas.classList.add('selected');
            }

            paletteContainer.appendChild(tileCanvas);
        }
    }
}

function renderMap() {
    canvas.width = config.gridW * config.renderTileSize;
    canvas.height = config.gridH * config.renderTileSize;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;

    // Background Layer
    drawLayer(0);
    // Grid Lines (optional overlay)
    drawGrid();
    // Decoration Layer
    drawLayer(1);
}

function drawLayer(layerIdx) {
    for (let y = 0; y < config.gridH; y++) {
        for (let x = 0; x < config.gridW; x++) {
            const tile = mapData[layerIdx][y][x];
            if (tile && tilemaps[tile.url]) {
                ctx.drawImage(
                    tilemaps[tile.url],
                    tile.x * config.sourceTileSize, tile.y * config.sourceTileSize, config.sourceTileSize, config.sourceTileSize,
                    x * config.renderTileSize, y * config.renderTileSize, config.renderTileSize, config.renderTileSize
                );
            }
        }
    }
}

function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= config.gridW; x++) {
        ctx.beginPath();
        ctx.moveTo(x * config.renderTileSize, 0);
        ctx.lineTo(x * config.renderTileSize, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= config.gridH; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * config.renderTileSize);
        ctx.lineTo(canvas.width, y * config.renderTileSize);
        ctx.stroke();
    }
}

// Interaction
function handleInteraction(e) {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / config.renderTileSize);
    const y = Math.floor((e.clientY - rect.top) / config.renderTileSize);

    if (x >= 0 && x < config.gridW && y >= 0 && y < config.gridH) {
        coordDisplay.innerText = `Pos: ${x}, ${y}`;

        if (isMouseDown) {
            if (e.shiftKey) {
                mapData[config.activeLayer][y][x] = null;
            } else {
                // Determine if this is a custom tilemap and get its name if available
                let tilemapName = null;
                const option = Array.from(tilemapSelect.options).find(opt => opt.value === currentTilemapUrl);
                if (option && option.innerText.startsWith('Custom: ')) {
                    tilemapName = option.innerText.replace('Custom: ', '');
                }

                mapData[config.activeLayer][y][x] = { 
                    x: selectedTile.x, 
                    y: selectedTile.y, 
                    url: currentTilemapUrl,
                    tilemapName: tilemapName
                };
            }
            renderMap();
            saveState();
        }
    }
}

canvas.addEventListener('mousedown', (e) => {
    isMouseDown = true;
    handleInteraction(e);
});

window.addEventListener('mouseup', () => {
    isMouseDown = false;
});

canvas.addEventListener('mousemove', handleInteraction);

canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / config.renderTileSize);
    const y = Math.floor((e.clientY - rect.top) / config.renderTileSize);

    // Check all layers from top to bottom
    let pickedTile = null;
    for (let l = mapData.length - 1; l >= 0; l--) {
        if (mapData[l][y][x]) {
            pickedTile = { ...mapData[l][y][x] };
            break;
        }
    }

    if (pickedTile) {
        // If the picked tile is from a different tilemap, switch to it
        if (pickedTile.url !== currentTilemapUrl) {
            tilemapSelect.value = pickedTile.url;
            loadTilemap(pickedTile.url);
        }

        selectedTile = { x: pickedTile.x, y: pickedTile.y };
        selectedTileInfo.innerText = `${selectedTile.x}, ${selectedTile.y}`;

        // Highlight in palette (will be handled by loadTilemap -> renderPalette)
    }
});

// Event Listeners
tilemapSelect.addEventListener('change', (e) => {
    loadTilemap(e.target.value);
    saveState();
});

gridWInput.addEventListener('change', () => {
    const oldW = config.gridW;
    config.gridW = parseInt(gridWInput.value);
    // Resize map data array
    for (let l = 0; l < 2; l++) {
        for (let y = 0; y < config.gridH; y++) {
            if (!mapData[l][y]) mapData[l][y] = [];
            while (mapData[l][y].length < config.gridW) mapData[l][y].push(null);
        }
    }
    renderMap();
});

gridHInput.addEventListener('change', () => {
    config.gridH = parseInt(gridHInput.value);
    for (let l = 0; l < 2; l++) {
        while (mapData[l].length < config.gridH) {
            mapData[l].push(new Array(config.gridW).fill(null));
        }
    }
    renderMap();
});

tileSizeSelect.addEventListener('change', (e) => {
    config.renderTileSize = parseInt(e.target.value);
    renderMap();
    saveState();
});

layerRadios.forEach(r => r.addEventListener('change', (e) => {
    config.activeLayer = parseInt(e.target.value);
    activeLayerInfo.innerText = config.activeLayer === 0 ? 'Background' : 'Decoration';
}));
// Upload Logic
uploadBtn.addEventListener('click', () => tilemapUpload.click());

tilemapUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const fileName = file.name;

    // Persist tilemap (Local Fallback)
    if (window.RPG_STORAGE) {
        RPG_STORAGE.saveTilemap(fileName, file);
    }

    // Upload to Server
    const formData = new FormData();
    formData.append('tilemap', file);

    fetch('/upload-tilemap', {
        method: 'POST',
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        console.log('Server upload successful:', data);
        // Use the server URL instead of blob URL for long-term persistence
        const existingOption = Array.from(tilemapSelect.options).find(opt => opt.innerText === `Custom: ${fileName}`);
        if (existingOption) {
            existingOption.value = data.url;
            if (tilemapSelect.value === url) {
                tilemapSelect.value = data.url;
                loadTilemap(data.url);
            }
        }
    })
    .catch(err => console.error('Server upload failed:', err));

    // Add to select
    const option = document.createElement('option');
    option.value = url;
    option.innerText = `Custom: ${fileName}`;
    tilemapSelect.appendChild(option);
    tilemapSelect.value = url;

    loadTilemap(url);
});

// Import Logic
importBtn.addEventListener('click', () => jsonImport.click());

jsonImport.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            if (!data.width || !data.height || !data.layers) {
                throw new Error('Invalid Map JSON format');
            }

            // Update config and inputs
            config.gridW = data.width;
            config.gridH = data.height;
            gridWInput.value = data.width;
            gridHInput.value = data.height;

            // Re-map data
            mapData = data.layers;

            // Attempt to load tilemaps if they are new
            const urls = new Set();
            data.layers.forEach(layer => {
                layer.forEach(row => {
                    row.forEach(tile => {
                        if (tile && tile.url) urls.add(tile.url);
                    });
                });
            });

            // Check for missing tilemaps in the select dropdown
            urls.forEach(url => {
                let exists = false;
                for (let i = 0; i < tilemapSelect.options.length; i++) {
                    if (tilemapSelect.options[i].value === url) {
                        exists = true;
                        break;
                    }
                }

                if (!exists) {
                    const option = document.createElement('option');
                    option.value = url;
                    option.innerText = `Imported: ${url.split('/').pop()}`;
                    tilemapSelect.appendChild(option);
                }
            });

            // Set current tilemap to the first one found or keep current
            if (urls.size > 0) {
                const firstUrl = Array.from(urls)[0];
                tilemapSelect.value = firstUrl;
                loadTilemap(firstUrl);
            } else {
                renderMap();
            }

            alert('Map imported successfully!');
        } catch (err) {
            console.error(err);
            alert('Failed to import map: ' + err.message);
        }
    };
    reader.readAsText(file);
});

clearBtn.addEventListener('click', () => {
    if (confirm('Clear the entire grid?')) {
        initMapData();
        renderMap();
    }
});

exportBtn.addEventListener('click', () => {
    const output = {
        id: 'CUSTOM_MAP',
        width: config.gridW,
        height: config.gridH,
        layers: mapData.map(layer =>
            layer.map(row =>
                row.map(tile => tile ? { x: tile.x, y: tile.y, url: tile.url } : null)
            )
        )
    };

    const blob = new Blob([JSON.stringify(output, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'map.json';
    a.click();
});

// Initial Load
initMapData();
loadTilemap(tilemapSelect.value);

// Auto-restore
async function restoreState() {
    try {
        if (!window.RPG_STORAGE) return;
        await RPG_STORAGE.init();

        // Restore Custom Tilemaps (Local)
        const customTilemaps = await RPG_STORAGE.getAllTilemaps();
    const nameToUrlMappping = {};

    customTilemaps.forEach(tm => {
        const url = URL.createObjectURL(tm.blob);
        nameToUrlMappping[tm.name] = url;

        const option = document.createElement('option');
        option.value = url;
        option.innerText = `Custom: ${tm.name}`;
        tilemapSelect.appendChild(option);
    });

    // Restore Custom Tilemaps (Server)
    try {
        const serverTilemaps = await fetch('/list-tilemaps').then(res => res.json());
        serverTilemaps.forEach(tm => {
            // Avoid duplicates if already in local
            let exists = Array.from(tilemapSelect.options).some(opt => opt.innerText === `Custom: ${tm.name}`);
            if (!exists) {
                const option = document.createElement('option');
                option.value = tm.url;
                option.innerText = `Custom: ${tm.name}`;
                tilemapSelect.appendChild(option);
            }
            // Prioritize server URLs in the mapping
            nameToUrlMappping[tm.name] = tm.url;
        });
    } catch (err) {
        console.warn('Failed to fetch server tilemaps:', err);
    }

    const savedState = RPG_STORAGE.getMapData();
    if (savedState) {
        config = { ...config, ...savedState.config };
        mapData = savedState.mapData;

        // Update URLs in mapData for custom tilemaps
        mapData.forEach(layer => {
            layer.forEach(row => {
                if (row) {
                    row.forEach(tile => {
                        if (tile && tile.tilemapName && nameToUrlMappping[tile.tilemapName]) {
                            tile.url = nameToUrlMappping[tile.tilemapName];
                        }
                    });
                }
            });
        });

        // Update inputs
        gridWInput.value = config.gridW;
        gridHInput.value = config.gridH;
        tileSizeSelect.value = config.renderTileSize;

        // Try to restore tilemap
        if (savedState.currentTilemapUrl) {
            // If it's a blob url from a previous session, it might be broken.
            // We should find the matching custom tilemap by some other means or just hope.
            // Better: find if any of our newly created blob URLs represent the same tilemap.
            // This is a limitation of blobs across sessions.
            tilemapSelect.value = savedState.currentTilemapUrl;
        }

        renderMap();
    }
} catch (err) {
    console.error('Failed to restore state:', err);
}
}

restoreState();
