# PurposeMobile Field Tools v2.0

Professional field calculator for pipeline construction quality control.

## 🎯 Project Status

**Version:** v2.0-alpha.3  
**Status:** Foundation Complete - Ready for Tool Development

## 📦 Current Features

### Foundation (Sessions 1-3 ✅)
- ✅ Complete CSS foundation (variables, base, components)
- ✅ Centralized state management
- ✅ UI utilities (notifications, tabs, clipboard)
- ✅ Theme system (light/dark mode)
- ✅ Storage wrapper (localStorage)
- ✅ Message generator (format-compliant reports)
- ✅ Formatting utilities (precision-aware)
- ✅ Validation utilities

### Tools (In Development)
- ⏳ Pipe Level Check (Session 4)
- ⏳ Laser Converter (Session 6)
- ⏳ Regrade Tool (Session 7)
- ⏳ Grade Check (Session 8)
- ⏳ Chainage IL Calculator (Session 9)
- ⏳ General Notes (Session 10)

## 🚀 Quick Start

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Local web server (recommended)

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/yourusername/purposemobile-v2.0.git
cd purposemobile-v2.0
```

2. **Run a local server:**

Using Python:
```bash
python -m http.server 8000
```

Using Node.js:
```bash
npx serve
```

3. **Open in browser:**
```
http://localhost:8000
```

## 📂 Project Structure

```
purposemobile-v2.0/
├── index.html                    # Main application
│
├── css/
│   ├── variables.css            # Design tokens & themes
│   ├── base.css                 # Foundation styles
│   └── components.css           # UI component styles
│
└── js/
    ├── app.js                   # Application entry point
    ├── state.js                 # State management
    ├── ui.js                    # UI utilities
    ├── theme.js                 # Theme system
    ├── storage.js               # localStorage wrapper
    ├── message-generator.js     # Report generation
    │
    ├── tools/                   # Tool modules (to be added)
    │
    └── utils/
        ├── formatting.js        # Number formatting
        └── validation.js        # Input validation
```

## 🛠️ Technology Stack

- **HTML5** - Semantic markup
- **CSS3** - Custom properties, Grid, Flexbox
- **JavaScript ES6+** - Modules, modern syntax
- **No frameworks** - Vanilla JS for simplicity

## 🎨 Features

- **Mobile-first responsive design**
- **Dark mode support**
- **Offline capability** (after initial load)
- **Client-approved message formatting**
- **Surveying-grade calculation precision**

## 📱 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile Safari iOS 14+
- Chrome Mobile Android 10+

## 🔧 Development

### Current Version
v2.0-alpha.3 - Foundation Complete

### Next Steps
- Session 4: Build Pipe Level Check tool
- Session 5-10: Build remaining 5 tools
- Session 11: Integration testing
- Session 12+: Polish and deployment

## 📄 License

[Your License Here]

## 👤 Author

Josh - Field Engineer

## 🙏 Acknowledgments

Built for field engineers, by field engineers.

---

**Status:** Foundation Complete ✅  
**Next:** Tool Development (Sessions 4-10)
