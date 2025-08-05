// Objeto Cine
const cine = {
    nombre: "Cine Nova",
    salas: {
        sala1: {
            id: "sala1",
            pelicula: "Avatar 3: The Seed Bearer",
            capacidad: 50,
            asientosDisponibles: [],
            asientosReservados: [],
            reservasPorUsuario: {}
        },
        sala2: {
            id: "sala2",
            pelicula: "Avengers: Secret Wars",
            capacidad: 60,
            asientosDisponibles: [],
            asientosReservados: [],
            reservasPorUsuario: {}
        },
        sala3: {
            id: "sala3",
            pelicula: "Star Wars: Dawn of the Jedi",
            capacidad: 70,
            asientosDisponibles: [],
            asientosReservados: [],
            reservasPorUsuario: {}
        },
        sala4: {
            id: "sala4",
            pelicula: "Jurassic World: Rebirth",
            capacidad: 55,
            asientosDisponibles: [],
            asientosReservados: [],
            reservasPorUsuario: {}
        }
    },

    // Inicializar salas
    inicializarSalas: function () {
        for (const salaId in this.salas) {
            const sala = this.salas[salaId];
            sala.asientosDisponibles = this.generarAsientos(sala.capacidad);
            sala.asientosReservados = [];
            sala.reservasPorUsuario = {};
        }
    },

    // Generar asientos (5 filas A-E, 10-14 columnas dependiendo de capacidad)
    generarAsientos: function (capacidad) {
        const filas = ['A', 'B', 'C', 'D', 'E'];
        const asientos = [];
        let asientosPorFila = Math.ceil(capacidad / filas.length);

        for (let i = 0; i < filas.length; i++) {
            for (let j = 1; j <= asientosPorFila; j++) {
                if (asientos.length < capacidad) {
                    asientos.push(filas[i] + j);
                }
            }
        }
        return asientos;
    },

    // Reservar asiento
    reservarAsiento: function (salaId, asiento, usuario) {
        const sala = this.salas[salaId];
        const index = sala.asientosDisponibles.indexOf(asiento);

        if (index !== -1) {
            // Quitar de disponibles y agregar a reservados
            sala.asientosDisponibles.splice(index, 1);
            sala.asientosReservados.push(asiento);

            // Registrar reserva por usuario
            if (!sala.reservasPorUsuario[usuario]) {
                sala.reservasPorUsuario[usuario] = [];
            }
            sala.reservasPorUsuario[usuario].push(asiento);

            return true;
        }
        return false;
    },

    // Cancelar reserva
    cancelarReserva: function (salaId, asiento, usuario) {
        const sala = this.salas[salaId];
        const index = sala.asientosReservados.indexOf(asiento);

        if (index !== -1) {
            // Quitar de reservados y agregar a disponibles
            sala.asientosReservados.splice(index, 1);
            sala.asientosDisponibles.push(asiento);

            // Quitar reserva del usuario
            if (sala.reservasPorUsuario[usuario]) {
                const userIndex = sala.reservasPorUsuario[usuario].indexOf(asiento);
                if (userIndex !== -1) {
                    sala.reservasPorUsuario[usuario].splice(userIndex, 1);
                }
            }

            return true;
        }
        return false;
    },

    // Mostrar asientos disponibles
    mostrarDisponibles: function (salaId) {
        return this.salas[salaId].asientosDisponibles;
    },

    // Obtener reservas de usuario
    obtenerReservasUsuario: function (salaId, usuario) {
        if (this.salas[salaId].reservasPorUsuario[usuario]) {
            return this.salas[salaId].reservasPorUsuario[usuario];
        }
        return [];
    }
};



// Variables globales
let selectedSeat = null;
let currentSala = null;
let currentUser = null;
const usernameInput = document.getElementById('username');

