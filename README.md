# 🎆 Favro Fireworks

A celebratory browser extension that adds fireworks animations when you move cards to the "Done" column in Favro!

## Features

- 🎉 Automatic fireworks animation when cards are moved to completion columns
- 🎨 Colorful particle effects with gravity simulation
- 🔍 Smart detection of "Done" columns (looks for "Klart" in Swedish boards)
- ⚡ Lightweight and non-intrusive - works seamlessly with Favro's interface

## Installation

### Chrome/Edge

1. Clone or download this repository
2. Open Chrome/Edge and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked"
5. Select the `favro-fireworks` folder
6. The extension is now active!

### Firefox

1. Clone or download this repository
2. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`
3. Click "Load Temporary Add-on"
4. Select the `manifest.json` file from the `favro-fireworks` folder
5. The extension is now active!

## How It Works

1. Open any Favro board
2. Drag a card to a column containing "Klart" in its name
3. Release the card
4. Enjoy the fireworks celebration! 🎆

## Technical Details

The extension uses:

- **Content Script**: Monitors card drag-and-drop events in Favro
- **CSS Animations**: Pure CSS fireworks with particle effects and gravity simulation
- **Smart Detection**: Identifies completion columns by looking for specific keywords

### Files

- `manifest.json` - Extension configuration
- `content.js` - Main logic for detecting card movements
- `fireworks.css` - Fireworks animation styles
- `hello.html` - Extension popup information

## Customization

### Change Target Column Name

Edit `content.js` and modify the `isDoneColumn` method to detect different column names:

```javascript
isDoneColumn(element) {
  if (element.classList && element.classList.contains("boardcolumn")) {
    const captionElement = element.querySelector(".caption");
    if (captionElement) {
      const text = captionElement.textContent.toLowerCase();
      // Add your column names here
      if (text.includes("klart") || text.includes("done") || text.includes("completed")) {
        return true;
      }
    }
  }
  return false;
}
```

### Adjust Fireworks Size

Modify the particle size in `fireworks.css`:

```css
.pyro > .before,
.pyro > .after {
  width: 10px; /* Change this value */
  height: 10px; /* Change this value */
}
```

And container size in `content.js`:

```javascript
width: 800px;  /* Change this value */
height: 800px; /* Change this value */
```

## Development

To modify the extension:

1. Make your changes to the source files
2. Reload the extension in your browser:
   - Chrome/Edge: Go to `chrome://extensions/` and click the reload icon
   - Firefox: Go to `about:debugging` and click "Reload"
3. Refresh your Favro page to see the changes

## Browser Compatibility

- ✅ Chrome
- ✅ Edge
- ✅ Firefox
- ✅ Opera
- ✅ Brave

## License

Feel free to use and modify this extension for your own needs!

## Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest new features
- Submit pull requests

---

Made with ❤️ for productive Favro users who deserve a celebration when completing tasks!
