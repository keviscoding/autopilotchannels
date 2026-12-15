import { HashRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import CourseApp from './course/CourseApp'
import Confirmed from './pages/Confirmed'
import Prep from './pages/Prep'
import WeeklyCall from './pages/WeeklyCall'
import Webinar from './pages/Webinar'
import WebinarConfirmed from './pages/WebinarConfirmed'
import Toolkit from './pages/Toolkit'
import GuideRoute from './pages/guides/GuideRoute'
import FreeTrainingRegistration from './pages/FreeTrainingRegistration'
import FreeTrainingWatch from './pages/FreeTrainingWatch'
import Privacy from './pages/Privacy'
import VideoLinkHelper from './pages/VideoLinkHelper'
import OpsTracking from './pages/OpsTracking'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/booked" element={<Confirmed />} />
        <Route path="/prep" element={<Prep />} />
        <Route path="/weekly-call" element={<WeeklyCall />} />
        <Route path="/webinar" element={<Webinar />} />
        <Route path="/webinar/confirmed" element={<WebinarConfirmed />} />
        <Route path="/toolkit" element={<Toolkit />} />
        <Route path="/guide/:slug" element={<GuideRoute />} />
        <Route path="/free-training" element={<FreeTrainingRegistration />} />
        <Route path="/free-training/watch" element={<FreeTrainingWatch />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/tools/video-link" element={<VideoLinkHelper />} />
        <Route path="/ops/tracking" element={<OpsTracking />} />
        <Route path="/course" element={<CourseApp />} />
        <Route path="/course/:lessonId" element={<CourseApp />} />
      </Routes>
    </HashRouter>
  )
}

export default App
