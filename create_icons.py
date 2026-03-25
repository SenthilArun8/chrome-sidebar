"""
Simple script to create placeholder PNG icons for the Chrome extension.
This creates basic colored squares with an emoji as a temporary solution.

For better icons, use a proper design tool or online converter.
"""

from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size, output_path):
    """Create a simple icon with given size."""
    # Create image with purple background
    img = Image.new('RGB', (size, size), color='#667eea')
    draw = ImageDraw.Draw(img)
    
    # Add a simple checklist emoji representation
    # Using a simple design since emoji rendering can be complex
    
    # Draw a rounded rectangle for the clipboard
    margin = size // 4
    rect_coords = [margin, margin, size - margin, size - margin]
    draw.rounded_rectangle(rect_coords, radius=size//10, fill='white')
    
    # Draw checkmarks (simple lines)
    line_width = max(2, size // 32)
    line_margin = size // 3
    line_spacing = size // 8
    
    for i in range(3):
        y = line_margin + (i * line_spacing)
        # Horizontal line for tasks
        draw.line([(line_margin, y), (size - line_margin, y)], 
                  fill='#667eea', width=line_width)
    
    # Save the image
    img.save(output_path)
    print(f"Created {output_path}")

def main():
    # Get the directory of this script
    script_dir = os.path.dirname(os.path.abspath(__file__))
    icons_dir = os.path.join(script_dir, 'icons')
    
    # Create icons directory if it doesn't exist
    os.makedirs(icons_dir, exist_ok=True)
    
    # Icon sizes required by Chrome
    sizes = [16, 32, 48, 128]
    
    for size in sizes:
        output_path = os.path.join(icons_dir, f'icon{size}.png')
        create_icon(size, output_path)
    
    print("\n✅ All icons created successfully!")
    print("📁 Icons saved in:", icons_dir)

if __name__ == "__main__":
    try:
        main()
    except ImportError:
        print("❌ PIL (Pillow) not found. Installing...")
        print("Run: pip install Pillow")
        print("\nOr create icons manually:")
        print("1. Visit https://favicon.io/ or similar service")
        print("2. Create 16x16, 32x32, 48x48, and 128x128 PNG icons")
        print("3. Save them as icon16.png, icon32.png, icon48.png, icon128.png")
        print("4. Place them in the 'icons' folder")
