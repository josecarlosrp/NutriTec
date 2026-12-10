import React, { useState } from 'react';
import { StyleSheet, Text, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { Rol } from '../datos/baseDatos';

interface registroCom {
  irALogin: () => void;
  registrarUsuario: (nombre: string, correo: string, contrasena: string, rol: Rol) => void;
  procesando: boolean;
}

export default function Registro({ irALogin, registrarUsuario, procesando }: registroCom) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [rol, setRol] = useState<Rol>('Usuario');

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.titulo}>Registro</Text>

      <Text>Nombre:</Text>
      <TextInput
        style={styles.input}
        placeholder="Ingresa tu nombre"
        value={nombre}
        onChangeText={setNombre}
      />

      <Text>Correo:</Text>
      <TextInput
        style={styles.input}
        placeholder="Ingresa tu correo"
        autoCapitalize="none"
        keyboardType="email-address"
        value={correo}
        onChangeText={setCorreo}
      />

      <Text>Contraseña:</Text>
      <TextInput
        style={styles.input}
        placeholder="Ingresa tu contraseña"
        value={contrasena}
        onChangeText={setContrasena}
        secureTextEntry
      />

      <Text>Tipo de cuenta:</Text>
      <TouchableOpacity style={styles.input} onPress={() => setRol('Usuario')}>
        <Text>{rol === 'Usuario' ? '●  ' : '○  '} Usuario normal</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.input} onPress={() => setRol('Vendedor')}>
        <Text>{rol === 'Vendedor' ? '●  ' : '○  '} Vendedor</Text>
      </TouchableOpacity>
      <TouchableOpacity disabled={procesando} style={styles.boton} onPress={() => registrarUsuario(nombre, correo, contrasena, rol)}>
        <Text style={styles.textoBoton}>{procesando ? 'Guardando...' : 'Registrarme'}</Text>
      </TouchableOpacity>

      {/* Redirige al Login */}
      <TouchableOpacity disabled={procesando} onPress={irALogin}>
        <Text style={styles.enlace}>¿Ya tienes cuenta? Inicia sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 6,
    marginBottom: 16,
    marginTop: 4,
  },
  boton: {
    backgroundColor: '#0f8a2c',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 16,
  },
  textoBoton: {
    color: '#fff',
    fontWeight: 'bold',
  },
  enlace: {
    color: '#100F1F',
    textAlign: 'center',
  },
});
