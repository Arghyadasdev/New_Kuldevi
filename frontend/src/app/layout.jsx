import './globals.css'
import Providers from '@/components/Providers'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import FloatingContact from '@/components/FloatingContact'

export const metadata = {
  title: 'Kuldevi Stationery | ಕುಲದೇವಿ ಸ್ಟೇಷನರಿ - ಬೆಂಗಳೂರು',
  description: 'Pens, notebooks, art and office supplies from Kuldevi Stationery, Bengaluru. Order online or on WhatsApp.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anek+Kannada:wdth,wght@75..125,400..800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-grow">{children}</main>
            <Footer />
          </div>
          <FloatingContact />
        </Providers>
      </body>
    </html>
  )
}
