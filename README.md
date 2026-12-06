# NutriTec
Proyecto Programación Móvil

## Cómo está organizado

- `App.tsx`: abre la base, cambia de pantalla y recuerda quién inició sesión.
- `datos/baseDatos.ts`: contiene las dos tablas y las funciones para leer y guardar en SQLite.
- `pantallas/Login.tsx` y `Registro.tsx`: capturan los datos de acceso.
- `pantallas/Perfil.tsx`: muestra y modifica nombre, correo, número de control y carrera.
- `pantallas/MenuPrincipal.tsx`: consulta productos, aplica filtros y muestra el detalle.
- `pantallas/ProductoFormulario.tsx`: sirve tanto para añadir como para editar un producto.
- `pantallas/datosProductos.tsx`: contiene los ejemplos iniciales, las categorías y las imágenes disponibles.

El recorrido es: botón de la pantalla → función de baseDatos → SQLite → actualizar pantalla.
En SQL, INSERT añade, SELECT consulta, UPDATE modifica y DELETE elimina.
Los signos `?` reciben los valores del formulario por separado del texto SQL.

## Datos y permisos

La tabla `usuarios` guarda cada cuenta y su rol. La tabla `productos` guarda el
`vendedor_id`, que es el `id` del usuario que publicó el producto.

| Cuenta | Puede hacer |
| --- | --- |
| Usuario normal | Consultar productos y editar su perfil. |
| Vendedor | Lo anterior y añadir, editar o eliminar sus propios productos. |
| Administrador | Lo anterior y editar o eliminar los productos de cualquier vendedor. |

Un producto nuevo pertenece a quien lo publica. Al editarlo se conserva su vendedor.
El registro permite crear usuarios normales y vendedores; el administrador viene como cuenta de prueba.
Las contraseñas se guardan protegidas con bcrypt: `hash` las protege y `compare` comprueba el inicio de sesión.

## Probar en el teléfono

Ejecutar `npx expo start --clear` desde esta carpeta y abrir el proyecto en Expo Go.

Todas estas cuentas de demostración tienen la contraseña `1234`:

| Correo | Rol |
| --- | --- |
| jose@prueba.com | Administrador |
| usuario@prueba.com | Usuario normal |
| salvador@prueba.com | Vendedor |
| alicia@prueba.com | Vendedor |
| ana@prueba.com | Vendedor |
| luis@prueba.com | Vendedor |
| cooperativa@prueba.com | Vendedor |

1. Entrar como Salvador, pulsar Añadir producto y guardar un ejemplo.
2. Abrir su detalle para editarlo o eliminarlo; Mis productos muestra sus publicaciones.
3. Entrar como usuario normal: puede consultar el catálogo, pero no modificarlo.
4. Entrar como administrador para modificar un producto de otro vendedor.
5. En Perfil, pulsar Editar información y después Guardar cambios.
6. Cerrar y abrir la aplicación: los cambios deben seguir guardados. Se vuelve a iniciar sesión.

Esta versión empieza con una base nueva llamada `nutriitec-simple.db`; no importa las cuentas de versiones anteriores.
Los ejemplos se insertan solo la primera vez. Editar `datosProductos.tsx` después no cambia los registros ya guardados.
La base está en el teléfono: otro teléfono tiene sus propios datos y no hay sincronización por internet.
El botón Cargar imagen permite elegir una foto de la galería, verla antes de guardar y quitarla o reemplazarla.
Al guardar el producto, la app copia la foto a su carpeta de documentos y SQLite guarda el nombre del archivo.
El botón Enviar mensaje sigue pendiente.

Revisión del código: `npm run lint` y `npx tsc --noEmit`.
