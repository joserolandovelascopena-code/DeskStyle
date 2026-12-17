import { request_store } from "./repositories/request.store.js";
import { crearProductDestac, crearCategsEnlaces } from "./utils/crearHTML.js";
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
    } catch {
      console.error(error);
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
