// Lógica interactiva para Carrito, Notificaciones, Filtros y Contacto

let carrito = JSON.parse(localStorage.getItem('pixelverse_carrito')) || [];

const contadorCarrito = document.getElementById('contador-carrito');
const listaCarrito = document.getElementById('lista-carrito');
const totalCarrito = document.getElementById('total-carrito');
const btnVaciar = document.getElementById('btn-vaciar');
const btnCarritoNav = document.querySelector('[data-bs-target="#modalCarrito"]');

// Crear contenedor de notificación flotante (Toast) automáticamente
const toastWrapper = document.createElement('div');
toastWrapper.className = 'toast-container position-fixed bottom-0 end-0 p-3';
toastWrapper.style.zIndex = '1080';
toastWrapper.innerHTML = `
    <div id="toastCarrito" class="toast align-items-center text-white border-0 shadow-lg" role="alert" aria-live="assertive" aria-atomic="true"
         style="background-color: #181818; border-left: 4px solid #20e070 !important; border-radius: 10px;">
        <div class="d-flex align-items-center p-2">
            <div class="toast-body d-flex align-items-center gap-2">
                <i class="bi bi-check-circle-fill fs-5" style="color: #20e070;"></i>
                <div>
                    <strong class="d-block" style="font-size: 0.9rem;">¡Agregado al carrito!</strong>
                    <span id="toast-juego-nombre" class="text-white-50" style="font-size: 0.82rem;"></span>
                </div>
            </div>
            <button type="button" id="btn-toast-ver" class="btn btn-sm fw-bold ms-auto me-2"
                    style="background-color: #107c41; color: #fff; white-space: nowrap;">
                Ver carrito
            </button>
            <button type="button" class="btn-close btn-close-white me-1" data-bs-dismiss="toast" aria-label="Cerrar"></button>
        </div>
    </div>
`;
document.body.appendChild(toastWrapper);

const toastEl = document.getElementById('toastCarrito');
const toastJuegoNombre = document.getElementById('toast-juego-nombre');
const toastBootstrap = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2800 });

document.getElementById('btn-toast-ver').addEventListener('click', () => {
    toastBootstrap.hide();
    const modalEl = document.getElementById('modalCarrito');
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
});

// Agregar botón "Finalizar Compra" al pie del modal si aún no existe
const modalFooter = document.querySelector('#modalCarrito .modal-footer');
if (modalFooter && !document.getElementById('btn-finalizar-compra')) {
    const btnComprar = document.createElement('button');
    btnComprar.type = 'button';
    btnComprar.id = 'btn-finalizar-compra';
    btnComprar.className = 'btn btn-xbox-green';
    btnComprar.innerHTML = '<i class="bi bi-bag-check-fill me-1"></i>Finalizar Compra';
    modalFooter.appendChild(btnComprar);

    btnComprar.addEventListener('click', () => {
        if (carrito.length === 0) return;
        carrito = [];
        guardarYActualizar();
        listaCarrito.innerHTML = `
            <li class="list-group-item text-center py-4">
                <i class="bi bi-patch-check-fill fs-1 d-block mb-2" style="color: #20e070;"></i>
                <strong class="d-block fs-5">¡Pedido confirmado!</strong>
                <span class="text-white-50 small">Gracias por comprar en PixelVerse Games.</span>
            </li>
        `;
        setTimeout(() => {
            const modalEl = document.getElementById('modalCarrito');
            bootstrap.Modal.getOrCreateInstance(modalEl).hide();
            actualizarCarritoUI();
        }, 2000);
    });
}

// 1. Agregar productos al carrito con retroalimentación visual
document.querySelectorAll('.btn-agregar').forEach(boton => {
    boton.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-agregar');
        const nombre = btn.getAttribute('data-nombre');
        const precio = parseFloat(btn.getAttribute('data-precio'));

        // Si el juego ya está en el carrito, aumentar cantidad; si no, agregarlo
        const existente = carrito.find(item => item.nombre === nombre);
        if (existente) {
            existente.cantidad += 1;
        } else {
            carrito.push({ nombre, precio, cantidad: 1 });
        }

        guardarYActualizar();

        // A) Feedback directo en el botón presionado
        if (!btn.dataset.originalHtml) {
            btn.dataset.originalHtml = btn.innerHTML;
        }
        clearTimeout(btn._resetTimer);
        btn.innerHTML = '<i class="bi bi-check-lg me-1"></i> ¡Agregado!';
        btn.classList.add('btn-agregado-ok');

        btn._resetTimer = setTimeout(() => {
            btn.innerHTML = btn.dataset.originalHtml;
            btn.classList.remove('btn-agregado-ok');
        }, 1100);

        // B) Animación de rebote en el botón del carrito de la barra superior
        if (btnCarritoNav) {
            btnCarritoNav.classList.remove('cart-bounce');
            void btnCarritoNav.offsetWidth; // Reiniciar animación
            btnCarritoNav.classList.add('cart-bounce');
        }

        // C) Mostrar notificación flotante abajo a la derecha
        toastJuegoNombre.innerText = nombre;
        toastBootstrap.show();
    });
});

