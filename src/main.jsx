import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router';
import { StudentProvider } from './context/StudentContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ExamProvider } from './context/ExamContext.jsx'
import App from './App.jsx'
import './App.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ExamProvider>
          <StudentProvider>
            <App />
          </StudentProvider>
        </ExamProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
console.log(
  '%c✨ 𝒜𝒷𝒹ℯ𝓁𝓇𝒽𝓂𝒶𝓃 - 𝒟ℯ𝓋 ✨',
  'color: #00ffff; font-size: 20px; font-weight: bold; background: #222; padding: 10px; border-radius: 8px; border: 1px solid #00ffff; text-shadow: 0 0 5px #00ffff, 0 0 10px #00ffff;'
);