'use client'

import { LangProvider } from '@/context/LangContext'
import { CartProvider } from '@/context/CartContext'
import { AuthProvider } from '@/context/AuthContext'
import { StoreProvider } from '@/context/StoreContext'

function Providers({ children }) {
  return (
    <LangProvider>
      <StoreProvider>
        <CartProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </CartProvider>
      </StoreProvider>
    </LangProvider>
  )
}

export default Providers
