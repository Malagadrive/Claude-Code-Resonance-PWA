import React, { useState, useEffect, useRef } from 'react';
import './App.css';

interface VoiceMemo {
  id: string;
  transcript: string;
  timestamp: Date;
  audioBlob?: Blob;
}

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recordTime, setRecordTime] = useState(0);
  const [memos, setMemos] = useState<VoiceMemo[]>([]);
  const [showMemos, setShowMemos] = useState(false);
  const [browserSupported, setBrowserSupported] = useState(true);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const finalTranscriptRef = useRef<string>('');

  useEffect(() => {
    // Check browser support
    const hasMediaRecorder = 'MediaRecorder' in window;
    const hasSpeechRecognition = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
    
    if (!hasMediaRecorder || !hasSpeechRecognition) {
      setBrowserSupported(false);
      return;
    }

    // Initialize speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        console.log('Speech recognition started');
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        console.log('Speech recognition got results!', event.results.length);
        let interimTranscript = '';
        let newFinalTranscript = '';

        // Only process NEW results from the current event, not all results
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPart = event.results[i][0].transcript;
          console.log(`Result ${i}: "${transcriptPart}", isFinal: ${event.results[i].isFinal}`);
          
          if (event.results[i].isFinal) {
            newFinalTranscript += transcriptPart;
          } else {
            interimTranscript += transcriptPart;
          }
        }

        // Add new final transcript to accumulated final transcript
        if (newFinalTranscript) {
          finalTranscriptRef.current += newFinalTranscript + ' ';
          console.log('Updated final transcript:', finalTranscriptRef.current);
        }

        // Display accumulated final transcript + interim transcript
        const displayText = finalTranscriptRef.current + interimTranscript;
        setTranscript(displayText);
        console.log('Displaying:', displayText);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error, event);
        if (event.error === 'not-allowed') {
          alert('Microphone permission denied. Please enable microphone access in Safari settings.');
        } else if (event.error === 'no-speech') {
          console.log('No speech detected, but continuing...');
        } else {
          console.log('Speech recognition error, but continuing recording...');
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        console.log('Speech recognition ended');
        setIsListening(false);
        
        // Try to restart recognition if we're still recording
        if (isRecording && recognitionRef.current) {
          console.log('Restarting speech recognition...');
          try {
            recognitionRef.current.start();
          } catch (error) {
            console.log('Could not restart recognition:', error);
          }
        }
      };

      recognitionRef.current = recognition;
    }

    // Load saved memos from localStorage
    const savedMemos = localStorage.getItem('resonance-memos');
    if (savedMemos) {
      setMemos(JSON.parse(savedMemos));
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        }
      });

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        saveMemo(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setTranscript('');
      finalTranscriptRef.current = '';
      setRecordTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordTime(prev => prev + 1);
      }, 1000);

      // Start speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.start();
      }

    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Unable to access microphone. Please ensure you have granted permission.');
    }
  };

  const stopRecording = () => {
    console.log('Stopping recording. Final transcript before stop:', finalTranscriptRef.current);
    console.log('Current transcript state:', transcript);

    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // If we have transcript but nothing in finalTranscriptRef, use the current transcript
    if (!finalTranscriptRef.current.trim() && transcript.trim()) {
      finalTranscriptRef.current = transcript.trim();
      console.log('Using current transcript as final:', finalTranscriptRef.current);
    }

    setIsRecording(false);
    setIsListening(false);
  };

  const saveMemo = (audioBlob: Blob) => {
    const finalText = finalTranscriptRef.current.trim() || 'No speech detected';
    
    const newMemo: VoiceMemo = {
      id: Date.now().toString(),
      transcript: finalText,
      timestamp: new Date(),
      audioBlob
    };

    const updatedMemos = [newMemo, ...memos];
    setMemos(updatedMemos);

    // Save to localStorage (without audio blob for size reasons)
    const memosToSave = updatedMemos.map(memo => ({
      id: memo.id,
      transcript: memo.transcript,
      timestamp: memo.timestamp
    }));
    localStorage.setItem('resonance-memos', JSON.stringify(memosToSave));

    setRecordTime(0);
    setTranscript('');
    finalTranscriptRef.current = '';
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleRecordPress = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  if (!browserSupported) {
    return (
      <div className="app">
        <div className="unsupported">
          <h1>Browser Not Supported</h1>
          <p>Resonance requires a modern browser with microphone and speech recognition support.</p>
          <p>Please try Chrome, Safari, or Edge on mobile or desktop.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {!showMemos ? (
        <div className="recording-screen">
          <header className="header">
            <h1>Resonance</h1>
            <p>Capture your creative thoughts</p>
          </header>

          <div className="recording-area">
            <div className="visualizer">
              {isListening && (
                <div className="listening-indicator">
                  <span className="mic-icon">🎤</span>
                  <span>Listening...</span>
                </div>
              )}
              
              <div className="timer">{formatTime(recordTime)}</div>
            </div>

            <button
              className={`record-button ${isRecording ? 'recording' : ''}`}
              onClick={handleRecordPress}
              type="button"
            >
              <div className="record-button-inner">
                {isRecording ? 'Stop' : 'Record'}
              </div>
            </button>
          </div>

          <div className="transcription-area">
            <h3>Live Transcription:</h3>
            <div className="transcription-box">
              <p>{transcript || 'Start speaking to see your words appear here...'}</p>
            </div>
          </div>

          <div className="bottom-nav">
            <button 
              className="nav-button"
              onClick={() => setShowMemos(true)}
              type="button"
            >
              📝 View Memos ({memos.length})
            </button>
          </div>
        </div>
      ) : (
        <div className="memos-screen">
          <header className="header">
            <button 
              className="back-button"
              onClick={() => setShowMemos(false)}
              type="button"
            >
              ← Back
            </button>
            <h1>Your Memos</h1>
          </header>

          <div className="memos-list">
            {memos.length === 0 ? (
              <div className="empty-state">
                <p>No memos yet. Start recording to capture your thoughts!</p>
              </div>
            ) : (
              memos.map((memo) => (
                <div key={memo.id} className="memo-card">
                  <div className="memo-header">
                    <span className="memo-date">
                      {new Date(memo.timestamp).toLocaleDateString()} at{' '}
                      {new Date(memo.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="memo-content">
                    <p>{memo.transcript}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
