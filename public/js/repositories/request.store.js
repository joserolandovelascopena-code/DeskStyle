import { supabase } from "../../../db/supabase.js";

let id_usuario = null;

const request_store = {
  async obtenerPerfil() {
    const { data: session, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError) {
      console.error("Error al obtener la sesión:", sessionError.message);
      return null;
    }

    const user = session?.session?.user;

    if (!user) {
      console.warn("No hay una sesión activa.");
      return null;
    }

    const { data, error } = await supabase
      .from("perfil")
      .select("*")
      .eq("id_auth", user.id)
      .maybeSingle();

    if (error) {
      console.error("Error al cargar el perfil:", error.message);
      return null;
    }

    if (data) {
      id_usuario = data.id_perfil;
    }

    return data;
  },

  async productDestacados(limit = 12) {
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
      .limit(limit);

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

  async productRecomen(categoria, limit = 10) {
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
      .limit(limit)
      .eq("producto_detalle.estadoproduct", "activo")
      .eq("categorias.nombre", categoria);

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

  async cargarListaProductos() {
    const { data: productos, error: productosError } = await supabase
      .from("productos")
      .select(
        `
    *,
    categoria:categorias!inner(id_categoria, nombre),
    detalle:producto_detalle!inner(
      peso, 
      material, 
      largo, 
      alto, 
      ancho, 
      estadoproduct
    )
    `,
      )
      .eq("producto_detalle.estadoproduct", "activo");

    if (productosError) {
      throw new Error(productosError.message);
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

  async registrarEnProductosGuardados(producto) {
    const { data, error: productoError } = await supabase
      .from("guardado_producto")
      .insert({
        id_perfil: producto.usuario,
        id_producto: producto.idProducto,
      });

    if (productoError) {
      throw new Error(productoError.message);
    }
  },

  async obtenerProductosGuardados() {
    if (!id_usuario) {
      return false;
    }
    const { data: productos, error: productoError } = await supabase
      .from("guardado_producto")
      .select(
        `*,
        producto:productos!inner(
          id_producto,
          nombre,
          precio,
          url_img_product,
          descripcion,
          categoria:categorias(id_categoria, nombre)
        )`,
      )
      .eq("id_perfil", id_usuario);

    if (productoError) {
      throw new Error(productoError.message);
    }

    const listaProductos = productos.map((product) => {
      const { data } = supabase.storage
        .from("productos")
        .getPublicUrl(product.producto.url_img_product);

      return {
        ...product,
        producto: {
          ...product.producto,
          publicUrl: `${data.publicUrl}?v=${product.producto.actualizado || ""}`,
        },
      };
    });

    return listaProductos;
  },

  async eliminarDeGuardados(id) {
    if (!id) return false;

    const { data, error } = await supabase
      .from("guardado_producto")
      .delete()
      .eq("id_guardado", id)
      .select();

    if (error) {
      console.error("Error al eliminar:", error);
      throw new Error(error.message);
    }

    return data?.[0] || null;
  },
};

export { request_store };
