import { supabase } from "../../../db/supabase.js";

const request_store = {
  async productDestacados() {
    const { data: productos, error: productoError } = await supabase
      .from("productos")
      .select(
        `*,   
    categoria:categorias!inner(id_categoria, nombre),
    detalle:producto_detalle!inner(
      peso, 
      material, 
      largo, 
      alto, 
      ancho, 
      estadoproduct
    )`,
      )
      .eq("producto_detalle.estadoproduct", "activo")
      .order("actualizado", { ascending: false })
      .limit(8);

    if (productoError) {
      throw new Error(productoError.message);
    }

    const listaProductos = productos.map((producto) => {
      const { data } = supabase.storage
        .from("productos")
        .getPublicUrl(producto.url_img_product);

      return {
        ...producto,
        publicUrl: `${data.publicUrl}?v=${producto.actualizado}`,
      };
    });

    return listaProductos;
  },

  async categoriasEnlaces() {
    const { data: categ, error: categError } = await supabase
      .from("categorias")
      .select("id_categoria , nombre, url_image")
      .order("nombre", { ascending: true });

    if (categError) {
      throw new Error(categError.message);
    }

    const listaCategorias = categ.map((categoria) => {
      const { data } = supabase.storage
        .from("categorias")
        .getPublicUrl(categoria.url_image);

      return {
        ...categoria,
        publicUrl: `${data.publicUrl}?v=${categoria.actualizado}`,
      };
    });
    return listaCategorias;
  },
};

export { request_store };
