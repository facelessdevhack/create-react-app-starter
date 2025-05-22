import './App.css'
import Layout from './Core/Layout'
import NotFound from './404'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

function App () {
  // For React Router, basename should be a path prefix, not a full URL
  // Empty string or '/' are correct for apps at the root level
  const basename = ''

  return (
    <div className='App'>
      <BrowserRouter basename={basename}>
        <Routes>
          <Route path='/' element={<Layout />} />
          <Route path='*' element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
