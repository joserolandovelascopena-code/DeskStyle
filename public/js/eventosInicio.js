import { store } from "./index.js";
import { mostrarToast } from "../../admin/js/utils/toast.js";
import { renderizarProducto, renderizarInicio } from "./utils/crearHTML.js";
import { loader_tienda, volverAlInicio, estadoVacio } from "./utils/utils.js";
import { supabase } from "../../db/supabase.js";
import { logoutUsuario } from "../../db/auth.js";

let id_producto = null;
let precioCarrito = null;
let datosUsuario = null;

let productosEmemoria = [];
const loaderTienda = new loader_tienda(".loaderGoogle");
const loaderPantalla = new loader_tienda(".loaderLayout");

export function obtenerProductosEnMemoria(productos) {
  productosEmemoria = productos;
  console.log("Productos en memoria:", productosEmemoria);
}

const contenidoCentral = document.querySelector(".contenidoCentral");

const btnVolver_vp = document.getElementById("btnVolver_vp");

btnVolver_vp.addEventListener("click", () => {
  const estrunctura = renderizarInicio();
  contenidoCentral.innerHTML = estrunctura;
  store.storeInit();
  btnVolver_vp.classList.remove("mostrar");
});

contenidoCentral.addEventListener("click", (event) => {
  const btnAgregarCarrito = event.target.closest(".btnCarrito");
  const btnGuardarProducto = event.target.closest(".iconoGuardar");

  const btnEliminarGuardado = event.target.closest(".btnElimGuardado");

  if (btnAgregarCarrito) {
    loaderTienda.mostrarLoader();
    loaderPantalla.mostrarLoader();
    const idProducto = btnAgregarCarrito.dataset.id;

    abrirProducto(idProducto);
    btnVolver_vp.classList.add("mostrar");
    document.getElementById("btn_categorias")?.classList.add("ocultar");
    return;
  }

  if (btnGuardarProducto) {
    const idProducto = btnGuardarProducto.dataset.id;

    const guardado = btnGuardarProducto.classList.toggle("fa-solid");
    btnGuardarProducto.classList.toggle("fa-regular", !guardado);
    btnGuardarProducto.classList.toggle("guardado_prod", guardado);

    registrarGuardosProductos(idProducto, btnGuardarProducto);
  }

  if (btnEliminarGuardado) {
    const idGuardado = btnEliminarGuardado.dataset.id;

    const tarjeta = btnEliminarGuardado.closest(".producto_guarado");

    store.elimGuardado(idGuardado).then((eliminado) => {
      if (eliminado && tarjeta) {
        tarjeta.remove();
      }
    });

    return;
  }
});

export function abrirProducto(id_producto) {
  const productos = productosEmemoria;

  if (!id_producto) {
    mostrarToast(
      "Error:",
      "No se proporcionó un ID de producto válido.",
      "error",
    );
    return;
  }

  const productoSeleccionado = productos.find(
    (p) => p.id_producto === parseInt(id_producto),
  );

  if (!productoSeleccionado) {
    return;
  }

  console.log("Producto seleccionado:", productoSeleccionado);

  renderizarProducto(".contenidoCentral", productoSeleccionado);

  // Crear una nueva instancia para el producto seleccionado
  precioCarrito = new CalcularPrecioCarrito(
    "aumentar-cantidad",
    "disminuir-cantidad",
    "vpProducto-cantidad",
    "vpProducto-precioCompra",
    productoSeleccionado.precio,
    productoSeleccionado.stock,
  );

  store.cargarProductosRecomendados(productoSeleccionado.categoria.nombre);

  volverAlInicio();
}

class CalcularPrecioCarrito {
  constructor(btnMas, btnMenos, textoCant_P, total_dinero, precio, inventario) {
    this.precio = Number(precio) || 0;
    this.inventario = Number(inventario) || 0;

    this.cantProduct = this.inventario > 0 ? 1 : 0;

    this.btnMas = document.getElementById(btnMas);
    this.btnMenos = document.getElementById(btnMenos);
    this.textoCant_P = document.getElementById(textoCant_P);
    this.total_dinero = document.getElementById(total_dinero);

    this.inicializar();
  }

  inicializar() {
    if (
      !this.btnMas ||
      !this.btnMenos ||
      !this.textoCant_P ||
      !this.total_dinero
    ) {
      console.error("No se encontraron los elementos del carrito.");
      return;
    }

    this.btnMas.addEventListener("click", () => {
      this.agregarProductos();
    });

    this.btnMenos.addEventListener("click", () => {
      this.quitarProductos();
    });

    this.actualizarInterfaz();
  }

  calcularTotal() {
    return this.precio * this.cantProduct;
  }

  agregarProductos() {
    if (this.cantProduct >= this.inventario) {
      mostrarToast("Inventario:", "No hay más unidades disponibles.", "aviso");
      return;
    }

    this.cantProduct++;
    this.actualizarInterfaz();
  }

  quitarProductos() {
    if (this.cantProduct <= 1) return;

    this.cantProduct--;
    this.actualizarInterfaz();
  }

  actualizarInterfaz() {
    this.textoCant_P.textContent = this.cantProduct;

    this.total_dinero.textContent = `$${this.calcularTotal().toFixed(2)}`;

    this.btnMas.disabled = this.cantProduct >= this.inventario;

    this.btnMenos.disabled = this.cantProduct <= 1;
  }
}

