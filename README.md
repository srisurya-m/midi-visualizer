# MIDI Studio

**Overview:**  
MIDI Studio is an advanced tool for MIDI file analysis and visualization. It allows users to upload MIDI files, explore the composition through interactive charts, and get AI-generated musical insights.

**Key Features:**

**1.  MIDI Parsing:**
    
    *   Extracts all tracks, notes, tempos, and instrument information from a MIDI file.
        
**2.  Piano Roll Visualization:**
    
    *   Displays the notes along a timeline for each track.
        
    *   Helps users see which notes are played, when, and by which instrument.
        
**3.  Track Analysis:**
    
    *   Calculates track density (number of notes per track).
        
    *   Shows instrument distribution and which tracks are most active.
        
**4.  Tempo Analysis:**
    
    *   Visualizes tempo stability across the song using line charts.
        
    *   Shows changes in BPM and highlights the main tempo.
        
**5.  Dynamic Analysis:**
    
    *   Displays velocity distribution (how hard or soft notes are played).
        
    *   Provides dynamic range, including minimum, maximum, and total range of velocities.
        
**6.  AI-Powered Musical Insights:**
    
    *   Detects the key and scale of the composition.
        
    *   Identifies chord progressions.
        
    *   Generates a natural language summary of the song’s arrangement and musical characteristics.
        
**7.  Raw Event Viewer:**
    
    *   Shows the first 20 MIDI events for debugging or educational purposes.
        
    *   Lets users inspect individual note events and MIDI structure.
        

**Technologies Used:**

*   Frontend: React, TypeScript, Recharts, Lucide Icons
    
*   Backend: Node.js, Express, Axios
    
*   Database: MongoDB
    
*   AI Integration: Google Gemini API
    
*   MIDI Processing: @tonejs/midi
    
*   Styling: SCSS / CSS
    



**Future Improvements:**
    
*   Support multiple AI models for richer musical analysis.
    
*   Implement audio playback synced with the piano roll.
    
*   Export analysis results as PDF or CSV.
    
*   Improve mobile responsiveness for charts and piano roll.
