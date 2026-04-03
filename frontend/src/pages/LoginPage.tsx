import { useState, FormEvent } from "react"
import { authApi } from "../services/api"
import { useStore } from "../store"

export default function LoginPage() {
  const { setAuth } = useStore()
  const [email, setEmail] = useState("admin@defensa.mil.ar")
  const [password, setPassword] = useState("DefensaAI2024!")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await authApi.login(email, password)
      const { token, user } = res.data.data
      setAuth(user, token)
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } }
      setError(axiosError.response?.data?.message || "Error de autenticación")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{minHeight:"100vh",background:"#070b15",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"monospace"}}>
      <div style={{background:"#0f1629",border:"1px solid #1e2d4a",borderRadius:"12px",padding:"40px",width:"400px"}}>
        <div style={{textAlign:"center",marginBottom:"30px"}}>
          <h1 style={{color:"#00d4ff",fontSize:"24px",letterSpacing:"4px"}}>DEFENSA AI</h1>
          <p style={{color:"#666",fontSize:"11px",letterSpacing:"2px"}}>SISTEMA OPERATIVO DE DEFENSA</p>
        </div>
        {error && <p style={{color:"#ff3b30",fontSize:"12px",background:"rgba(255,59,48,0.1)",padding:"10px",borderRadius:"6px"}}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <div style={{marginBottom:"15px"}}>
            <label style={{color:"#666",fontSize:"10px",letterSpacing:"2px",display:"block",marginBottom:"5px"}}>EMAIL</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required
              style={{width:"100%",background:"#0a0e1a",border:"1px solid #1e2d4a",borderRadius:"6px",padding:"10px",color:"#e2e8f0",fontFamily:"monospace",fontSize:"13px",boxSizing:"border-box"}} />
          </div>
          <div style={{marginBottom:"20px"}}>
            <label style={{color:"#666",fontSize:"10px",letterSpacing:"2px",display:"block",marginBottom:"5px"}}>CONTRASEÑA</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required
              style={{width:"100%",background:"#0a0e1a",border:"1px solid #1e2d4a",borderRadius:"6px",padding:"10px",color:"#e2e8f0",fontFamily:"monospace",fontSize:"13px",boxSizing:"border-box"}} />
          </div>
          <button type="submit" disabled={loading}
            style={{width:"100%",background:"#00d4ff",color:"#070b15",border:"none",borderRadius:"6px",padding:"12px",fontFamily:"monospace",fontSize:"14px",fontWeight:"bold",letterSpacing:"2px",cursor:"pointer"}}>
            {loading ? "AUTENTICANDO..." : "INGRESAR AL SISTEMA"}
          </button>
        </form>
        <div style={{marginTop:"20px",padding:"10px",background:"#0a0e1a",borderRadius:"6px",fontSize:"11px",color:"#555"}}>
          <p style={{margin:"2px 0"}}>Demo: admin@defensa.mil.ar</p>
          <p style={{margin:"2px 0"}}>Pass: DefensaAI2024!</p>
        </div>
      </div>
    </div>
  )
}