// 2. Guardar en localStorage y actualizar interfaz del carrito
function guardarYActualizar() {
    localStorage.setItem('pixelverse_carrito', JSON.stringify(carrito));
    actualizarCarritoUI();
}

function actualizarCarritoUI() {
    const totalUnidades = carrito.reduce((suma, item) => suma + item.cantidad, 0);
    contadorCarrito.innerText = totalUnidades;
    listaCarrito.innerHTML = '';

    const btnComprar = document.getElementById('btn-finalizar-compra');

    if (carrito.length === 0) {
        listaCarrito.innerHTML = '<li class="list-group-item text-center text-white-50">Tu carrito está vacío.</li>';
        totalCarrito.innerText = '$0 MXN';
        if (btnComprar) btnComprar.disabled = true;
        return;
    }

    if (btnComprar) btnComprar.disabled = false;

    let total = 0;
    carrito.forEach((item, index) => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;

        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center gap-2';
        li.innerHTML = `
            <div class="me-auto">
                <div class="fw-semibold">${item.nombre}</div>
                <small class="text-white-50">$${item.precio} MXN c/u</small>
            </div>
            <div class="d-flex align-items-center gap-1">
                <button class="btn btn-sm btn-outline-light px-2 py-0" onclick="cambiarCantidad(${index}, -1)">-</button>
                <span class="px-2 fw-bold">${item.cantidad}</span>
                <button class="btn btn-sm btn-outline-light px-2 py-0" onclick="cambiarCantidad(${index}, 1)">+</button>
            </div>
            <span class="precio-xbox fw-bold ms-2">$${subtotal}</span>
            <button class="btn btn-sm btn-outline-danger ms-1" onclick="eliminarProducto(${index})" title="Eliminar">&times;</button>
        `;
        listaCarrito.appendChild(li);
    });

    totalCarrito.innerText = `$${total} MXN`;
}

// 3. Cambiar cantidad o eliminar producto
function cambiarCantidad(index, delta) {
    carrito[index].cantidad += delta;
    if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
    }
    guardarYActualizar();
}

function eliminarProducto(index) {
    carrito.splice(index, 1);
    guardarYActualizar();
}

// 4. Vaciar Carrito completo
if (btnVaciar) {
    btnVaciar.addEventListener('click', () => {
        carrito = [];
        guardarYActualizar();
    });
}

// 5. Filtro dinámico por Consolas (PS, Xbox, Switch)
const botonesFiltro = document.querySelectorAll('.btn-filtro');
const tarjetasProductos = document.querySelectorAll('.tarjeta-producto');

botonesFiltro.forEach(boton => {
    boton.addEventListener('click', () => {
        botonesFiltro.forEach(b => b.classList.remove('active'));
        boton.classList.add('active');

        const filtro = boton.getAttribute('data-filtro');

        tarjetasProductos.forEach(tarjeta => {
            if (filtro === 'todos' || tarjeta.getAttribute('data-categoria') === filtro) {
                tarjeta.style.display = 'block';
            } else {
                tarjeta.style.display = 'none';
            }
        });
    });
});

// 6. Formulario de Contacto
const formContacto = document.getElementById('formContacto');
const alertaContacto = document.getElementById('alertaContacto');

if (formContacto) {
    formContacto.addEventListener('submit', (e) => {
        e.preventDefault();
        alertaContacto.classList.remove('d-none');
        formContacto.reset();

        setTimeout(() => {
            alertaContacto.classList.add('d-none');
        }, 4000);
    });
}

// Inicializar vista al cargar la página
actualizarCarritoUI();