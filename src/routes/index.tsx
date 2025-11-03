import {
    BrowserRouter,
    Route,
    Routes
} from 'react-router-dom'

import { Home } from '../pages/Home'
import { Login } from '../pages/Login'
import { Produtos } from '../pages/Produtos'
import { Usuarios } from '../pages/Usuarios'
import { GerenciarUsuarios } from '../pages/Usuarios/Gerenciar'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { RequireAuth } from './RequireAuth'
import { RequireAdmin } from './RequireAdmin'
import { Clientes } from '../pages/Clientes'

export const Rotas = () => {

    return (
        <BrowserRouter>
            <Routes>
                <Route path='/' element={<Login />} />
                <Route element={<RequireAuth />}>
                    <Route element={<DashboardLayout />}>
                        <Route path='/home' element={<Home />} />
                        <Route path='/clientes' element={<Clientes />} />
                        <Route path='/produtos/:parametro' element={<Produtos />} />
                        <Route path='/usuarios' element={<Usuarios />} />
                        <Route element={<RequireAdmin />}>
                            <Route path='/usuarios/criar' element={<GerenciarUsuarios />} />
                            <Route path='/usuarios/:id' element={<GerenciarUsuarios />} />
                        </Route>
                    </Route>
                </Route>
                <Route path='*' element={<h1>404</h1>} />

            </Routes>
        </BrowserRouter>
    )
}
