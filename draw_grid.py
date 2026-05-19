import sys
from PIL import Image, ImageDraw, ImageFont

img_path = r"c:\Users\508438\.gemini\antigravity\scratch\rpg-game\assets\Tiny Wonder Forest 1.0\tilemaps\spring tilemap.png"
out_path = r"c:\Users\508438\.gemini\antigravity\scratch\rpg-game\grid.png"

try:
    img = Image.open(img_path)
    draw = ImageDraw.Draw(img)
    
    width, height = img.size
    tile_size = 16
    
    for x in range(0, width, tile_size):
        draw.line([(x, 0), (x, height)], fill="red", width=1)
    for y in range(0, height, tile_size):
        draw.line([(0, y), (width, y)], fill="red", width=1)
        
    for y in range(0, height, tile_size):
        for x in range(0, width, tile_size):
            tx = x // tile_size
            ty = y // tile_size
            draw.text((x+2, y+2), f"{tx},{ty}", fill="black")

    img.save(out_path)
    print("Grid saved.")
except Exception as e:
    print("Error:", e)
