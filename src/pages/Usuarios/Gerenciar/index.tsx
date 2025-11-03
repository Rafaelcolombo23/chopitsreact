import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from "react"
import axios from "axios"
import { useNavigate, useParams } from "react-router-dom"
import { Loading } from "../../../components/Loading"
import { clearAuth, getAuth, verificaTokenExpirado } from "../../../service/token"

export const GerenciarUsuarios = () => {

    const { id } = useParams();
    const navigate = useNavigate()

    const [editar, setEditar] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const refForm = useRef<HTMLFormElement | null>(null)

    useEffect(() => {

        const session = getAuth()

        if (!session || verificaTokenExpirado(session.accessToken)) {
            clearAuth()
            navigate('/')
            return
        }

        if (session.user?.permissoes !== 'admin') {
            navigate('/usuarios')
            return
        }

        //buscar usuario pelo parametro
        const idUsuario = Number(id)

        if (!isNaN(idUsuario)) {

            setEditar(true);

            setIsLoading(true)
            axios.get(
                `http://localhost:3001/users?id=${idUsuario}`
            )
                .then((res) => {

                    const usuario = res.data[0]

                    if (!usuario) {
                        return
                    }

                    const formElement = refForm.current

                    if (!formElement) {
                        return
                    }

                    const nomeInput = formElement.elements.namedItem('nome') as HTMLInputElement | null
                    const emailInput = formElement.elements.namedItem('email') as HTMLInputElement | null
                    const permissoesSelect = formElement.elements.namedItem('permissoes') as HTMLSelectElement | null

                    if (nomeInput) {
                        nomeInput.value = usuario.nome ?? ''
                    }

                    if (emailInput) {
                        emailInput.value = usuario.email ?? ''
                    }

                    if (permissoesSelect) {
                        permissoesSelect.value = usuario.permissoes ?? ''
                    }
                }).finally(() => {
                    setIsLoading(false)
                })
        }

    }, [id, navigate])

    const enviarFormulario = useCallback((event: SyntheticEvent) => {

        event.preventDefault();

        const formElement = refForm.current

        if (!formElement) {
            return
        }

        if (formElement.checkValidity()) {

            const target = event.target as typeof event.target & {
                nome: { value: string },
                email: { value: string },
                permissoes: { value: string },
                password: { value: string },
            }

            const objSalvar = {
                nome: target.nome.value,
                email: target.email.value,
                permissoes: target.permissoes.value,
                password: target.password.value,
            }

            if (editar) {

                axios.put(
                    `http://localhost:3001/users/${id}`,
                    objSalvar
                )
                    .then(() => {
                        alert('Editado com sucesso')
                        navigate('/usuarios')
                    })
                    .catch((erro) => {
                        console.log(erro)
                    })

            } else {
                axios.post('http://localhost:3001/users', objSalvar)
                    .then(() => {
                        alert('Salvo com sucesso :D')
                        navigate('/usuarios')
                    })
                    .catch((erro) => {
                        console.log(erro)
                    })
            }



        } else {
            formElement.classList.add('was-validated')
        }

    }, [editar, id, navigate])

    return (
        <>
            <Loading
                visible={isLoading}
            />
            <h1>Usuarios</h1>
            <form
                noValidate
                className="row g-3"
                ref={refForm}
                onSubmit={enviarFormulario}
            >
                <div className="col-md-12">
                    <label htmlFor="nome" className="form-label">
                        Nome
                    </label>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Digite seu nome"
                        required
                        id="nome"
                    />
                    <div className="invalid-feedback">
                        Por favor digite seu nome.
                    </div>
                </div>

                <div className="col-md-12">
                    <label htmlFor="email" className="form-label">
                        Email
                    </label>
                    <input
                        type="email"
                        className="form-control"
                        placeholder="Digite seu email"
                        required
                        id="email"
                    />
                    <div className="invalid-feedback">
                        Por favor digite seu email.
                    </div>
                </div>
                <div
                    className="col-md-12"
                >
                    <label
                        htmlFor="permissoes"
                        className="form-label"
                    >Tipo</label>
                    <select id="permissoes"
                        required
                        className="form-select"
                    >
                        <option value="">
                            Selecione o tipo
                        </option>
                        <option value="admin">
                            Admin
                        </option>
                        <option value="colaborador">
                            Colaborador
                        </option>
                        <option value="visitante">
                            Visitante
                        </option>
                    </select>
                    <div className="invalid-feedback">
                        Por favor selecioneum tipo.
                    </div>
                </div>
                <div className="col-md-12">
                    <label
                        htmlFor="password"
                        className="form-label"
                    >
                        Senha
                    </label>
                    <input
                        type="password"
                        className="form-control"
                        id="password"
                        required
                    />
                    <div className="invalid-feedback">
                        Por favor digite uma senha.
                    </div>
                </div>

                <div className="col-md-12">
                    <button
                        className="btn"
                        type="button"
                        onClick={() => {
                            navigate('/usuarios')
                        }}
                    >
                        Voltar
                    </button>
                    <button
                        className="btn btn-success"
                        type="submit"
                    >
                        Salvar
                    </button>
                </div>
            </form>
        </>
    )
}
