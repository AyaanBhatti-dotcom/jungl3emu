# 🎮 Jungl3Emu - Emulator Hub

A beautiful, unified application that brings all your emulators and games together in one place.

## Features

- 📁 **Folder Selection**: Easily select folders containing your emulators and games
- 🎯 **Visual Display**: Browse your emulators and games in a modern, card-based interface
- 🚀 **Quick Launch**: Launch games with their respective emulators with just a few clicks
- 🎨 **Modern UI**: Beautiful gradient design with smooth animations

## Prerequisites

- **Windows 10/11**
- Node.js (v14 or higher) - Download from [nodejs.org](https://nodejs.org/)
- npm (comes with Node.js)

## Installation

1. Open Command Prompt or PowerShell in the project directory

2. Install dependencies:
```bash
npm install
```

This will install Electron and all required dependencies.

## Usage

### Option 1: Using the batch file (Easiest for Windows)
Double-click `run.bat` - it will install dependencies (if needed) and start the application.

### Option 2: Using Command Prompt/PowerShell
1. Start the application:
```bash
npm start
```

2. **Select Folders**:
   - Click "Browse" next to "Emulators Folder" and select the folder containing your emulator executables
   - Click "Browse" next to "Games Folder" and select the folder containing your game ROMs/files

3. **Load Content**:
   - Click "Load Emulators & Games" to scan the selected folders

4. **Launch Games**:
   - Select an emulator from the list (either by clicking a card or using the dropdown)
   - Select a game from the list (either by clicking a card or using the dropdown)
   - Click "Launch Game" to start playing!

## Development

To run with developer tools enabled:
```bash
npm run dev
```

## Project Structure

```
jungl3emu/
├── main.js          # Electron main process
├── index.html       # Application UI
├── styles.css       # Styling
├── renderer.js      # Frontend logic
├── package.json     # Dependencies and scripts
└── README.md        # This file
```

## Windows-Specific Notes

- The application is optimized for Windows and will automatically detect `.exe` files in the emulators folder
- Supported emulator formats: `.exe`, `.bat`, `.cmd` (Windows executables are prioritized)
- Games can be in any format (ROM files, `.iso`, `.rom`, etc.)
- The emulator will be launched with the selected game as an argument
- Paths with spaces are properly handled on Windows

## Future Enhancements

- Game metadata and cover art
- Emulator-specific configuration
- Game library organization
- Favorites and recent games
- Search functionality

## License

MIT