// Función para validar el nombre de usuario
function validarUsuario() {
    const username = usernameInput.value.trim();
    if (!username) {
        showMessage('Por favor ingresa tu nombre', 'error');
        return false;
    }
    return true;
}

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', function () {
    cine.inicializarSalas();

    // Event listeners
    document.getElementById('movie').addEventListener('change', function () {
        currentSala = this.value;
        if (currentSala) {
            renderSeats();
        }
    });

    usernameInput.addEventListener('input', function () {
        currentUser = this.value.trim();
        updateButtons();
        // Validar nombre y actualizar botones
        if (validarUsuario()) {
            updateButtons();
        }
    });

    document.getElementById('reserve-btn').addEventListener('click', reserveSeat);
    document.getElementById('cancel-btn').addEventListener('click', cancelReservation);
    document.getElementById('show-reservations-btn').addEventListener('click', showUserReservations);
});

// Renderizar asientos
function renderSeats() {
    const container = document.getElementById('seats-container');
    container.innerHTML = '';

    const sala = cine.salas[currentSala];
    const asientosDisponibles = sala.asientosDisponibles;
    const asientosReservados = sala.asientosReservados;

    // Agrupar asientos por fila
    const asientosPorFila = {};

    // Procesar todos los asientos (disponibles y reservados)
    const todosAsientos = [...asientosDisponibles, ...asientosReservados];

    todosAsientos.forEach(asiento => {
        const fila = asiento[0];
        if (!asientosPorFila[fila]) {
            asientosPorFila[fila] = [];
        }
        asientosPorFila[fila].push(asiento);
    });

    // Ordenar filas y asientos
    const filasOrdenadas = Object.keys(asientosPorFila).sort();

    filasOrdenadas.forEach(fila => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'seat-row';

        // Ordenar asientos numéricamente
        asientosPorFila[fila].sort((a, b) => {
            return parseInt(a.slice(1)) - parseInt(b.slice(1));
        });

        asientosPorFila[fila].forEach(asiento => {
            const seatDiv = document.createElement('div');
            seatDiv.className = 'seat ' +
                (asientosReservados.includes(asiento) ? 'occupied' : 'available');
            seatDiv.textContent = asiento;
            seatDiv.dataset.asiento = asiento;

            // Solo permitir click en asientos disponibles
            if (!asientosReservados.includes(asiento)) {
                seatDiv.addEventListener('click', function () {
                    // Verificar si hay un nombre ingresado
                    if (!validarUsuario()) {
                        showMessage('Por favor ingresa tu nombre antes de seleccionar un asiento', 'error');
                        usernameInput.focus();
                        return;
                    }
                    selectSeat(this);
                });
            }

            rowDiv.appendChild(seatDiv);
        });

        container.appendChild(rowDiv);
    });
}

// Seleccionar asiento
function selectSeat(seatElement) {
    // Verificar si hay un nombre ingresado
    if (!validarUsuario()) {
        // Mostrar alerta y enfocar el input del nombre
        alert('Por favor ingresa tu nombre antes de seleccionar un asiento');
        usernameInput.focus();
        return;
    }

    // Deseleccionar cualquier asiento previamente seleccionado
    const previouslySelected = document.querySelector('.seat.selected');
    if (previouslySelected) {
        previouslySelected.classList.remove('selected');
    }

    // Seleccionar nuevo asiento
    seatElement.classList.add('selected');
    selectedSeat = seatElement.dataset.asiento;
    updateButtons();
}

