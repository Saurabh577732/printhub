import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { ConfigProvider } from './context/ConfigContext';
import { CartProvider } from './context/CartContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ConfigProvider><AuthProvider><CartProvider>
        <App />
        <Toaster position="top-right" toastOptions={{ style: { fontSize: '14px' } }} />
      </CartProvider></AuthProvider></ConfigProvider>
    </BrowserRouter>
  </React.StrictMode>
);
