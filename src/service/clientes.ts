import axios from "axios"
import { getAuth, type IAuthSession } from "./token"

const API_URL = "http://localhost:3001"

export interface ICliente {
    id: number
    nomeCompleto: string
    cpf: string
    dataNascimento: string
    email: string
    telefone: string
    logradouro: string
    numero: string
    complemento?: string
    bairro: string
    cidade: string
    estado: string
    userId: number
}

export type ClientePayload = Omit<ICliente, "id" | "userId">

const buildHeaders = (session: IAuthSession | null) => {
    if (session?.accessToken) {
        return {
            Authorization: `Bearer ${session.accessToken}`
        }
    }

    return undefined
}

const withOwner = (payload: ClientePayload, session: IAuthSession | null) => {
    const ownerId = session?.user?.id

    if (!ownerId) {
        throw new Error("Nao foi possivel identificar o usuario logado.")
    }

    return {
        ...payload,
        userId: ownerId
    }
}

export const listarClientes = async () => {
    const session = getAuth()

    const { data } = await axios.get<ICliente[]>(
        `${API_URL}/clientes`,
        {
            headers: buildHeaders(session)
        }
    )

    return data
}

export const criarCliente = async (payload: ClientePayload) => {
    const session = getAuth()

    const { data } = await axios.post<ICliente>(
        `${API_URL}/clientes`,
        withOwner(payload, session),
        {
            headers: buildHeaders(session)
        }
    )

    return data
}

export const atualizarCliente = async (id: number, payload: ClientePayload) => {
    const session = getAuth()

    const { data } = await axios.put<ICliente>(
        `${API_URL}/clientes/${id}`,
        withOwner(payload, session),
        {
            headers: buildHeaders(session)
        }
    )

    return data
}

export const excluirCliente = async (id: number) => {
    const session = getAuth()

    await axios.delete(
        `${API_URL}/clientes/${id}`,
        {
            headers: buildHeaders(session)
        }
    )
}
