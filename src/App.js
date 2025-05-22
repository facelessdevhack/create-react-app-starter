import './App.css'
import Layout from './Core/Layout'
import NotFound from './404'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

function App () {
  // Get the basename from PUBLIC_URL or use '/'
  const basename = process.env.PUBLIC_URL || '/'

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
