// Variables
const carrito = document.querySelector('#carrito');
const contenedorCarrito = document.querySelector('#listaCarrito tbody');
const vaciarCarritoBtn = document.querySelector('#vaciar-carrito');
const listaProductos = document.querySelector('#lista-productos');
const btnFinalizar = document.querySelector('#finalizar-compra');
const buscador = document.getElementById("buscador");

let articulosCarrito = [];
let productos = []; 



inicializarApp();
function inicializarApp() {
  // cuando agregamos un producto presionaando "Agregar al Carrito"
  listaProductos.addEventListener('click', agregarProducto)

  // Eliminar articulos del carrito
  carrito.addEventListener('click', eliminarArticulo);

  // Muestra los articulos de Local Storage
  document.addEventListener('DOMContentLoaded', () => {
    articulosCarrito = JSON.parse(localStorage.getItem('carrito')) || [];
    carritoHTML();
    cargarProductos();
  });

  // Vaciar carrito
  vaciarCarritoBtn.addEventListener('click', () => {

  if (articulosCarrito.length === 0) {
    Swal.fire({
      title: 'El carrito ya está vacío',
      icon: 'info',
      timer: 1500,
      showConfirmButton: false
    });
    return;
  }

  Swal.fire({
    title: '¿Vaciar carrito?',
    text: 'Se eliminarán todos los productos',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, vaciar',
    cancelButtonText: 'Cancelar'
  }).then((result) => {

    if (result.isConfirmed) {
      articulosCarrito = [];
      limpiarHTML();
      localStorage.removeItem('carrito');

      Swal.fire({
        title: 'Carrito vacío',
        text: 'El carrito fue vaciado correctamente',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      });
    }
  });
});

  // Finalizar Compra
  btnFinalizar.addEventListener('click', finalizarCompra);

}

// Muestra la tbody en el HTML
document.addEventListener('DOMContentLoaded', () => {
  const btnCarrito = document.getElementById('btnCarrito');
  const carrito = document.getElementById('carrito');

  btnCarrito.addEventListener('click', (e) => {
    e.preventDefault();
    carrito.classList.toggle('mostrar');
  });
});


// Funciones
function cargarProductos() {
  fetch('../productos.json')
  .then(response => response.json())
  .then(data => {
    productos = data;
    renderizarProductos(productos);
  })
  .catch(error => console.error(error));
}

buscador.addEventListener("input", () => {
  const texto = buscador.value.toLowerCase();

  const productosFiltrados = productos.filter(producto =>
    producto.nombre.toLowerCase().includes(texto)
  );

  renderizarProductos(productosFiltrados);
});


function renderizarProductos(productos) {
  const contenedor = document.querySelector('#lista-productos');
  contenedor.innerHTML = '';

  productos.forEach(producto => {
    const div = document.createElement('div');
    div.classList.add('producto');

    div.innerHTML = `
      <img 
        class="producto__imagen" 
        src="${producto.imagen}" 
        alt="${producto.nombre}"
      >

      <div class="producto__info">
        <h3 class="producto__nombre">${producto.nombre}</h3>
        <p class="producto__precio">$${producto.precio}</p>
        <button 
          class="producto__boton" 
          data-id="${producto.id}">
          Agregar al Carrito
        </button>
      </div>
    `;

    contenedor.appendChild(div);
  });
}

  // Agregar Producto al Carrito
function agregarProducto(e) {
  if(e.target.classList.contains('producto__boton')) {
    const productoSeleccionado = e.target.parentElement.parentElement;

    const nombreProducto = productoSeleccionado.querySelector('h3').textContent;

    leerDatosProducto(productoSeleccionado);

    Swal.fire({
      title: 'Producto agregado correctamente',
      text: `${nombreProducto} se agregó al carrito`,
      icon: 'success',
      timer: 1800,
      showConfirmButton: false,
      position: 'center',
      toast: true
    });
  }
}

// Elimina un articulo del carrito
function eliminarArticulo(e) {
  if (e.target.classList.contains('eliminar-producto')) {
    const productoId = e.target.getAttribute('data-id');

    articulosCarrito = articulosCarrito.map(producto => {
      if (producto.id === productoId) {
        if (producto.cantidad > 1) {
          producto.cantidad--;
        } else {
          producto.eliminar = true; 
        }
      }
      return producto;
    });

    articulosCarrito = articulosCarrito.filter(producto => !producto.eliminar);

    carritoHTML();
  }
}


// Extrae el HTML del producto al que le dimos click
function leerDatosProducto(producto) {


// Crea un objeto con el contenido del producto actual
  const infoProducto = {
    imagen: producto.querySelector('img').src,
    nombre: producto.querySelector('h3').textContent,
    precio: producto.querySelector('p').textContent,
    id: producto.querySelector('button').getAttribute('data-id'),
    cantidad: 1
  }

  // Revisa si un articulo ya existe en el carrito
  const existe = articulosCarrito.some( producto => producto.id === infoProducto.id );
  if(existe) {
    // Actuliza la cantidad
    const productos = articulosCarrito.map( producto => {
      if(producto.id === infoProducto.id) {
        producto.cantidad++;
        return producto; 
      } else {
        return producto; 
      }
    });
    articulosCarrito = [...productos];
  } else {
    // Agrega elementos al arreglo de carrito
    articulosCarrito = [...articulosCarrito, infoProducto];
  }

  carritoHTML();
}


// Muestra el carrito de compras en el HTML
function carritoHTML() {

  // Limpiar el HTML
  limpiarHTML(); 

  // Recorre el carrito y genera el HTML
  articulosCarrito.forEach( producto => {
    const { imagen, nombre, precio, cantidad, id } = producto;
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>
            <img src="${imagen}" width="60">
        </td>
        <td>${nombre}</td>
        <td>${precio}</td>
        <td>${cantidad}</td>
        <td class="table">
          <a href="#" class="eliminar-producto" data-id="${id}"> X </a>
        </td>
    `;

    // Agrega el HTML del carrito en el tbody
    contenedorCarrito.appendChild(row);
  });


    // Agrega el carrito de compras al storage
    sincronizarStorage();
}

function sincronizarStorage() {
  localStorage.setItem('carrito', JSON.stringify(articulosCarrito));
}

// Elimina los productos del tbody
function limpiarHTML() {
  while(contenedorCarrito.firstChild) {
    contenedorCarrito.removeChild(contenedorCarrito.firstChild);
  }
}

function finalizarCompra() {

  // Si el carrito está vacío
  if (articulosCarrito.length === 0) {
    Swal.fire({
      title: 'Carrito vacío',
      text: 'Agregá al menos un producto para continuar',
      icon: 'warning',
      confirmButtonText: 'Ok'
    });
    return;
  }

  // Calcular total
  let total = 0;

  articulosCarrito.forEach(producto => {
    const precioNumerico = parseFloat(producto.precio.replace('$', ''));
    total += precioNumerico * producto.cantidad;
  });

  // SweetAlert de confirmación
  Swal.fire({
    title: '¿Finalizar compra?',
    text: `Total a pagar: $${total}`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Sí, comprar',
    cancelButtonText: 'Cancelar'
  }).then((result) => {

    // Si confirma la compra
    if (result.isConfirmed) {
      Swal.fire({
        title: '¡Compra realizada!',
        text: 'Gracias por tu compra!',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });

      // Vaciar carrito
      articulosCarrito = [];
      limpiarHTML();
      localStorage.removeItem('carrito');
    }
  });
}




