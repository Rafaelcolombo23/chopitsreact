import { Navigate, Outlet, useLocation } from "react-router-dom"
import { clearAuth, getAuth, verificaTokenExpirado } from "../service/token"

export const RequireAuth = () => {
    const location = useLocation()

    const session = getAuth()
    const tokenExpirado = verificaTokenExpirado(session?.accessToken)

    if (!session || tokenExpirado) {
        clearAuth()
        return (
            <Navigate
                to="/"
                replace
                state={{ from: location }}
            />
        )
    }

    return <Outlet />
}
