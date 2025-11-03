
import { jwtDecode } from 'jwt-decode'

const STORAGE_KEY = 'chopts:usuarioLogado'

interface IJwtPayload {
    exp?: number
}

export interface IAuthSession {
    accessToken: string
    user: {
        id: number
        nome: string
        email: string
        permissoes: string
    }
}

export const verificaTokenExpirado = (token?: string) => {
    if (token) {
        const decodedToken = jwtDecode<IJwtPayload>(token)

        if (
            !decodedToken.exp
            || decodedToken.exp < new Date().getTime() / 1000
        ) {
            // token expirado
            return true
        }

        // token OK :D
        return false
    }

    // nao tem token
    return true
}

export const saveAuth = (session: IAuthSession) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export const getAuth = (): IAuthSession | null => {
    const data = localStorage.getItem(STORAGE_KEY)

    if (!data) {
        return null
    }

    try {
        return JSON.parse(data) as IAuthSession
    } catch (erro) {
        console.log(erro)
        clearAuth()
        return null
    }
}

export const clearAuth = () => {
    localStorage.removeItem(STORAGE_KEY)
}
