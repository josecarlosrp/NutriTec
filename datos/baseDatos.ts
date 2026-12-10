import * as SQLite from 'expo-sqlite';
import { getRandomValues, randomUUID } from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import { hash, compare, setRandomFallback, truncates } from 'bcryptjs';
// import { categorias } from '../pantallas/datosProductos';
import { productos, vendedores, categorias } from '../pantallas/datosProductos';

export type Rol = 'Administrador' | 'Vendedor' | 'Usuario';

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  control: string;
  carrera: string;
  rol: Rol;
}

export interface Producto {
  id: number;
  vendedor_id: number;
  vendedor: string;
  nombre: string;
  categoria: string;
  precio: number;
  descripcion: string;
  tiempo: string;
  imagen: string | null;
}

export interface Conversacion {
  id: number;
  contacto_id: number;
  contacto: string;
  producto: string;
  ultimo_mensaje: string;
}

export interface Mensaje {
  id: number;
  conversacion_id: number;
  usuario_id: number;
  texto: string;
  fecha: string;
}

let db: SQLite.SQLiteDatabase;
// Proteccion de contraseñas.
setRandomFallback(cantidad => Array.from(getRandomValues(new Uint8Array(cantidad))));

export async function iniciarBaseDatos() {
  db = SQLite.openDatabaseSync('nutriitec-simple.db');
  db.execSync('PRAGMA foreign_keys = ON');
  const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version');
  if (version?.user_version === 2) return;
  if (version?.user_version === 1) {
    crearTablasMensajes();
    db.execSync('PRAGMA user_version = 2');
    return;
  }

  const claveDemo = await hash('1234', 10);
  // Todo se guarda junto. Si falla algo, SQLite deshace la creación inicial.
  db.withTransactionSync(() => {
    if (db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version === 1) return;
    db.execSync(`
      CREATE TABLE usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        correo TEXT NOT NULL UNIQUE COLLATE NOCASE,
        contrasena TEXT NOT NULL,
        control TEXT NOT NULL DEFAULT '',
        carrera TEXT NOT NULL DEFAULT '',
        rol TEXT NOT NULL CHECK (rol IN ('Administrador', 'Vendedor', 'Usuario'))
      );
      CREATE TABLE productos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vendedor_id INTEGER NOT NULL REFERENCES usuarios(id),
        nombre TEXT NOT NULL,
        categoria TEXT NOT NULL,
        precio REAL NOT NULL CHECK (precio >= 0),
        descripcion TEXT NOT NULL,
        tiempo TEXT NOT NULL,
        imagen TEXT
      );
      CREATE TABLE conversaciones (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cliente_id INTEGER NOT NULL REFERENCES usuarios(id),
        vendedor_id INTEGER NOT NULL REFERENCES usuarios(id),
        producto_id INTEGER NOT NULL REFERENCES productos(id),
        UNIQUE(cliente_id, producto_id)
      );
      CREATE TABLE mensajes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        conversacion_id INTEGER NOT NULL REFERENCES conversaciones(id),
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
        texto TEXT NOT NULL,
        fecha TEXT NOT NULL DEFAULT (datetime('now','localtime'))
      );
    `);
    db.runSync('INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)', 'Jose Carlos', 'admin@nutritec.com', claveDemo, 'Administrador');
    db.runSync('INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)', 'Usuario de prueba', 'usuario@nutritec.com', claveDemo, 'Usuario');

    for (const nombre of vendedores.slice(1)) {
      const cuenta = db.runSync('INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)', nombre, nombre.toLowerCase() + '@nutritec.com', claveDemo, 'Vendedor');
      for (const producto of productos.filter(item => item.vendedor === nombre)) {
        db.runSync(`INSERT INTO productos (nombre, vendedor_id, categoria, precio, descripcion, tiempo, imagen) VALUES (?, ?, ?, ?, ?, ?, ?)`, producto.nombre, cuenta.lastInsertRowId,
          producto.categoria, producto.precio, producto.descripcion, producto.tiempo, producto.imagen);
      }
    }
    // Impide volver a insertar los ejemplos cada vez que abrimos la app.
    db.execSync('PRAGMA user_version = 2');
  });
}

