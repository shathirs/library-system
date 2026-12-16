import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/books.css'
import './styles/book-details.css'
import './styles/cart.css'
import './styles/checkout.css'
import './styles/orders.css'
import './styles/auth.css'
import './styles/order-details.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
