import { useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { consultarConversaciones, Conversacion, Usuario } from '../datos/baseDatos';

interface Props {
  usuario: Usuario;
  alAbrirChat: (id: number) => void;
}

export default function Mensajes({ usuario, alAbrirChat }: Props) {
  const [conversaciones] = useState<Conversacion[]>(() => consultarConversaciones(usuario.id));

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Mensajes</Text>
      {conversaciones.length === 0 ? (
        <Text style={styles.vacio}>Aún no tienes mensajes. Abre un producto y toca “Enviar mensaje”.</Text>
      ) : (
        <FlatList
          data={conversaciones}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.fila} onPress={() => alAbrirChat(item.id)}>
              <Text style={styles.nombre}>{item.contacto}</Text>
              <Text style={styles.producto}>Producto: {item.producto}</Text>
              <Text style={styles.ultimo}>{item.ultimo_mensaje}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  titulo: { fontSize: 28, fontWeight: 'bold', marginBottom: 18, color: '#202522' },
  fila: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#e5e5e5' },
  nombre: { fontSize: 17, fontWeight: 'bold', color: '#202522' },
  producto: { color: '#606960', marginTop: 4 },
  ultimo: { color: '#555', marginTop: 8 },
  vacio: { color: '#606960', lineHeight: 22, marginTop: 8 },
});
