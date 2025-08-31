# Resonance PWA

A Progressive Web App for capturing voice memos with real-time transcription. Built to validate the concept of "AI that understands creative brain dumps."

## Features

- 🎤 **Voice Recording**: High-quality audio capture using MediaRecorder API
- 📝 **Real-time Transcription**: Live speech-to-text using Web Speech API  
- 💾 **Local Storage**: Persistent memo storage in browser
- 📱 **Mobile-First**: Optimized for touch devices and mobile browsers
- 🌙 **Dark Theme**: Easy on the eyes with gradient backgrounds
- 📋 **Card-Based UI**: Simple interface for browsing saved memos

## Getting Started

### Prerequisites
- Node.js 18+ 
- Modern browser (Chrome, Safari, Edge)
- Microphone access permission

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd resonance-pwa
```

2. Install dependencies
```bash
npm install
```

3. Start development server
```bash
npm start
```

4. Open http://localhost:3000 in your browser

### Usage

1. **Grant Permissions**: Allow microphone and speech recognition access
2. **Record**: Tap the record button and start speaking
3. **Watch Transcription**: See your words appear in real-time
4. **Save**: Stop recording to automatically save your memo
5. **Browse**: View saved memos by tapping "View Memos"

## Browser Support

- ✅ **Chrome**: Full support
- ✅ **Safari**: Full support (iOS/macOS)
- ✅ **Edge**: Full support  
- ❓ **Firefox**: Limited speech recognition support

## Technical Stack

- **Frontend**: React 19.1.1 + TypeScript
- **Audio**: MediaRecorder API + Web Speech API
- **Storage**: localStorage
- **Build**: Create React App
- **Deployment**: Static hosting ready

## Known Limitations

- No punctuation in transcripts (raw speech-to-text)
- Requires internet connection for speech recognition
- Audio files not persisted (transcripts only)
- No export/sharing functionality yet

## Development

See [MILESTONE.md](./MILESTONE.md) for detailed development history and technical decisions.

### Key Files

- `src/App.tsx` - Main application component with voice recording logic
- `src/App.css` - Mobile-first responsive styling
- `src/speech-recognition.d.ts` - TypeScript definitions for Web Speech API
- `public/manifest.json` - PWA configuration

### Available Scripts

- `npm start` - Runs development server on http://localhost:3000
- `npm test` - Launches test runner
- `npm run build` - Builds optimized production bundle
- `npm run eject` - Ejects from Create React App (one-way operation)

## Roadmap

### Phase 1: Core Polish
- [ ] Add automatic punctuation
- [ ] Export/share memos
- [ ] Transcript editing
- [ ] Search functionality

### Phase 2: AI Integration  
- [ ] Sentiment analysis
- [ ] "Vibe state" detection
- [ ] Smart tagging
- [ ] Idea relationship mapping

### Phase 3: Advanced Features
- [ ] Cloud sync
- [ ] Audio playback
- [ ] Collaboration
- [ ] Advanced analytics

## Contributing

This is a personal learning project, but feedback and suggestions are welcome!

## License

MIT License - see LICENSE file for details

---

*Built with ❤️ as a first coding project to validate the concept of AI-powered creative voice capture.*