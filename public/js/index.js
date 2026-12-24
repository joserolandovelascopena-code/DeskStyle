import { request_store } from "./repositories/request.store.js";
import {
  crearProductDestac,
  crearCategsEnlaces,
  crearContProductosGuardos,
  rendirizarOpcionesCategorias,
} from "./utils/crearHTML.js";
import { enMemoriaDatosUsuario } from "./eventosInicio.js";
import { obtenerProductosEnMemoria } from "./eventosInicio.js";
import { loader_tienda } from "./utils/utils.js";
import { mostrarToast } from "../../admin/js/utils/toast.js";

const loaderTienda = new loader_tienda(".loaderGoogle");
const loaderPantalla = new loader_tienda(".loaderLayout");
let datosUsuario = [];
const store = {
  async perfiUsuario() {
    try {
      const perfil = await request_store.obtenerPerfil();
      enMemoriaDatosUsuario(perfil);
      datosUsuario = perfil;
    } catch (error) {
      console.error(error);
    }
  },

  async cargarProduDesta() {
    try {
      const productos = await request_store.productDestacados();

      if (!productos) return;

      const esGuardado = await this.determinarGuardadosMegustas();

      crearProductDestac(".productos", productos, esGuardado);
    } catch (error) {
      console.error("Error al cargar productos destacados:", error);
    }
  },

  async cargarCategoriasEnlaces() {
    try {
      const categorias = await request_store.categoriasEnlaces();
      crearCategsEnlaces(".menu_categorias", categorias);
      rendirizarOpcionesCategorias(".despegable_categorias", categorias);
    } catch (error) {
      console.error(error);
    }
  },

  async cargarListaProductos() {
    const productos = await request_store.cargarListaProductos();
    const esGuardado = await this.determinarGuardadosMegustas();

    obtenerProductosEnMemoria(productos, esGuardado);
  },

  async cargarProductosRecomendados(categoria) {
    try {
      const productos = await request_store.productRecomen(categoria, 50);

      if (!productos) return;

      const esGuardado = await this.determinarGuardadosMegustas();

      crearProductDestac(".productos", productos, esGuardado);
    } catch (error) {
      console.error("Error al cargar recomendaciones:", error);
    } finally {
      loaderTienda.ocultarLoader();
      loaderPantalla.ocultarLoader();
    }
  },

  async guardarElProducto(id_producto, id_perfil) {
    if (!id_producto || !id_perfil) {
      return false;
    }

    const objetoGuardado = {
      idProducto: id_producto,
      usuario: id_perfil,
    };

    try {
      await request_store.registrarEnProductosGuardados(objetoGuardado);
      return true;
    } catch (error) {
      console.error("Error al guardar producto.", error);
      return false;
    }
  },

  async obtenerListProductosGuarados() {
    if (!datosUsuario?.id_perfil) {
      mostrarToast(
        "Inicia sesión",
        "Necesitas una cuenta para consultar tus productos guardados.",
        "aviso",
      );

      return false;
    }

    try {
      const lista = await request_store.obtenerProductosGuardados();
      crearContProductosGuardos(".contenidoCentral", lista);
      if (lista.length > 0) {
        return true;
      } else return false;
    } catch (error) {
      console.error("Ocurrió un problema:", error);
      return false;
    }
  },
  async elimGuardado(id) {
    if (!id) return false;

    try {
      await request_store.eliminarDeGuardados(id);

      mostrarToast(
        "Producto eliminado",
        "Se eliminó correctamente de tu lista de guardados.",
        "exito",
        6000,
      );

      return true;
    } catch (error) {
      console.error("Error al eliminar:", error);

      mostrarToast(
        "No se completó la acción",
        error.message || "Ocurrió un error inesperado.",
        "error",
      );

      return false;
    }
  },

  async determinarGuardadosMegustas() {
    try {
      const lista = await request_store.obtenerProductosGuardados();

      return lista.map((p) => p.id_producto);
    } catch (error) {
      console.error("Error al obtener favoritos:", error);
      return [];
    }
  },

  async storeInit() {
    await this.perfiUsuario();

    await Promise.allSettled([
      this.cargarProduDesta(),
      this.cargarCategoriasEnlaces(),
      this.cargarListaProductos(),
    ]);
  },
};

store.storeInit();

export { store };
