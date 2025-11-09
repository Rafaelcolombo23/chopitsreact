import { useCallback, useEffect, useMemo, useRef, useState, type SyntheticEvent } from "react"
import { Modal } from "react-bootstrap"
import { useNavigate } from "react-router-dom"
import { Loading } from "../../components/Loading"
import { Toast } from "../../components/Toast"
import { atualizarCliente, criarCliente, excluirCliente, listarClientes, type ClientePayload, type ICliente } from "../../service/clientes"
import { clearAuth, getAuth, verificaTokenExpirado, type IAuthSession } from "../../service/token"

const criarClienteVazio = (): ClientePayload => ({
    nomeCompleto: "",
    cpf: "",
    dataNascimento: "",
    email: "",
    telefone: "",
    logradouro: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    estado: ""
})

const formatarData = (value: string) => {
    if (!value) {
        return "-"
    }

    const [ano, mes, dia] = value.split("-")

    if (!ano || !mes || !dia) {
        return value
    }

    return `${dia}/${mes}/${ano}`
}

interface IToastState {
    show: boolean
    message: string
    colors: string
}

interface IClienteEdicao {
    id: number
    data: ClientePayload
}

interface IClienteFormFieldsProps {
    idPrefix: string
    values: ClientePayload
    onChange: (field: keyof ClientePayload, value: string) => void
}

const ClienteFormFields = ({ idPrefix, values, onChange }: IClienteFormFieldsProps) => (
    <>
        <div className="col-md-12">
            <label
                htmlFor={`${idPrefix}-nomeCompleto`}
                className="form-label"
            >
                Nome completo
            </label>
            <input
                type="text"
                className="form-control"
                id={`${idPrefix}-nomeCompleto`}
                placeholder="Ex.: Maria Silva"
                required
                value={values.nomeCompleto}
                onChange={(event) => onChange("nomeCompleto", event.target.value)}
            />
            <div className="invalid-feedback">
                Informe o nome completo.
            </div>
        </div>

        <div className="col-md-6">
            <label
                htmlFor={`${idPrefix}-cpf`}
                className="form-label"
            >
                CPF
            </label>
            <input
                type="text"
                className="form-control"
                id={`${idPrefix}-cpf`}
                placeholder="Somente numeros"
                inputMode="numeric"
                maxLength={11}
                pattern="[0-9]{11}"
                title="Digite 11 numeros"
                required
                value={values.cpf}
                onChange={(event) => {
                    const digits = event.target.value.replace(/\D/g, "").slice(0, 11)
                    onChange("cpf", digits)
                }}
            />
            <div className="invalid-feedback">
                Informe um CPF com 11 numeros.
            </div>
        </div>

        <div className="col-md-6">
            <label
                htmlFor={`${idPrefix}-dataNascimento`}
                className="form-label"
            >
                Data de nascimento
            </label>
            <input
                type="date"
                className="form-control"
                id={`${idPrefix}-dataNascimento`}
                required
                value={values.dataNascimento}
                onChange={(event) => onChange("dataNascimento", event.target.value)}
            />
            <div className="invalid-feedback">
                Informe a data de nascimento.
            </div>
        </div>

        <div className="col-md-6">
            <label
                htmlFor={`${idPrefix}-email`}
                className="form-label"
            >
                Email
            </label>
            <input
                type="email"
                className="form-control"
                id={`${idPrefix}-email`}
                placeholder="email@exemplo.com"
                required
                value={values.email}
                onChange={(event) => onChange("email", event.target.value)}
            />
            <div className="invalid-feedback">
                Informe um email valido.
            </div>
        </div>

        <div className="col-md-6">
            <label
                htmlFor={`${idPrefix}-telefone`}
                className="form-label"
            >
                Telefone
            </label>
            <input
                type="text"
                className="form-control"
                id={`${idPrefix}-telefone`}
                placeholder="(00) 90000-0000"
                required
                value={values.telefone}
                onChange={(event) => onChange("telefone", event.target.value)}
            />
            <div className="invalid-feedback">
                Informe um telefone para contato.
            </div>
        </div>

        <div className="col-md-6">
            <label
                htmlFor={`${idPrefix}-logradouro`}
                className="form-label"
            >
                Logradouro
            </label>
            <input
                type="text"
                className="form-control"
                id={`${idPrefix}-logradouro`}
                placeholder="Rua, avenida..."
                required
                value={values.logradouro}
                onChange={(event) => onChange("logradouro", event.target.value)}
            />
            <div className="invalid-feedback">
                Informe o logradouro.
            </div>
        </div>

        <div className="col-md-3">
            <label
                htmlFor={`${idPrefix}-numero`}
                className="form-label"
            >
                Numero
            </label>
            <input
                type="text"
                className="form-control"
                id={`${idPrefix}-numero`}
                required
                value={values.numero}
                onChange={(event) => onChange("numero", event.target.value)}
            />
            <div className="invalid-feedback">
                Informe o numero.
            </div>
        </div>

        <div className="col-md-3">
            <label
                htmlFor={`${idPrefix}-complemento`}
                className="form-label"
            >
                Complemento
            </label>
            <input
                type="text"
                className="form-control"
                id={`${idPrefix}-complemento`}
                value={values.complemento ?? ""}
                onChange={(event) => onChange("complemento", event.target.value)}
            />
        </div>

        <div className="col-md-6">
            <label
                htmlFor={`${idPrefix}-bairro`}
                className="form-label"
            >
                Bairro
            </label>
            <input
                type="text"
                className="form-control"
                id={`${idPrefix}-bairro`}
                required
                value={values.bairro}
                onChange={(event) => onChange("bairro", event.target.value)}
            />
            <div className="invalid-feedback">
                Informe o bairro.
            </div>
        </div>

        <div className="col-md-6">
            <label
                htmlFor={`${idPrefix}-cidade`}
                className="form-label"
            >
                Cidade
            </label>
            <input
                type="text"
                className="form-control"
                id={`${idPrefix}-cidade`}
                required
                value={values.cidade}
                onChange={(event) => onChange("cidade", event.target.value)}
            />
            <div className="invalid-feedback">
                Informe a cidade.
            </div>
        </div>

        <div className="col-md-3">
            <label
                htmlFor={`${idPrefix}-estado`}
                className="form-label"
            >
                Estado (UF)
            </label>
            <input
                type="text"
                className="form-control"
                id={`${idPrefix}-estado`}
                required
                maxLength={2}
                value={values.estado}
                onChange={(event) => {
                    const estado = event.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase().slice(0, 2)
                    onChange("estado", estado)
                }}
            />
            <div className="invalid-feedback">
                Informe a sigla do estado.
            </div>
        </div>
    </>
)

