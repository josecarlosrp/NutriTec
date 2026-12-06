import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import React, { useEffect, useState } from 'react';
import Login from './pantallas/Login';
import Registro from './pantallas/Registro';
import MenuPrincipal from './pantallas/MenuPrincipal';
import Perfil from './pantallas/Perfil';
import Mensajes from './pantallas/Mensajes';
import Chat from './pantallas/Chat';

import * as baseDatos from './datos/baseDatos';
import { Producto, Rol, Usuario } from './datos/baseDatos';

export default function App() {
  // Pantallas
  const [pantalla, setPantalla] = useState<'login' | 'registro' | 'menu' | 'perfil' | 'mensajes' | 'chat'>('login');

  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [conversacionId, setConversacionId] = useState<number | null>(null);
  const [baseLista, setBaseLista] = useState(false);
  const [errorInicio, setErrorInicio] = useState('');
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    baseDatos.iniciarBaseDatos().then(() => setBaseLista(true)).catch(() => {
      setErrorInicio('No se pudo abrir la base de datos. Cierra y vuelve a abrir la app.');
    });
  }, []);

  async function registrarUsuario(nombre: string, correo: string, contrasena: string, rol: Rol) {
    if (procesando) return;
    setProcesando(true);
    try {
      await baseDatos.registrarUsuario(nombre, correo, contrasena, rol);
      setPantalla('login');
      Alert.alert('Registro exitoso', 'Ya puedes iniciar sesión.');
    } catch (error) {
      Alert.alert('Registro', error instanceof Error ? error.message : 'Intenta de nuevo.');
    } finally {
      setProcesando(false);
    }
  }
  
  // Verificar que exista ese usuario
  async function iniciarSesion(correo: string, contrasena: string) {
    if (procesando) return;
    setProcesando(true);
    try {
      const cuenta = await baseDatos.iniciarSesion(correo, contrasena);
      setUsuario(cuenta);
      setPantalla('menu');
    } catch (error) {
      Alert.alert('Inicio de sesión', error instanceof Error ? error.message : 'Intenta de nuevo.');
    } finally {
      setProcesando(false);
    }
  }

  function abrirChat(producto: Producto) {
    if (!usuario) return;
    try {
      const id = baseDatos.abrirConversacion(usuario.id, producto.vendedor_id, producto.id);
      setConversacionId(id);
      setPantalla('chat');
    } catch (error) {
      Alert.alert('No se pudo abrir el chat', error instanceof Error ? error.message : 'Intenta de nuevo.');
    }
  }

  if (!baseLista) {
    return <View style={styles.espera}><Text>{errorInicio || 'Preparando la base de datos...'}</Text></View>;
  }

  // Pantalla de 'login'
  if (pantalla === 'login') {
    return (
      <Login
        irARegistro={() => setPantalla('registro')}
        iniciarSesion={iniciarSesion}
        procesando={procesando}
      />
    );
  }
  // Pantalla es 'registro'
  if (pantalla === 'registro') {
    return (
      <Registro
        registrarUsuario={registrarUsuario}
        irALogin={() => setPantalla('login')}
        procesando={procesando}
      />
    );
  }

  // 3. Pantalla Menu ('menu')
  return (
    <View style={styles.container}>
      {/* Muestra la pantalla */}
      <View style={styles.contenido}>
        {pantalla === 'menu' && usuario && <MenuPrincipal usuario={usuario} abrirChat={abrirChat} />}
        {pantalla === 'perfil' && usuario && <Perfil usuario={usuario} alGuardar={setUsuario} />}
        {pantalla === 'mensajes' && usuario && <Mensajes usuario={usuario}
          alAbrirChat={id => { setConversacionId(id); setPantalla('chat'); }} />}
        {pantalla === 'chat' && usuario && conversacionId !== null && <Chat usuario={usuario}
          conversacionId={conversacionId} alVolver={() => setPantalla('mensajes')} />}
      </View>
      
      {/* Menu de bajo */}
      <View style={styles.barraNavegacion}>
        <TouchableOpacity style={styles.botonNav} onPress={() => setPantalla('menu')}>
          <Text style={styles.textoNav}>Casa</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botonNav} onPress={() => setPantalla('mensajes')}>
          <Text style={styles.textoNav}>Mensajes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botonNav} onPress={() => { setUsuario(null); setPantalla('login'); }}>
          <Text style={styles.textoNav}>Cerrar sesión</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botonNav} onPress={() => setPantalla('perfil')}>
          <Text style={styles.textoNav}>perfil</Text>
        </TouchableOpacity>
      </View>
    </View>

  );
}

const styles = StyleSheet.create({
  espera: { flex: 1, justifyContent: 'center', padding: 24 },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contenido: {
    flex: 1,
  },
  barraNavegacion: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  botonNav: {
    alignItems: 'center',
  },
  textoNav: {
    padding: 10,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
});
