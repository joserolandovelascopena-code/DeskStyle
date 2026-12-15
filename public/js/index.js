import { request_store } from "./repositories/request.store.js";
import { crearProductDestac, crearCategsEnlaces } from "./utils/crearHTML.js";
import { enMemoriaDatosUsuario } from "./eventosInicio.js";
import { obtenerProductosEnMemoria } from "./eventosInicio.js";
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
