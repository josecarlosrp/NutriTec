import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { guardarPerfil, Usuario } from '../datos/baseDatos';

interface Props {
  usuario: Usuario;
  alGuardar: (usuario: Usuario) => void;
}

export default function Perfil({ usuario, alGuardar }: Props) {
  const [editando, setEditando] = useState(false);
  const [nombre, setNombre] = useState(usuario.nombre);
  const [correo, setCorreo] = useState(usuario.correo);
  const [control, setControl] = useState(usuario.control);
  const [carrera, setCarrera] = useState(usuario.carrera);

  function guardar() {
    try {
      const actualizado = guardarPerfil(usuario.id, nombre, correo, control, carrera);
      alGuardar(actualizado);
      setNombre(actualizado.nombre);
      setCorreo(actualizado.correo);
      setControl(actualizado.control);
      setCarrera(actualizado.carrera);
      setEditando(false);
      Alert.alert('Perfil actualizado');
    } catch (error) {
      Alert.alert('No se pudo guardar', error instanceof Error ? error.message : 'Intenta de nuevo.');
    }
  }

  function cancelar() {
    setNombre(usuario.nombre);
    setCorreo(usuario.correo);
    setControl(usuario.control);
    setCarrera(usuario.carrera);
    setEditando(false);
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.tituloSeccion}>Mi Perfil</Text>

      {/* Foto de perfil */}
      <View style={styles.avatarContainer}>
        <View style={styles.avatarCírculo}>
        </View>
        <Text style={styles.rol}>{usuario.rol === 'Usuario' ? 'Usuario normal' : usuario.rol}</Text>
      </View>

      {/* Bloque de Información */}
      <View style={styles.infoContenedor}>
        <View style={styles.campo}>
          <Text style={styles.label}>Nombre Completo:</Text>
          <TextInput style={styles.valor} value={nombre} onChangeText={setNombre} editable={editando} />
        </View>

        <View style={styles.campo}>
          <Text style={styles.label}>Número de Control:</Text>
          <TextInput style={styles.valor} value={control} onChangeText={setControl} editable={editando} placeholder="Sin registrar" />
        </View>

        <View style={styles.campo}>
          <Text style={styles.label}>Carrera:</Text>
          <TextInput style={styles.valor} value={carrera} onChangeText={setCarrera} editable={editando} placeholder="Sin registrar" />
        </View>

        <View style={styles.campo}>
          <Text style={styles.label}>Correo Electrónico:</Text>
          <TextInput style={styles.valor} value={correo} onChangeText={setCorreo} editable={editando} autoCapitalize="none" keyboardType="email-address" />
        </View>
      </View>

      <TouchableOpacity style={styles.botonEditar} onPress={editando ? guardar : () => setEditando(true)}>
        <Text style={styles.textoBoton}>{editando ? 'Guardar cambios' : 'Editar información'}</Text>
      </TouchableOpacity>
      {editando && <TouchableOpacity style={styles.cancelar} onPress={cancelar}><Text>Cancelar</Text></TouchableOpacity>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    padding: 24,
    paddingTop: 50,
    paddingBottom: 60,
  },
  tituloSeccion: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 25,
  },
  avatarCírculo: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#100F1F',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarTexto: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
  },
  rol: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  infoContenedor: {
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#eee',
    marginBottom: 25,
  },
  campo: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    color: '#888',
    fontWeight: 'bold',
    marginBottom: 2,
  },
  valor: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    paddingVertical: 8,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  botonEditar: {
    backgroundColor: '#100F1F',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoBoton: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelar: { padding: 16, alignItems: 'center' },
});