export const Clientes = () => {
    const navigate = useNavigate()

    const formCriarRef = useRef<HTMLFormElement | null>(null)
    const formEditarRef = useRef<HTMLFormElement | null>(null)

    const [session, setSession] = useState<IAuthSession | null>(getAuth())
    const [clientes, setClientes] = useState<ICliente[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [novoCliente, setNovoCliente] = useState<ClientePayload>(criarClienteVazio)
    const [clienteEdicao, setClienteEdicao] = useState<IClienteEdicao | null>(null)
    const [toast, setToast] = useState<IToastState>({
        show: false,
        message: "",
        colors: "success"
    })

    const permissoes = session?.user?.permissoes ?? ""
    const usuarioId = session?.user?.id ?? null
    const isAdmin = permissoes === "admin"
    const isColaborador = permissoes === "colaborador"
    const isVisitante = permissoes === "visitante"
    const podeCriar = isAdmin || isColaborador

    const clientesVisiveis = useMemo(() => {
        if (isAdmin || isVisitante) {
            return clientes
        }

        if (isColaborador && usuarioId !== null) {
            return clientes.filter((cliente) => cliente.userId === usuarioId)
        }

        return []
    }, [clientes, isAdmin, isVisitante, isColaborador, usuarioId])

    const carregarClientes = useCallback(async () => {
        try {
            const data = await listarClientes()
            setClientes(data)
        } catch (erro) {
            console.log(erro)
            setToast({
                show: true,
                message: "Nao foi possivel carregar os clientes.",
                colors: "danger"
            })
        }
    }, [])

    useEffect(() => {
        const storedSession = getAuth()

        if (!storedSession || verificaTokenExpirado(storedSession.accessToken)) {
            clearAuth()
            navigate("/")
            return
        }

        setSession(storedSession)
        setIsLoading(true)
        carregarClientes().finally(() => {
            setIsLoading(false)
        })

    }, [carregarClientes, navigate])

    const usuarioPodeGerenciar = useCallback((cliente: ICliente) => {
        if (isAdmin) {
            return true
        }

        if (isColaborador && usuarioId !== null) {
            return cliente.userId === usuarioId
        }

        return false
    }, [isAdmin, isColaborador, usuarioId])

    const atualizarNovoCliente = useCallback((field: keyof ClientePayload, value: string) => {
        setNovoCliente((prevState) => ({
            ...prevState,
            [field]: value
        }))
    }, [])

    const atualizarClienteEdicao = useCallback((field: keyof ClientePayload, value: string) => {
        setClienteEdicao((prevState) => {
            if (!prevState) {
                return prevState
            }

            return {
                ...prevState,
                data: {
                    ...prevState.data,
                    [field]: value
                }
            }
        })
    }, [])

    const iniciarEdicao = useCallback((cliente: ICliente) => {
        if (!usuarioPodeGerenciar(cliente)) {
            setToast({
                show: true,
                message: "Voce nao tem permissao para editar este cliente.",
                colors: "warning"
            })
            return
        }

        setClienteEdicao({
            id: cliente.id,
            data: {
                nomeCompleto: cliente.nomeCompleto,
                cpf: cliente.cpf,
                dataNascimento: cliente.dataNascimento,
                email: cliente.email,
                telefone: cliente.telefone,
                logradouro: cliente.logradouro,
                numero: cliente.numero,
                complemento: cliente.complemento ?? "",
                bairro: cliente.bairro,
                cidade: cliente.cidade,
                estado: cliente.estado
            }
        })
    }, [usuarioPodeGerenciar])

    const fecharModalEdicao = useCallback(() => {
        setClienteEdicao(null)
        if (formEditarRef.current) {
            formEditarRef.current.classList.remove("was-validated")
        }
    }, [])

    const salvarNovoCliente = useCallback(async (event: SyntheticEvent) => {
        event.preventDefault()

        if (!podeCriar) {
            setToast({
                show: true,
                message: "Voce nao tem permissao para cadastrar clientes.",
                colors: "warning"
            })
            return
        }

        const formElement = formCriarRef.current

        if (!formElement) {
            return
        }

        if (!formElement.checkValidity()) {
            formElement.classList.add("was-validated")
            return
        }

        setIsLoading(true)

        try {
            await criarCliente(novoCliente)

            setToast({
                show: true,
                message: "Cliente cadastrado com sucesso!",
                colors: "success"
            })

            setNovoCliente(criarClienteVazio())
            formElement.classList.remove("was-validated")

            await carregarClientes()
        } catch (erro) {
            console.log(erro)
            setToast({
                show: true,
                message: "Erro ao salvar cliente.",
                colors: "danger"
            })
        } finally {
            setIsLoading(false)
        }
    }, [carregarClientes, novoCliente])

    const salvarEdicao = useCallback(async (event: SyntheticEvent) => {
        event.preventDefault()

        const formElement = formEditarRef.current

        if (!formElement || !clienteEdicao) {
            return
        }

        if (!formElement.checkValidity()) {
            formElement.classList.add("was-validated")
            return
        }

        setIsLoading(true)

        try {
            await atualizarCliente(clienteEdicao.id, clienteEdicao.data)

            setToast({
                show: true,
                message: "Cliente atualizado com sucesso!",
                colors: "success"
            })

            formElement.classList.remove("was-validated")
            fecharModalEdicao()
            await carregarClientes()
        } catch (erro) {
            console.log(erro)
            setToast({
                show: true,
                message: "Erro ao atualizar cliente.",
                colors: "danger"
            })
        } finally {
            setIsLoading(false)
        }
    }, [carregarClientes, clienteEdicao, fecharModalEdicao])

    const removerCliente = useCallback(async (cliente: ICliente) => {
        if (!usuarioPodeGerenciar(cliente)) {
            setToast({
                show: true,
                message: "Voce nao tem permissao para excluir este cliente.",
                colors: "warning"
            })
            return
        }

        const confirmado = window.confirm(`Deseja excluir o cliente ${cliente.nomeCompleto}?`)

        if (!confirmado) {
            return
        }

        setIsLoading(true)

        try {
            await excluirCliente(cliente.id)

            setToast({
                show: true,
                message: "Cliente removido com sucesso.",
                colors: "success"
            })

            await carregarClientes()
        } catch (erro) {
            console.log(erro)
            setToast({
                show: true,
                message: "Erro ao remover cliente.",
                colors: "danger"
            })
        } finally {
            setIsLoading(false)
        }
    }, [carregarClientes, usuarioPodeGerenciar])

    return (
        <>
            <Loading visible={isLoading} />
            <Toast
                show={toast.show}
                message={toast.message}
                colors={toast.colors}
                onClose={() => setToast((prev) => ({
                    ...prev,
                    show: false
                }))}
            />

            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <div>
                    <h2 className="mb-0">Clientes</h2>
                    <p className="text-muted mb-0">
                        {isAdmin && "Administradores visualizam e gerenciam todos os clientes."}
                        {isColaborador && "Colaboradores visualizam e editam apenas seus cadastros."}
                        {isVisitante && "Visitantes possuem acesso somente para leitura."}
                    </p>
                </div>
                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => {
                        setIsLoading(true)
                        carregarClientes().finally(() => {
                            setIsLoading(false)
                        })
                    }}
                >
                    Atualizar lista
                </button>
            </div>

            {
                podeCriar && (
                    <section className="card mb-4">
                        <div className="card-body">
                            <h5 className="card-title">Adicionar novo cliente</h5>
                            <form
                                className="row g-3 needs-validation"
                                noValidate
                                onSubmit={salvarNovoCliente}
                                ref={formCriarRef}
                            >
                                <ClienteFormFields
                                    idPrefix="novo"
                                    values={novoCliente}
                                    onChange={atualizarNovoCliente}
                                />
                                <div className="col-12 d-flex justify-content-end gap-2">
                                    <button
                                        type="button"
                                        className="btn"
                                        onClick={() => {
                                            setNovoCliente(criarClienteVazio())
                                            if (formCriarRef.current) {
                                                formCriarRef.current.classList.remove("was-validated")
                                            }
                                        }}
                                    >
                                        Limpar
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                    >
                                        Salvar cliente
                                    </button>
                                </div>
                            </form>
                        </div>
                    </section>
                )
            }

            <section className="card">
                <div className="card-body">
                    <h5 className="card-title">Clientes cadastrados</h5>
                    {
                        clientesVisiveis.length === 0 ? (
                            <p className="text-muted mb-0">
                                {isColaborador ? "Voce ainda nao cadastrou nenhum cliente." : "Nenhum cliente encontrado."}
                            </p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-striped align-middle">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">Nome completo</th>
                                            <th scope="col">CPF</th>
                                            <th scope="col">Nascimento</th>
                                            <th scope="col">Email</th>
                                            <th scope="col">Telefone</th>
                                            <th scope="col">Cidade/UF</th>
                                            <th scope="col" className="text-end">Acoes</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            clientesVisiveis.map((cliente) => {
                                                const podeGerenciar = usuarioPodeGerenciar(cliente)

                                                return (
                                                    <tr key={cliente.id}>
                                                        <th scope="row">{cliente.id}</th>
                                                        <td>{cliente.nomeCompleto}</td>
                                                        <td>{cliente.cpf}</td>
                                                        <td>{formatarData(cliente.dataNascimento)}</td>
                                                        <td>{cliente.email}</td>
                                                        <td>{cliente.telefone}</td>
                                                        <td>{cliente.cidade} / {cliente.estado}</td>
                                                        <td className="text-end">
                                                            {
                                                                podeGerenciar ? (
                                                                    <div className="btn-group" role="group">
                                                                        <button
                                                                            type="button"
                                                                            className="btn btn-sm btn-outline-primary"
                                                                            onClick={() => iniciarEdicao(cliente)}
                                                                        >
                                                                            Editar
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            className="btn btn-sm btn-outline-danger"
                                                                            onClick={() => removerCliente(cliente)}
                                                                        >
                                                                            Excluir
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-muted">
                                                                        {isVisitante ? "Somente leitura" : "Somente seus registros"}
                                                                    </span>
                                                                )
                                                            }
                                                        </td>
                                                    </tr>
                                                )
                                            })
                                        }
                                    </tbody>
                                </table>
                            </div>
                        )
                    }
                </div>
            </section>

            <Modal
                show={Boolean(clienteEdicao)}
                onHide={fecharModalEdicao}
                backdrop="static"
                size="lg"
            >
                <Modal.Header closeButton>
                    <Modal.Title>Editar cliente</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {
                        clienteEdicao && (
                            <form
                                className="row g-3 needs-validation"
                                noValidate
                                onSubmit={salvarEdicao}
                                ref={formEditarRef}
                            >
                                <ClienteFormFields
                                    idPrefix="editar"
                                    values={clienteEdicao.data}
                                    onChange={atualizarClienteEdicao}
                                />
                                <div className="col-12 d-flex justify-content-end gap-2">
                                    <button
                                        type="button"
                                        className="btn"
                                        onClick={fecharModalEdicao}
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                    >
                                        Salvar alteracoes
                                    </button>
                                </div>
                            </form>
                        )
                    }
                </Modal.Body>
            </Modal>
        </>
    )
}
