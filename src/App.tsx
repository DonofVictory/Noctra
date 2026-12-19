import { BrowserRouter, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import Home from './pages/Home'
import About from './pages/About'
import CarDetails from './pages/CarDetails'
import Cars from './pages/Cars'
import Contact from './pages/Contact'
import Credits from './pages/Credits'
import NotFound from './pages/NotFound'
import Saved from './pages/Saved'
import Sell from './pages/Sell'
import './styles/pages.css'

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="cars" element={<Cars />} />
          <Route path="cars/:slug" element={<CarDetails />} />
          <Route path="saved" element={<Saved />} />
          <Route path="sell" element={<Sell />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="credits" element={<Credits />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