async function registrarGuardosProductos(id_producto, icono) {
  if (!id_producto) {
    mostrarToast(
      "Error:",
      "No se proporcionó un ID de producto válido.",
      "error",
    );
    return;
  }

  if (!datosUsuario?.id_perfil) {
    mostrarToast("Sesión:", "Inicia sesión para guardar productos.", "aviso");
    return;
  }

  const productoSeleccionado = productosEmemoria.find(
    (p) => p.id_producto === Number(id_producto),
  );

  if (!productoSeleccionado) {
    mostrarToast("Error:", "Ocurrió un problema al guardar", "error");
    return;
  }

  const ok = await store.guardarElProducto(
    productoSeleccionado.id_producto,
    datosUsuario.id_perfil,
  );

  if (!ok && icono) {
    // Revertir ícono si falló el guardado en BD
    icono.classList.remove("fa-solid", "guardado_prod");
    icono.classList.add("fa-regular");
  }
}

document
  .getElementById("btnAbrirGuardadosProduct")
  .addEventListener("click", async () => {
    loaderTienda.mostrarLoader();
    loaderPantalla.mostrarLoader();

    btnVolver_vp.classList.add("mostrar");
    document.getElementById("btn_categorias")?.classList.add("ocultar");

    const ok = await store.obtenerListProductosGuarados();

    if (ok || !ok) {
      loaderTienda.ocultarLoader();
      loaderPantalla.ocultarLoader();
      cerrarVentaCT();
    }
  });

const venCuenta = document.querySelector(".ventanaCuenta_Menu");
const nombreUsuario = document.querySelectorAll(".nombre_usuario");
const correoUsuario = document.querySelectorAll(".correo_usuario");
const abrirVentaCuenta = document.getElementById("cuenta_usuario");
const cerrarVentanaCuenta = document.getElementById("cerrar_ventanaCuenta");
const avatarUsuario = document.getElementById("avatar_usuario");

async function configurarFotoPerfil(datosUsuario) {
  const rutaGuardada = String(datosUsuario?.url_img || "").trim();

  let urlFoto = "";

  if (rutaGuardada) {
    if (/^https?:\/\//i.test(rutaGuardada)) {
      urlFoto = rutaGuardada;
    } else {
      urlFoto = supabase.storage.from("usuarios").getPublicUrl(rutaGuardada)
        .data.publicUrl;
    }
  }

  if (!urlFoto) {
    const { data } = await supabase.auth.getSession();

    const metadata = data?.session?.user?.user_metadata || {};

    urlFoto = metadata.avatar_url || metadata.picture || "";
  }

  if (avatarUsuario) {
    if (urlFoto) {
      avatarUsuario.src = urlFoto;
      avatarUsuario.alt = "Foto de perfil";
    } else {
      avatarUsuario.src = "./public/icons/Images_web/sin_foto_perfil.jpg";
    }
  }
}

function enMemoriaDatosUsuario(datos) {
  if (!datos) {
    document.getElementById("btnIniciarSesion").style.display = "flex";
    document.getElementById("btnRegistrarme").style.display = "flex";
    abrirVentaCuenta.style.display = "none";

    return;
  } else {
    abrirVentaCuenta.style.display = "flex";
    document.getElementById("btnIniciarSesion").style.display = "none";
    document.getElementById("btnRegistrarme").style.display = "none";
  }

  datosUsuario = datos;
  console.log(datosUsuario);

  abrirVentaCuenta.style.display = "flex";
  document.getElementById("btnRegistrarme").style.display = "none";

  configurarFotoPerfil(datos);

  nombreUsuario.forEach((elemento) => {
    elemento.textContent = datos.nombre || "Nombre no disponible";
  });

  correoUsuario.forEach((elemento) => {
    elemento.textContent = datos.correo || "Correo no disponible";
  });
}

venCuenta.addEventListener("click", (event) => {
  if (event.target === venCuenta) {
    cerrarVentaCT();
  }
});

abrirVentaCuenta.addEventListener("click", () => {
  abrirVentaCT();
});

cerrarVentanaCuenta.addEventListener("click", () => {
  cerrarVentaCT();
});

function abrirVentaCT() {
  venCuenta.classList.add("mostrar");
}

function cerrarVentaCT() {
  venCuenta.classList.remove("mostrar");
}

const headerFlotante = document.querySelector(".menu_flotante");
let timer;
window.addEventListener("scroll", () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (window.scrollY > 100) {
      headerFlotante.classList.add("show");
    } else if (window.scrollY <= 100) {
      headerFlotante.classList.remove("show");
    }
  });
});

const modalCerrarSesion = document.querySelector(".modalCerrarSesion");
document
  .getElementById("btnAbrirSerrarSesion")
  .addEventListener("click", () => {
    modalCerrarSesion.classList.add("mostrar");
  });

document.getElementById("cacelarCierreSesion").addEventListener("click", () => {
  modalCerrarSesion.classList.remove("mostrar");
});

document
  .getElementById("btnCerrarSesion")
  .addEventListener("click", async () => {
    await logoutUsuario();
  });

enMemoriaDatosUsuario();

export { enMemoriaDatosUsuario };
