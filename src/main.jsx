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
