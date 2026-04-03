import { useEffect, useState } from "react"
import { useStore } from "./store"
import LoginPage from "./pages/LoginPage"
import { AppShell } from "./components/layout/AppShell"

export default function App() {
  const { token, user, setAuth, logout } = useStore()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (token && !user) {
      fetch("/api/auth/me", { headers: { Authorization: "Bearer " + token } })
        .then(r => r.json())
        .then(d => { if (d.success) setAuth(d.data, token); else logout(); })
        .catch(() => logout())
        .finally(() => setChecking(false))
    } else {
      setChecking(false)
    }
  }, [])

  if (checking) {
    return (
      <div style={{background:"#070b15",color:"#0ff",minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"monospace"}}>
        <p>Verificando credenciales...</p>
      </div>
    )
  }

  if (!token || !user) return <LoginPage />
  return <AppShell />
}
