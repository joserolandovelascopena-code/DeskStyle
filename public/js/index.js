import { request_store } from "./repositories/request.store.js";
import { crearProductDestac, crearCategsEnlaces } from "./utils/crearHTML.js";

const store = {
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
      console.log(categorias);
    } catch (error) {
      console.error(error);
    }
  },

  async storeInit() {
    this.cargarProduDesta();
    this.cargarCategoriasEnlaces();
  },
};

store.storeInit();

export { store };
