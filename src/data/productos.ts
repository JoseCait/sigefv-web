import type { Producto, Sucursal } from '../lib/tipos'

export const SUCURSALES: Sucursal[] = [
  { id: 's1', nombre: 'Sucursal Zona Sur (demo)' },
  { id: 's2', nombre: 'Sucursal Centro (demo)' },
]
export const CATEGORIAS = ['Lácteos', 'Yogures y postres', 'Galletas y snacks', 'Jugos y bebidas', 'Conservas', 'Envasados secos', 'Panadería envasada', 'Embutidos']
export const UNIDADES = ['unidad', 'litro', 'kilogramo', 'paquete', 'lata', 'caja']

const p = (n: number, nombre: string, categoria: string, unidad = 'unidad'): Producto => ({ id: `P${String(n).padStart(3, '0')}`, codigo: `7790${String(n).padStart(3, '0')}`, nombre, categoria, unidad, estado: 'activo' })

export const PRODUCTOS_INICIALES: Producto[] = [
  p(1, 'Leche entera 1 L', 'Lácteos', 'litro'), p(2, 'Leche deslactosada 1 L', 'Lácteos', 'litro'), p(3, 'Yogur natural 1 L', 'Yogures y postres', 'litro'),
  p(4, 'Yogur de frutilla 200 g', 'Yogures y postres'), p(5, 'Queso fresco 500 g', 'Lácteos'), p(6, 'Mantequilla 200 g', 'Lácteos'),
  p(7, 'Galletas de vainilla 300 g', 'Galletas y snacks', 'paquete'), p(8, 'Galletas integrales 250 g', 'Galletas y snacks', 'paquete'), p(9, 'Papas fritas 150 g', 'Galletas y snacks', 'paquete'),
  p(10, 'Jugo de naranja 1 L', 'Jugos y bebidas', 'litro'), p(11, 'Néctar de durazno 1 L', 'Jugos y bebidas', 'litro'), p(12, 'Gaseosa cola 2 L', 'Jugos y bebidas', 'litro'),
  p(13, 'Atún en aceite 170 g', 'Conservas', 'lata'), p(14, 'Durazno en almíbar 820 g', 'Conservas', 'lata'), p(15, 'Choclo en lata 400 g', 'Conservas', 'lata'),
  p(16, 'Arroz grano largo 1 kg', 'Envasados secos', 'kilogramo'), p(17, 'Fideo espagueti 500 g', 'Envasados secos', 'paquete'), p(18, 'Aceite vegetal 900 ml', 'Envasados secos'),
  p(19, 'Cereal de maíz 400 g', 'Envasados secos', 'caja'), p(20, 'Pan de molde 500 g', 'Panadería envasada', 'paquete'),
  p(21, 'Jamón cocido 200 g', 'Embutidos', 'paquete'), p(22, 'Salchicha parrillera 1 kg', 'Embutidos', 'paquete'),
]
