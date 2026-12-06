import React, {useState} from "react";
import { StyleSheet, Text, TextInput, View, ScrollView, Alert, TouchableOpacity, Image, Modal } from "react-native";
import { categorias } from './datosProductos';
import { imagenProducto } from '../datos/imagenProducto';
import { consultarProductos, consultarVendedores, eliminarProducto, Producto, Usuario } from '../datos/baseDatos';
import ProductoFormulario from './ProductoFormulario';

export default function MenuPrincipal({ usuario, abrirChat }: {
  usuario: Usuario;
  abrirChat: (producto: Producto) => void;
}) {
  const [productos, setProductos] = useState(consultarProductos);
  const [vendedores] = useState(consultarVendedores);
  const [misProductos, setMisProductos] = useState(false);
  const [formulario, setFormulario] = useState(false);
  const [productoEditar, setProductoEditar] = useState<Producto | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todos');
  const [vendedor, setVendedor] = useState(0);

  const [idSeleccionado, setIdSeleccionado] = useState<number | null>(null);

  // Comenzamos con todos los productos.
  let productosVisibles = productos;
  if (misProductos) {
    productosVisibles = productosVisibles.filter(producto => producto.vendedor_id === usuario.id);
  }

  // Filtramos por categoría.
  if (categoria !== 'Todos') {
    productosVisibles = productosVisibles.filter(
      producto => producto.categoria === categoria
    );
  }

  // Filtramos por vendedor.
  if (vendedor !== 0) {
    productosVisibles = productosVisibles.filter(
      producto => producto.vendedor_id === vendedor
    );
  }

  // Buscamos por nombre del producto o del vendedor.
  const textoBuscado = busqueda.trim().toLowerCase();

  if (textoBuscado !== '') {
    productosVisibles = productosVisibles.filter(producto => {
      const nombre = producto.nombre.toLowerCase();
      const nombreVendedor = producto.vendedor.toLowerCase();

      return nombre.includes(textoBuscado) ||
        nombreVendedor.includes(textoBuscado);
    });
  }

  const productoSeleccionado = productos.find(
    producto => producto.id === idSeleccionado
  );

  function limpiarFiltros() {
    setBusqueda('');
    setCategoria('Todos');
    setVendedor(0);
    setMisProductos(false);
  }

  function elegirVendedor(id: number) {
    setVendedor(id);
    setMisProductos(false);
    setCategoria('Todos');
    setBusqueda('');
  }

  function abrirDetalle(id: number) {
    setIdSeleccionado(id);
  }

  function cerrarDetalle() {
    setIdSeleccionado(null);
  }

  function abrirFormulario(producto: Producto | null) {
    cerrarDetalle();
    setProductoEditar(producto);
    setFormulario(true);
  }

  function actualizarCatalogo() {
    setProductos(consultarProductos());
    limpiarFiltros();
    setFormulario(false);
  }

  function confirmarEliminar(producto: Producto) {
    Alert.alert('Eliminar producto', '¿Quieres eliminar ' + producto.nombre + '?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => {
        try {
          eliminarProducto(usuario.id, producto.id);
          cerrarDetalle();
          actualizarCatalogo();
        } catch (error) {
          Alert.alert('No se pudo eliminar', error instanceof Error ? error.message : 'Intenta de nuevo.');
        }
      } },
    ]);
  }

  if (formulario) {
    return <ProductoFormulario usuario={usuario} producto={productoEditar}
      alGuardar={actualizarCatalogo} alCancelar={() => setFormulario(false)} />;
  }

  return (
    <View style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <View style={styles.encabezado}>
          <Text style={styles.nombreApp}>NutriiTec</Text>
          <Text style={styles.subtitulo}>¿Qué vas a comer hoy?</Text>
          <Text style={styles.subtitulo}>{usuario.nombre} · {usuario.rol === 'Usuario' ? 'Usuario normal' : usuario.rol}</Text>

          <TextInput
            style={styles.buscador}
            placeholder="Buscar producto o vendedor"
            placeholderTextColor="#bcbcbc"
            value={busqueda}
            onChangeText={setBusqueda}
            autoCapitalize="none"
            accessibilityLabel="Buscar producto o vendedor"
          />
        </View>

        <View style={styles.contenido}>
          {usuario.rol !== 'Usuario' && (
            <View style={styles.filaTitulo}>
              <TouchableOpacity onPress={() => abrirFormulario(null)}><Text style={styles.enlace}>+ Añadir producto</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => { limpiarFiltros(); setMisProductos(true); }}>
                <Text style={styles.enlace}>{misProductos ? 'Mis productos' : 'Mis productos'}</Text>
              </TouchableOpacity>
            </View>
          )}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {categorias.map((item) => (
              <TouchableOpacity key={item} style={[styles.filtro, categoria === item && styles.filtroActivo]} onPress={() => setCategoria(item)}>
                <Text style={[styles.textoFiltro, categoria === item && styles.textoActivo]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.tituloSeccion}>Vendedores</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {[{ id: 0, nombre: 'Todos' }, ...vendedores].map((item) => (
              <TouchableOpacity key={item.id} style={[styles.filtro, vendedor === item.id && styles.filtroActivo]}
                onPress={() => elegirVendedor(item.id)}
              >
                <Text style={[styles.textoFiltro, vendedor === item.id && styles.textoActivo]}>
                  {item.nombre}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.filaTitulo}>
            <Text style={styles.tituloSeccion}>Productos</Text>
          </View>

          {productosVisibles.length === 0 && (
            <Text style={styles.sinResultados}>
              No encontramos productos con esos filtros.
              Puedes tocar Ver todos para empezar de nuevo.
            </Text>
          )}

          <View style={styles.catalogo}>
            {productosVisibles.map((producto) => (
              <TouchableOpacity
                key={producto.id}
                style={styles.tarjeta}
                onPress={() => abrirDetalle(producto.id)}
              >
                {producto.imagen && (
                  <Image
                    source={imagenProducto(producto.imagen)}
                    style={styles.fotoTarjeta}
                    resizeMode="cover"
                  />
                )}

                <View style={styles.datosTarjeta}>
                  <Text style={styles.nombreProducto}>
                    {producto.nombre}
                  </Text>

                  <Text style={styles.textoSecundario}>
                    {producto.vendedor}
                  </Text>

                  <Text style={styles.precio}>
                    ${producto.precio.toFixed(2)}
                  </Text>

                  <Text style={styles.enlace}>Ver detalle</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {productoSeleccionado && (
        <Modal visible={true} transparent={true} animationType="slide" onRequestClose={cerrarDetalle}>
          <View style={styles.fondoDetalle}>
            <View style={styles.panelDetalle}>
              <ScrollView>
                {productoSeleccionado.imagen && (
                  <Image source={imagenProducto(productoSeleccionado.imagen)} style={styles.fotoDetalle} resizeMode="cover"/>
                )}

                <Text style={styles.tituloDetalle}>{productoSeleccionado.nombre}</Text>
                <Text style={styles.textoSecundario}>Vendedor: {productoSeleccionado.vendedor}</Text>
                <Text style={styles.descripcion}>{productoSeleccionado.descripcion}</Text>
                <Text style={styles.precio}>${productoSeleccionado.precio.toFixed(2)}</Text>
                <Text style={styles.descripcion}>Tiempo estimado: {productoSeleccionado.tiempo}</Text>

                {(usuario.rol === 'Administrador' ||
                  (usuario.rol === 'Vendedor' && productoSeleccionado.vendedor_id === usuario.id)) && (
                  <View style={styles.filaTitulo}>
                    <TouchableOpacity onPress={() => abrirFormulario(productoSeleccionado)}><Text style={styles.enlace}>Editar producto</Text></TouchableOpacity>
                    <TouchableOpacity onPress={() => confirmarEliminar(productoSeleccionado)}><Text style={styles.enlace}>Eliminar producto</Text></TouchableOpacity>
                  </View>
                )}

                {usuario.id !== productoSeleccionado.vendedor_id && (
                  <TouchableOpacity
                    style={styles.botonMensaje}
                    onPress={() => abrirChat(productoSeleccionado)}
                  >
                    <Text style={styles.textoActivo}>Enviar mensaje</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>

              <TouchableOpacity style={styles.botonCerrar} onPress={cerrarDetalle}>
                <Text>Cerrar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  encabezado: {
    backgroundColor: '#202522',
    padding: 20,
    paddingTop: 45,
    paddingBottom: 28,
  },
  nombreApp: {
    color: '#fff',
    fontSize: 26,
    fontWeight: 'bold',
  },
  subtitulo: {
    color: '#d0d7d1',
    marginTop: 6,
    marginBottom: 18,
  },
  buscador: {
    backgroundColor: '#333b35',
    color: '#fff',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  contenido: {
    padding: 16,
  },
  filtro: {
    backgroundColor: '#e8ece8',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    marginRight: 8,
  },
  filtroActivo: {
    backgroundColor: '#2e7d32',
  },
  textoFiltro: {
    color: '#313b32',
  },
  textoActivo: {
    color: '#fff',
    fontWeight: 'bold',
  },
  tituloSeccion: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#202522',
    marginVertical: 16,
  },
  filaTitulo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catalogo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tarjeta: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 14,
    marginBottom: 16,
    overflow: 'hidden',
  },
  fotoTarjeta: {
    width: '100%',
    height: 120,
  },
  datosTarjeta: {
    padding: 12,
  },
  nombreProducto: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#202522',
    marginBottom: 6,
  },
  textoSecundario: {
    fontSize: 13,
    color: '#606960',
  },
  precio: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginVertical: 10,
  },
  enlace: {
    color: '#2e7d32',
    paddingVertical: 8,
  },
  sinResultados: {
    color: '#606960',
    paddingVertical: 20,
    lineHeight: 22,
  },
  fondoDetalle: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  panelDetalle: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 30,
    maxHeight: '85%',
  },
  fotoDetalle: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  tituloDetalle: {
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  descripcion: {
    color: '#444',
    marginTop: 12,
    lineHeight: 22,
  },
  botonMensaje: {
    backgroundColor: '#2e7d32',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },
  botonCerrar: {
    alignItems: 'center',
    padding: 14,
    marginTop: 8,
  },
});