// Actualizar estado de botones
function updateButtons() {
    const reserveBtn = document.getElementById('reserve-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    const showReservationsBtn = document.getElementById('show-reservations-btn');

    // Habilitar botones solo si hay usuario, sala y asiento seleccionado
    const hasUser = currentUser && currentUser.length > 0;
    const hasSala = currentSala && currentSala.length > 0;

    reserveBtn.disabled = !(hasUser && hasSala && selectedSeat);
    showReservationsBtn.disabled = !(hasUser && hasSala);

    // Para cancelar reserva, además debe ser un asiento reservado por el usuario
    if (hasUser && hasSala && selectedSeat) {
        const userReservations = cine.obtenerReservasUsuario(currentSala, currentUser);
        cancelBtn.disabled = !userReservations.includes(selectedSeat);
        // Actualizar el texto del botón para mostrar el asiento seleccionado
        cancelBtn.textContent = `Cancelar reserva (${selectedSeat})`;
    } else {
        cancelBtn.disabled = true;
        cancelBtn.textContent = 'Cancelar reserva';
    }
}

// Reservar asiento
function reserveSeat() {
    if (!currentUser || !currentSala || !selectedSeat) return;

    const success = cine.reservarAsiento(currentSala, selectedSeat, currentUser);

    if (success) {
        showMessage(`Asiento ${selectedSeat} reservado con éxito para ${currentUser}`, 'success');
        renderSeats();
        selectedSeat = null;
        updateButtons();
    } else {
        showMessage(`Error: El asiento ${selectedSeat} no está disponible`, 'error');
    }
}

// Cancelar reserva
function cancelReservation() {
    if (!currentUser || !currentSala || !selectedSeat) return;

    const success = cine.cancelarReserva(currentSala, selectedSeat, currentUser);

    if (success) {
        showMessage(`Reserva del asiento ${selectedSeat} cancelada con éxito`, 'success');
        renderSeats();
        selectedSeat = null;
        updateButtons();
    } else {
        showMessage(`Error: No se pudo cancelar la reserva del asiento ${selectedSeat}`, 'error');
    }
}

// Mostrar reservas del usuario
function showUserReservations() {
    if (!currentUser || !currentSala) return;

    const userReservations = cine.obtenerReservasUsuario(currentSala, currentUser);
    const sala = cine.salas[currentSala];

    const reservationsDiv = document.getElementById('user-reservations');

    if (userReservations.length > 0) {
        // Seleccionar automáticamente el primer asiento reservado
        selectedSeat = userReservations[0];
        
        // Crear un elemento para cada asiento reservado
        const seatElements = userReservations.map(seat => `
            <span class="clickable-seat" data-seat="${seat}" 
                  style="cursor: pointer; margin-right: 5px; 
                  color: ${seat === selectedSeat ? 'blue' : 'black'}">
                ${seat}
            </span>
        `).join('');
        
        // Actualizar la interfaz mostrando las reservas
        reservationsDiv.innerHTML = `
            <h3>Tus reservas en Sala ${sala.id.replace('sala', '')}: ${sala.pelicula}</h3>
            <div class="reservations-list">
                ${seatElements}
            </div>
            <p>Asiento seleccionado: ${selectedSeat}</p>
        `;
        reservationsDiv.style.display = 'block';
        
        // Agregar evento click a los asientos reservados
        const clickableSeats = reservationsDiv.querySelectorAll('.clickable-seat');
        clickableSeats.forEach(seat => {
            seat.addEventListener('click', function() {
                const seatNumber = this.dataset.seat;
                selectedSeat = seatNumber;
                // Actualizar el estilo del asiento seleccionado
                clickableSeats.forEach(s => s.style.color = s.dataset.seat === seatNumber ? 'blue' : 'black');
                updateButtons();
                
                // Actualizar el texto del asiento seleccionado
                const selectedSeatElement = reservationsDiv.querySelector('p:last-child');
                if (selectedSeatElement) {
                    selectedSeatElement.textContent = `Asiento seleccionado: ${seatNumber}`;
                }
            });
        });
        
        // Actualizar el estado de los botones
        updateButtons();
    } else {
        selectedSeat = null;
        reservationsDiv.innerHTML = `
        <h3>No tienes reservas en ${sala.pelicula}</h3>
    `;
        reservationsDiv.style.display = 'block';
        updateButtons();
    }
}

// Mostrar mensaje
function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = 'message ' + type;

    // Ocultar mensaje después de 5 segundos
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}