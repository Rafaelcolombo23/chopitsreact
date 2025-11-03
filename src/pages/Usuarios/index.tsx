import { useCallback, useEffect, useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import { clearAuth, getAuth, verificaTokenExpirado } from "../../service/token"

interface IUsuario {
    id: number;
    nome: string;
    email: string;
}

export const Usuarios = () => {

    const navigate = useNavigate();

    const [usuarios, setUsuarios] = useState<IUsuario[]>([])
    const [isAdmin, setIsAdmin] = useState(false)

    useEffect(() => {

        const session = getAuth()

        if (!session || verificaTokenExpirado(session.accessToken)) {
            clearAuth()
            navigate('/')
            return
        }

        setIsAdmin(session.user?.permissoes === 'admin')

        // Requisição no backend
        axios.get('http://localhost:3001/users')
            .then((resposta) => {
                setUsuarios(resposta.data)
            })
            .catch((erro) => {
                console.log(erro)
            })

    }, [navigate])

    const excluirUsuario = useCallback(async (id: number) => {
        try {
            await axios.delete(`http://localhost:3001/users/${id}`)

            const { data } = await axios.get('http://localhost:3001/users')

            setUsuarios(data)

        } catch (erro) {
            console.log(erro)
        }

    }, [])

    return (
        <>
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 15
                }}
            >
                <h2>Usuários</h2>
                {
                    isAdmin && (
                        <button
                            className="btn btn-success"
                            type="button"
                            onClick={() => {
                                navigate('/usuarios/criar')
                            }}
                        >
                            Add
                        </button>
                    )
                }

            </div>

            <table className="table">
                <thead>
                    <tr>
                        <th scope="col">#</th>
                        <th scope="col">Nome</th>
                        <th scope="col">Email</th>
                        <th scope="col">Ações</th>
                    </tr>
                </thead>
                <tbody>

                    {
                        usuarios.map((usuario, index) => {
                            return (
                                <tr key={index}>
                                    <th scope="row">{usuario.id}</th>
                                    <td>{usuario.nome}</td>
                                    <td>{usuario.email}</td>
                                    <td>
                                        {
                                            isAdmin ? (
                                                <>
                                                    <button
                                                        className="btn btn-primary"
                                                        type="button"
                                                        style={{
                                                            marginRight: 5
                                                        }}
                                                        onClick={() => {
                                                            navigate(`/usuarios/${usuario.id}`)
                                                        }}
                                                    >
                                                        Editar
                                                    </button>
                                                    <button
                                                        className="btn btn-danger"
                                                        type="button"
                                                        onClick={() => {
                                                            excluirUsuario(usuario.id)
                                                        }}
                                                    >Excluir</button>
                                                </>
                                            ) : (
                                                <span>Sem permissão</span>
                                            )
                                        }
                                    </td>
                                </tr>
                            )
                        })
                    }
                </tbody>
            </table>
        </>
    )
}
