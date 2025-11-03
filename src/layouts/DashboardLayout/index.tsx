import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { useEffect } from "react"
import { clearAuth, getAuth, verificaTokenExpirado } from "../../service/token"

import styles from "./styles.module.css"

export const DashboardLayout = () => {

    const navigate = useNavigate()

    const session = getAuth()
    const tokenExpirado = verificaTokenExpirado(session?.accessToken)

    useEffect(() => {
        if (!session || tokenExpirado) {
            clearAuth()
            navigate('/')
        }
    }, [navigate, session, tokenExpirado])

    if (!session || tokenExpirado) {
        return null
    }

    const { user } = session
    const isAdmin = user?.permissoes === 'admin'

    const links = [
        isAdmin && { to: '/home', label: 'Home', icon: '[H]' },
        { to: '/clientes', label: 'Clientes', icon: '[C]' },
        { to: '/usuarios', label: 'Usuários', icon: '[U]' },
    ].filter(Boolean) as Array<{ to: string, label: string, icon: string }>

    return (
        <div className={styles.wrapper}>
            <aside className={styles.sidebar}>
                <div className={styles.brand}>Chopits</div>
                <nav className={styles.nav}>
                    {
                        links.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                className={({ isActive }) => (
                                    isActive ? styles.activeLink : styles.link
                                )}
                            >
                                <span className={styles.icon}>
                                    {link.icon}
                                </span>
                                {link.label}
                            </NavLink>
                        ))
                    }
                </nav>
            </aside>

            <div className={styles.main}>
                <header className={styles.header}>
                    <h1 className={styles.title}>Painel</h1>
                    <div className={styles.profile}>
                        <span>Olá, {user?.nome ?? 'Admin'}!</span>
                        <button
                            type="button"
                            className={styles.logout}
                            onClick={() => {
                                clearAuth()
                                navigate('/')
                            }}
                        >
                            Logout
                        </button>
                    </div>
                </header>
                <main className={styles.content}>
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
