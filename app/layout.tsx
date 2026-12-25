import '@fontsource-variable/inter'
import '@fontsource-variable/caveat'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './styles.css'
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  )
}
