import { request_store } from "./repositories/request.store.js";
import {
  crearProductDestac,
  crearCategsEnlaces,
  crearContProductosGuardos,
} from "./utils/crearHTML.js";
import { enMemoriaDatosUsuario } from "./eventosInicio.js";
import { obtenerProductosEnMemoria } from "./eventosInicio.js";
import { loader_tienda } from "./utils/utils.js";
import { mostrarToast } from "../../admin/js/utils/toast.js";

const loaderTienda = new loader_tienda(".loaderGoogle");
const loaderPantalla = new loader_tienda(".loaderLayout");

const store = {
  async perfiUsuario() {
    try {
      const perfil = await request_store.obtenerPerfil();
      enMemoriaDatosUsuario(perfil);
    } catch (error) {
      console.error(error);
    }
  },

  async cargarProduDesta() {
    try {
      const productos = await request_store.productDestacados();
      const esGuardado = await this.determinarGuardadosMegustas();

      if (productos && esGuardado) {
        crearProductDestac(".productos", productos, esGuardado);
      }
    } catch (error) {
      console.error(error);
    }
  },

  async cargarCategoriasEnlaces() {
    try {
      const categorias = await request_store.categoriasEnlaces();
      crearCategsEnlaces(".menu_categorias", categorias);
    } catch (error) {
      console.error(error);
    }
  },

  async cargarListaProductos() {
    const productos = await request_store.cargarListaProductos();
    obtenerProductosEnMemoria(productos);
  },

  async cargarProductosRecomendados(categoria) {
    try {
      const productos = await request_store.productRecomen(categoria, 50);
      const esGuardado = await this.determinarGuardadosMegustas();

      if (productos && esGuardado) {
        crearProductDestac(".productos", productos, esGuardado);
      }

      loaderTienda.ocultarLoader();
      loaderPantalla.ocultarLoader();
    } catch (error) {
      console.error(error);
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
    try {
      const lista = await request_store.obtenerProductosGuardados();
      crearContProductosGuardos(".contenidoCentral", lista);
      return true;
    } catch (error) {
      console.error("Ocurrio un problema.", error);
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
    const lista = await request_store.obtenerProductosGuardados();
    let productosDelUsuario = [];

    if (!lista) {
      return false;
    }

    lista.forEach((p) => {
      productosDelUsuario.push(p.id_producto);
    });
    return productosDelUsuario;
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
