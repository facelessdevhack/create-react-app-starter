import './App.css'
import Layout from './Core/Layout'
import NotFound from './404'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

function App () {
  return (
    <div className='App'>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Layout />} />
          <Route path='*' element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
