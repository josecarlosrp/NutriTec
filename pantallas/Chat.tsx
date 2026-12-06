import { useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { consultarConversacion, consultarMensajes, enviarMensaje, Mensaje, Usuario } from '../datos/baseDatos';

interface Props {
  usuario: Usuario;
  conversacionId: number;
  alVolver: () => void;
}

export default function Chat({ usuario, conversacionId, alVolver }: Props) {
  const [mensajes, setMensajes] = useState<Mensaje[]>(() => consultarMensajes(conversacionId));
  const [texto, setTexto] = useState('');
  const conversacion = consultarConversacion(conversacionId, usuario.id);

  function mandarMensaje() {
    try {
      enviarMensaje(conversacionId, usuario.id, texto);
      setTexto('');
      setMensajes(consultarMensajes(conversacionId));
    } catch (error) {
      Alert.alert('Mensaje', error instanceof Error ? error.message : 'Intenta de nuevo.');
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TouchableOpacity onPress={alVolver}>
        <Text style={styles.volver}>‹ Mensajes</Text>
      </TouchableOpacity>
      <Text style={styles.nombre}>{conversacion.contacto}</Text>
      <Text style={styles.producto}>Sobre: {conversacion.producto}</Text>

      <FlatList
        style={styles.lista}
        data={mensajes}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <View style={[styles.burbuja, item.usuario_id === usuario.id ? styles.mio : styles.otro]}>
            <Text style={item.usuario_id === usuario.id ? styles.textoMio : styles.textoOtro}>{item.texto}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.vacio}>Escribe el primer mensaje.</Text>}
      />

      <View style={styles.filaEnviar}>
        <TextInput
          style={styles.entrada}
          value={texto}
          onChangeText={setTexto}
          placeholder="Escribe un mensaje"
          multiline
        />
        <TouchableOpacity style={styles.boton} onPress={mandarMensaje}>
          <Text style={styles.textoBoton}>Enviar</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16, paddingTop: 24 },
  volver: { color: '#2e7d32', fontSize: 16, marginBottom: 14 },
  nombre: { fontSize: 22, fontWeight: 'bold', color: '#202522' },
  producto: { color: '#606960', marginTop: 4, marginBottom: 16 },
  lista: { flex: 1 },
  burbuja: { maxWidth: '80%', padding: 12, borderRadius: 12, marginVertical: 5 },
  mio: { alignSelf: 'flex-end', backgroundColor: '#2e7d32' },
  otro: { alignSelf: 'flex-start', backgroundColor: '#eeeeee' },
  textoMio: { color: '#fff' },
  textoOtro: { color: '#202522' },
  vacio: { color: '#777', textAlign: 'center', marginTop: 30 },
  filaEnviar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 10 },
  entrada: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, maxHeight: 100 },
  boton: { backgroundColor: '#2e7d32', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12 },
  textoBoton: { color: '#fff', fontWeight: 'bold' },
});
