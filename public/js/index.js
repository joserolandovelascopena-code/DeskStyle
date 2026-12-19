import { request_store } from "./repositories/request.store.js";
import {
  crearProductDestac,
  crearCategsEnlaces,
  crearContProductosGuardos,
} from "./utils/crearHTML.js";
import { enMemoriaDatosUsuario } from "./eventosInicio.js";
import { obtenerProductosEnMemoria } from "./eventosInicio.js";
import { loader_tienda } from "./utils/utils.js";

const loaderTienda = new loader_tienda(".loaderGoogle");
const loaderPantalla = new loader_tienda(".loaderLayout");

const store = {
  async perfiUsuario() {
    try {
      const perfil = await request_store.obtenerPerfil();
      enMemoriaDatosUsuario(perfil);
      console.log(await request_store.obtenerProductosGuardados());
    } catch (error) {
      console.error(error);
    }
  },

  async cargarProduDesta() {
    try {
      const productos = await request_store.productDestacados();
      crearProductDestac(".productos", productos);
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
      crearProductDestac(".productos", productos);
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

  async storeInit() {
    await Promise.allSettled([
      this.cargarProduDesta(),
      this.cargarCategoriasEnlaces(),
      this.perfiUsuario(),
      this.cargarListaProductos(),
    ]);
  },
};

store.storeInit();

export { store };
