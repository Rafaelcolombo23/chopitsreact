import { useNavigate } from "react-router-dom"

import styles from "./styles.module.css"
import { useCallback, useRef, useState, type SyntheticEvent } from "react"
import { Loading } from "../../components/Loading";
import axios from "axios";
import { Toast } from "../../components/Toast";
import { saveAuth } from "../../service/token";

export const Login = () => {

    const navigate = useNavigate();
    const refForm = useRef<HTMLFormElement | null>(null)

    const [isLoading, setIsLoading] = useState(false)
    const [isToast, setIsToast] = useState(false)

    const submitForm = useCallback((event: SyntheticEvent) => {
        event.preventDefault()

        const formElement = refForm.current

        if (!formElement) {
            return
        }

        if (formElement.checkValidity()) {
            setIsLoading(true)

            const target = event.target as typeof event.target & {
                email: { value: string },
                password: { value: string }
            }

            const objLogar = {
                email: target.email.value,
                password: target.password.value
            }

            axios.post('http://localhost:3001/login', objLogar)
                .then((resposta) => {

                    saveAuth(resposta.data)

                    const { user } = resposta.data

                    if (user?.permissoes === 'admin') {
                        navigate('/home')
                        return
                    }

                    navigate('/usuarios')
                })
                .catch((erro) => {
                    console.log(erro)
                    setIsToast(true)
                })
                .finally(() => {
                    setIsLoading(false)
                })

        } else {
            formElement.classList.add('was-validated')
        }
    }, [navigate])

    return (
        <>
            <Loading visible={isLoading} />
            <Toast
                show={isToast}
                message={'Usuário ou senha incorretos'}
                colors={'danger'}
                onClose={() => { setIsToast(false) }}
            />
            <div className={styles.main}>
                <div className={styles.border}>
                    <div className="d-flex flex-column align-items-center">
                        <h1 className="text-primary">Login</h1>
                        <p className="text-secondary">
                            Preencha os campos para logar no sistema
                        </p>
                    </div>
                    <hr />
                    <form
                        className="needs-validation"
                        noValidate
                        onSubmit={submitForm}
                        ref={refForm}
                    >
                        <div className="col-md-12">
                            <label
                                htmlFor="email"
                                className="form-label"
                            >Email</label>
                            <input
                                type="text"
                                className="form-control"
                                id="email"
                                required
                                placeholder="Digite seu email"
                            />
                            <div className="invalid-feedback">
                                Por favor digite seu email
                            </div>

                        </div>

                        <div className="col-md-12">
                            <label
                                htmlFor="password"
                                className="form-label"
                            >Senha</label>
                            <input
                                type="password"
                                className="form-control"
                                id="password"
                                required
                                placeholder="Digite sua senha"
                            />
                            <div className="invalid-feedback">
                                Por favor digite sua senha.
                            </div>

                        </div>

                        <div className="col-md-12">
                            <button
                                className="btn btn-primary"
                                type="submit"
                            >
                                Entrar
                            </button>
                        </div>
                    </form>

                </div>
            </div>
        </>
    )
}