function crearTablasMensajes() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS conversaciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL REFERENCES usuarios(id),
      vendedor_id INTEGER NOT NULL REFERENCES usuarios(id),
      producto_id INTEGER NOT NULL REFERENCES productos(id),
      UNIQUE(cliente_id, producto_id)
    );
    CREATE TABLE IF NOT EXISTS mensajes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      conversacion_id INTEGER NOT NULL REFERENCES conversaciones(id),
      usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
      texto TEXT NOT NULL,
      fecha TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    );
  `);
}

export function obtenerUsuario(id: number) {
  const usuario = db.getFirstSync<Usuario>(
    'SELECT id, nombre, correo, control, carrera, rol FROM usuarios WHERE id = ?', id);
  if (!usuario) throw new Error('No se encontró el usuario.');
  return usuario;
}

export async function registrarUsuario(nombre: string, correo: string, contrasena: string, rol: Rol) {
  nombre = nombre.trim();
  correo = correo.trim().toLowerCase();

  if (!nombre || !correo || !contrasena.trim()) throw new Error('Completa los tres campos.');
  if (rol !== 'Usuario' && rol !== 'Vendedor') throw new Error('Elige Usuario o Vendedor.');
  if (truncates(contrasena)) throw new Error('La contraseña es demasiado larga.');
  const clave = await hash(contrasena, 10);
  const resultado = db.runSync(`INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?) ON CONFLICT(correo) DO NOTHING`, nombre, correo, clave, rol);
  if (resultado.changes === 0) throw new Error('Ese correo ya está registrado.');
}

export async function iniciarSesion(correo: string, contrasena: string) {
  const cuenta = db.getFirstSync<{ id: number; contrasena: string }>('SELECT id, contrasena FROM usuarios WHERE correo = ?', correo.trim().toLowerCase());
  if (!cuenta || truncates(contrasena) || !(await compare(contrasena, cuenta.contrasena))) {
    throw new Error('Correo o contraseña incorrectos.');
  }
  return obtenerUsuario(cuenta.id);
}

export function guardarPerfil(id: number, nombre: string, correo: string, control: string, carrera: string) {
  nombre = nombre.trim();
  correo = correo.trim().toLowerCase();
  if (!nombre || !correo) throw new Error('Completa tu nombre y correo.');
  const repetido = db.getFirstSync('SELECT id FROM usuarios WHERE correo = ? AND id != ?', correo, id);
  if (repetido) throw new Error('Ese correo ya está registrado.');
  db.runSync('UPDATE usuarios SET nombre = ?, correo = ?, control = ?, carrera = ? WHERE id = ?',nombre, correo, control.trim(), carrera.trim(), id);
  return obtenerUsuario(id);
}

export function consultarProductos() {
  // JOIN para Unir cada Producto con su vendedor.
  return db.getAllSync<Producto>(
    `SELECT productos.*, usuarios.nombre AS vendedor FROM productos JOIN usuarios ON productos.vendedor_id = usuarios.id ORDER BY productos.id DESC`
  );
}

export function consultarVendedores() {
  return db.getAllSync<{ id: number; nombre: string }>(
    "SELECT id, nombre FROM usuarios WHERE rol IN ('Vendedor', 'Administrador') ORDER BY nombre"
  );
}

function revisarPermiso(usuarioId: number, productoId?: number) {
  const usuario = obtenerUsuario(usuarioId);
  if (usuario.rol === 'Usuario') throw new Error('Tu cuenta solo puede consultar productos.');
  if (productoId !== undefined) {
    const producto = db.getFirstSync<Producto>('SELECT * FROM productos WHERE id = ?', productoId);
    if (!producto) throw new Error('El producto ya no existe.');
    if (usuario.rol !== 'Administrador' && producto.vendedor_id !== usuarioId) {
      throw new Error('Solo puedes modificar tus propios productos.');
    }
  }
}

export function guardarProducto(usuarioId: number, nombre: string, categoria: string, precio: number, descripcion: string, tiempo: string, imagen: string | null, id?: number) {
  revisarPermiso(usuarioId, id);
  if (!nombre.trim() || !Number.isFinite(precio) || precio < 0) {
    throw new Error('Escribe un nombre y un precio válido.');
  }
  if (!categorias.slice(1).includes(categoria)) throw new Error('Elige una categoría.');
  // Copiamos la foto al guardar, porque la galería entrega un archivo temporal.
  let copia: File | null = null;
  if (imagen?.startsWith('file://') || imagen?.startsWith('content://')) {
    const original = new File(imagen);
    copia = new File(Paths.document, 'producto-' + randomUUID() + original.extension);
    original.copySync(copia);
    imagen = copia.name;
  }
  try {
    if (id === undefined) {
      db.runSync(`INSERT INTO productos (nombre, categoria, precio, descripcion, tiempo, imagen, vendedor_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)`, nombre.trim(), categoria, precio, descripcion.trim(), tiempo.trim(), imagen, usuarioId);
    } else {
      db.runSync(`UPDATE productos SET nombre = ?, categoria = ?, precio = ?, descripcion = ?, tiempo = ?, imagen = ?
        WHERE id = ?`, nombre.trim(), categoria, precio, descripcion.trim(), tiempo.trim(), imagen, id);
    }
  } catch (error) {
    // Si SQLite falla, quitamos solamente la copia que acabamos de crear.
    if (copia?.exists) copia.delete();
    throw error;
  }
}

export function eliminarProducto(usuarioId: number, productoId: number) {
  revisarPermiso(usuarioId, productoId);
  db.runSync('DELETE FROM productos WHERE id = ?', productoId);
}

// export function eliminarProducto(usuarioId: number, productoId: number) {
//   revisarPermiso(usuarioId, productoId);
//   // Los mensajes y conversaciones dependen del producto.
//   db.withTransactionSync(() => {
//     db.runSync('DELETE FROM mensajes WHERE conversacion_id IN (SELECT id FROM conversaciones WHERE producto_id = ?)', productoId);
//     db.runSync('DELETE FROM conversaciones WHERE producto_id = ?', productoId);
//     db.runSync('DELETE FROM productos WHERE id = ?', productoId);
//   });
// }

export function abrirConversacion(clienteId: number, vendedorId: number, productoId: number) {
  if (clienteId === vendedorId) throw new Error('No puedes enviarte un mensaje a ti mismo.');
  const producto = db.getFirstSync<{ vendedor_id: number }>('SELECT vendedor_id FROM productos WHERE id = ?', productoId);
  if (!producto || producto.vendedor_id !== vendedorId) throw new Error('No se encontró el producto.');

  const conversacion = db.getFirstSync<{ id: number }>('SELECT id FROM conversaciones WHERE cliente_id = ? AND producto_id = ?', clienteId, productoId);
  if (conversacion) return conversacion.id;

  const nueva = db.runSync('INSERT INTO conversaciones (cliente_id, vendedor_id, producto_id) VALUES (?, ?, ?)', clienteId, vendedorId, productoId);
  return nueva.lastInsertRowId;
}

export function consultarConversaciones(usuarioId: number) {
  const conversaciones = db.getAllSync<Omit<Conversacion, 'ultimo_mensaje'>>(`
    SELECT conversaciones.id,
      CASE WHEN conversaciones.cliente_id = ? THEN vendedores.id ELSE clientes.id END AS contacto_id,
      CASE WHEN conversaciones.cliente_id = ? THEN vendedores.nombre ELSE clientes.nombre END AS contacto,
      productos.nombre AS producto
    FROM conversaciones
    JOIN usuarios AS clientes ON clientes.id = conversaciones.cliente_id
    JOIN usuarios AS vendedores ON vendedores.id = conversaciones.vendedor_id
    JOIN productos ON productos.id = conversaciones.producto_id
    WHERE conversaciones.cliente_id = ? OR conversaciones.vendedor_id = ?
    ORDER BY conversaciones.id DESC`, usuarioId, usuarioId, usuarioId, usuarioId);

  return conversaciones.map(conversacion => {
    const ultimo = db.getFirstSync<{ texto: string }>(
      'SELECT texto FROM mensajes WHERE conversacion_id = ? ORDER BY id DESC LIMIT 1', conversacion.id);
    return { ...conversacion, ultimo_mensaje: ultimo?.texto ?? 'Sin mensajes' };
  });
}

export function consultarConversacion(id: number, usuarioId: number) {
  const conversacion = consultarConversaciones(usuarioId).find(item => item.id === id);
  if (!conversacion) throw new Error('No se encontró la conversación.');
  return conversacion;
}

export function consultarMensajes(conversacionId: number) {
  return db.getAllSync<Mensaje>(
    'SELECT * FROM mensajes WHERE conversacion_id = ? ORDER BY id', conversacionId);
}

export function enviarMensaje(conversacionId: number, usuarioId: number, texto: string) {
  texto = texto.trim();
  if (texto === '') throw new Error('Escribe un mensaje.');
  const conversacion = db.getFirstSync<{ id: number }>(`
    SELECT id FROM conversaciones WHERE id = ? AND (cliente_id = ? OR vendedor_id = ?)`, conversacionId, usuarioId, usuarioId);
  if (!conversacion) throw new Error('No puedes enviar mensajes en esta conversación.');
  db.runSync('INSERT INTO mensajes (conversacion_id, usuario_id, texto) VALUES (?, ?, ?)',
    conversacionId, usuarioId, texto);
}
