import { useState } from 'react';
import { Alert, Button, Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { guardarProducto, Producto, Usuario } from '../datos/baseDatos';
import { categorias } from './datosProductos';
import * as ImagePicker from 'expo-image-picker';
import { imagenProducto } from '../datos/imagenProducto';

interface Props {
  usuario: Usuario;
  producto: Producto | null;
  alGuardar: () => void;
  alCancelar: () => void;
}

export default function ProductoFormulario({ usuario, producto, alGuardar, alCancelar }: Props) {
  // Si estamos editando, los campos empiezan con los datos del producto.
  const [nombre, setNombre] = useState(producto?.nombre ?? '');
  const [categoria, setCategoria] = useState(producto?.categoria ?? 'Comida');
  const [precio, setPrecio] = useState(producto?.precio.toString() ?? '');
  const [descripcion, setDescripcion] = useState(producto?.descripcion ?? '');
  const [tiempo, setTiempo] = useState(producto?.tiempo ?? '');
  const [imagen, setImagen] = useState<string | null>(producto?.imagen ?? null);
  const [cargandoImagen, setCargandoImagen] = useState(false);

  async function cargarImagen() {
    setCargandoImagen(true);
    try {
      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (!resultado.canceled) setImagen(resultado.assets[0].uri);
    } catch {
      Alert.alert('No se pudo cargar la imagen', 'Intenta elegir otra foto de tu galería.');
    } finally {
      setCargandoImagen(false);
    }
  }

  function guardar() {
    try {
      if (precio.trim() === '') throw new Error('Escribe el precio.');
      guardarProducto(usuario.id, nombre, categoria, Number(precio.replace(',', '.')),
        descripcion, tiempo, imagen, producto?.id);
      alGuardar();
    } catch (error) {
      Alert.alert('No se pudo guardar', error instanceof Error ? error.message : 'Intenta de nuevo.');
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.titulo}>{producto ? 'Editar producto' : 'Añadir producto'}</Text>
      <Text>Vendedor: {producto?.vendedor ?? usuario.nombre}</Text>
      <Text>Nombre</Text>
      <TextInput style={styles.input} value={nombre} onChangeText={setNombre} />
      <Text>Precio</Text>
      <TextInput style={styles.input} value={precio} onChangeText={setPrecio} keyboardType="decimal-pad" />
      <Text>Categoría: {categoria}</Text>
      <View style={styles.opciones}>
        {categorias.slice(1).map(item => (
          <Button key={item} title={item} color={categoria === item ? '#2e7d32' : '#666'} onPress={() => setCategoria(item)} />
        ))}
      </View>
      <Text>Descripción</Text>
      <TextInput style={styles.input} value={descripcion} onChangeText={setDescripcion} multiline />
      <Text>Tiempo estimado (por ejemplo: 5 min)</Text>
      <TextInput style={styles.input} value={tiempo} onChangeText={setTiempo} />
      <Text>Imagen del producto</Text>
      <View style={styles.opciones}>
        <Button title={cargandoImagen ? 'Abriendo galería...' : 'Cargar imagen'} onPress={cargarImagen} disabled={cargandoImagen} />
        {imagen && <Button title="Quitar imagen" onPress={() => setImagen(null)} disabled={cargandoImagen} />}
      </View>
      {imagen && <Image source={imagenProducto(imagen)} style={styles.foto} />}
      <View style={styles.opciones}>
        <Button title="Guardar producto" color="#2e7d32" onPress={guardar} disabled={cargandoImagen} />
        <Button title="Cancelar" color="#666" onPress={alCancelar} disabled={cargandoImagen} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingTop: 50, paddingBottom: 60 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, marginVertical: 8 },
  opciones: { gap: 10, marginVertical: 12 },
  foto: { width: '100%', height: 160, borderRadius: 8 },
});
