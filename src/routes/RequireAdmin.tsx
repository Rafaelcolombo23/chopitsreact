import { Navigate, Outlet } from "react-router-dom"
import { getAuth } from "../service/token"

export const RequireAdmin = () => {
    const session = getAuth()
    const permissoes = session?.user?.permissoes

    if (permissoes !== 'admin') {
        return (
            <Navigate
                to="/usuarios"
                replace
            />
        )
    }

    return <Outlet />
}
