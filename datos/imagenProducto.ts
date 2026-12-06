import { File, Paths } from 'expo-file-system';
import { imagenes } from '../pantallas/datosProductos';

// Los ejemplos usan imágenes incluidas; las fotos nuevas son archivos del teléfono.
export function imagenProducto(imagen: string) {
  if (imagenes[imagen]) return imagenes[imagen];
  if (imagen.startsWith('producto-')) {
    return { uri: new File(Paths.document, imagen).uri };
  }
  return { uri: imagen };
}
