import './App.css'
import LandingPage from './pages/LandingPage'
import Authentication from './pages/Authentication'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext';
import VideoMeetComponent from './pages/VideoMeet';
import HomeComponent from './pages/home';
import History from './pages/history';
import withAuth from './utils/withAuth';

const ProtectedHome = withAuth(HomeComponent);
const ProtectedHistory = withAuth(History);

function App() {
  return (
    <div className='App'>
      <AuthProvider>


      <Routes>
        <Route path='/' element={<LandingPage />} />
        <Route path='/auth' element={<Authentication />} />
         
         <Route path='/home' element={<ProtectedHome />} />
         <Route path='/history' element={<ProtectedHistory />} />
        <Route path ='/:url' element ={<VideoMeetComponent />}  />
      
      </Routes>


      </AuthProvider>
    </div>
  )
}

export default App
