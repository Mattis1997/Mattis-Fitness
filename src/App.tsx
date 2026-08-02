import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Nutrition from './pages/Nutrition'
import Workouts from './pages/Workouts'
import Metrics from './pages/Metrics'
import Planner from './pages/Planner'
import SettingsPage from './pages/Settings'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="ernaehrung" element={<Nutrition />} />
        <Route path="sport" element={<Workouts />} />
        <Route path="koerper" element={<Metrics />} />
        <Route path="tagesplan" element={<Planner />} />
        <Route path="einstellungen" element={<SettingsPage />} />
      </Route>
    </Routes>
  )
}

export default App
