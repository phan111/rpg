import sys
from PIL import Image

def remove_background(input_path, output_path, tolerance=80):
    try:
        img = Image.open(input_path).convert("RGBA")
    except Exception as e:
        print(f"Error opening image: {e}")
        return

    pixels = img.getdata()
    # Assuming top-left pixel is our green background
    bg_color = img.getpixel((0, 0))
    print(f"Background color: {bg_color}")

    new_pixels = []
    for p in pixels:
        # Calculate color distance
        dist = sum((a - b) ** 2 for a, b in zip(p[:3], bg_color[:3])) ** 0.5
        if dist < tolerance:
            new_pixels.append((p[0], p[1], p[2], 0))
        else:
            new_pixels.append(p)

    img.putdata(new_pixels)
    img.save(output_path, "PNG")
    print("Background removed and saved to:", output_path)

if __name__ == "__main__":
    remove_background(sys.argv[1], sys.argv[2])
