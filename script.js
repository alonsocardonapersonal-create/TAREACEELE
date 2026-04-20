var URL_API = 'http://localhost:3000/api';

window.onload = function() {
    GenerarFolioAutomatico();
    GenerarFechaCaptura();
    CargarDatosIniciales();
    ConfigurarEventos();
};

function GenerarFolioAutomatico() {
    fetch(URL_API + '/folio')
        .then(function(response) { return response.json(); })
        .then(function(data) {
            document.getElementById("Input_Folio").value = data.folio;
        });
}

function GenerarFechaCaptura() {
    var ahora = new Date();
    var dia = ahora.getDate();
    var mes = ahora.getMonth() + 1;
    var ano = ahora.getFullYear();
    var hora = ahora.getHours();
    var minutos = ahora.getMinutes();
    
    if(dia < 10) dia = "0" + dia;
    if(mes < 10) mes = "0" + mes;
    if(hora < 10) hora = "0" + hora;
    if(minutos < 10) minutos = "0" + minutos;
    
    document.getElementById("Input_FechaCaptura").value = dia + "/" + mes + "/" + ano + " " + hora + ":" + minutos;
    document.getElementById("Input_Ano").value = ano;
    document.getElementById("Input_Mes").value = mes;
    document.getElementById("Input_Dia").value = dia;
    document.getElementById("Input_Usuario").value = "Administrador";
}

function CargarDatosIniciales() {
    fetch(URL_API + '/choferes').then(function(r) { return r.json(); }).then(function(d) {
        var s = document.getElementById("Input_Chofer");
        for(var i = 0; i < d.length; i++) {
            var o = document.createElement("option");
            o.value = d[i].IdChofer;
            o.text = d[i].Nombre;
            s.add(o);
        }
    });
    fetch(URL_API + '/despachadores').then(function(r) { return r.json(); }).then(function(d) {
        var s = document.getElementById("Input_Despachador");
        for(var i = 0; i < d.length; i++) {
            var o = document.createElement("option");
            o.value = d[i].IdDespachador;
            o.text = d[i].Nombre;
            s.add(o);
        }
    });
    fetch(URL_API + '/tipos-unidad').then(function(r) { return r.json(); }).then(function(d) {
        var s = document.getElementById("Input_TipoUnidad");
        for(var i = 0; i < d.length; i++) {
            var o = document.createElement("option");
            o.value = d[i].IdTipoUnidad;
            o.text = d[i].Nombre;
            s.add(o);
        }
    });
    fetch(URL_API + '/rutas').then(function(r) { return r.json(); }).then(function(d) {
        var s = document.getElementById("Input_Ruta");
        for(var i = 0; i < d.length; i++) {
            var o = document.createElement("option");
            o.value = d[i].IdRuta;
            o.text = d[i].Nombre;
            s.add(o);
        }
    });
}

function CargarUnidadesPorTipo(idTipo) {
    fetch(URL_API + '/unidades/' + idTipo).then(function(r) { return r.json(); }).then(function(d) {
        var s = document.getElementById("Input_NoUnidad");
        s.innerHTML = '<option value="">Seleccionar unidad</option>';
        for(var i = 0; i < d.length; i++) {
            var o = document.createElement("option");
            o.value = d[i].IdUnidad;
            o.text = d[i].NumeroUnidad;
            s.add(o);
        }
    });
}

function ConfigurarEventos() {
    document.getElementById("Input_TipoUnidad").addEventListener("change", function() {
        if(this.value) CargarUnidadesPorTipo(this.value);
    });
    document.getElementById("Input_Ruta").addEventListener("change", function() {
        if(this.value) CargarColonias(this.value);
    });
    document.getElementById("Input_KmSalir").addEventListener("input", CalcularKilometros);
    document.getElementById("Input_KmEntrar").addEventListener("input", CalcularKilometros);
    document.getElementById("Input_DiselInicio").addEventListener("input", CalcularDisel);
    document.getElementById("Input_DiselFinal").addEventListener("input", CalcularDisel);
    document.getElementById("Boton_Guardar").addEventListener("click", GuardarDatos);
}

function CargarColonias(idRuta) {
    fetch(URL_API + '/colonias/' + idRuta)
        .then(function(response) {
            return response.json();
        })
        .then(function(colonias) {
            var cuerpoTabla = document.getElementById("Cuerpo_Colonias");
            cuerpoTabla.innerHTML = "";
            
            for(var i = 0; i < colonias.length; i++) {
                var fila = document.createElement("tr");
                
                var celdaNumero = document.createElement("td");
                celdaNumero.textContent = i + 1;
                
                var celdaColonia = document.createElement("td");
                var inputColonia = document.createElement("input");
                inputColonia.type = "text";
                inputColonia.value = colonias[i].Nombre;
                inputColonia.id = "Input_Colonia_" + (i + 1);
                inputColonia.setAttribute("data-id", colonias[i].IdColonia);
                inputColonia.readOnly = true;
                celdaColonia.appendChild(inputColonia);
                
                var celdaPorcentaje = document.createElement("td");
                var inputPorcentaje = document.createElement("input");
                inputPorcentaje.type = "number";
                inputPorcentaje.value = "";
                inputPorcentaje.id = "Input_Porcentaje_" + (i + 1);
                inputPorcentaje.className = "input-porcentaje";
                inputPorcentaje.addEventListener("input", CalcularEfectividad);
                celdaPorcentaje.appendChild(inputPorcentaje);
                
                var celdaHabitantes = document.createElement("td");
                var inputHabitantes = document.createElement("input");
                inputHabitantes.type = "number";
                inputHabitantes.value = "";
                inputHabitantes.id = "Input_Habitantes_" + (i + 1);
                celdaHabitantes.appendChild(inputHabitantes);
                
                fila.appendChild(celdaNumero);
                fila.appendChild(celdaColonia);
                fila.appendChild(celdaPorcentaje);
                fila.appendChild(celdaHabitantes);
                
                cuerpoTabla.appendChild(fila);
            }
            
            document.getElementById("Input_Colonias").value = colonias.length;
            CalcularEfectividad();
        });
}

function CalcularKilometros() {
    var kmSalir = parseFloat(document.getElementById("Input_KmSalir").value) || 0;
    var kmEntrar = parseFloat(document.getElementById("Input_KmEntrar").value) || 0;
    var totalKm = kmEntrar - kmSalir;
    document.getElementById("Input_KmRecorridos").value = totalKm > 0 ? totalKm : 0;
}

function CalcularDisel() {
    var diselInicio = parseFloat(document.getElementById("Input_DiselInicio").value) || 0;
    var diselFinal = parseFloat(document.getElementById("Input_DiselFinal").value) || 0;
    var totalDisel = diselFinal - diselInicio;
    document.getElementById("Input_TotalDisel").value = totalDisel > 0 ? totalDisel : 0;
}

function CalcularEfectividad() {
    var inputs = document.getElementsByClassName("input-porcentaje");
    var suma = 0;
    var cantidadColonias = inputs.length;
    
    for(var i = 0; i < inputs.length; i++) {
        suma += parseFloat(inputs[i].value) || 0;
    }
    
    document.getElementById("Input_Suma").value = suma;
    
    var totalEsperado = cantidadColonias * 100;
    var efectividad = totalEsperado > 0 ? (suma / totalEsperado) * 100 : 0;
    document.getElementById("Input_Efectividad").value = efectividad.toFixed(2);
}

function GuardarDatos() {
    var d = {
        folio: document.getElementById("Input_Folio").value,
        fecha: document.getElementById("Input_FechaOrden").value,
        turno: document.getElementById("Input_Turno").value,
        id_chofer: document.getElementById("Input_Chofer").value,
        id_despachador: document.getElementById("Input_Despachador").value,
        id_tipo_unidad: document.getElementById("Input_TipoUnidad").value,
        id_unidad: document.getElementById("Input_NoUnidad").value,
        id_ruta: document.getElementById("Input_Ruta").value,
        cantidad: document.getElementById("Input_Cantidad").value,
        ruta_terminada: document.getElementById("Input_RutaTerminada").value,
        comentarios: document.getElementById("Input_Comentarios").value,
        usuario: document.getElementById("Input_Usuario").value,
        km_salir: document.getElementById("Input_KmSalir").value,
        km_entrar: document.getElementById("Input_KmEntrar").value,
        km_recorridos: document.getElementById("Input_KmRecorridos").value,
        disel_inicio: document.getElementById("Input_DiselInicio").value,
        disel_final: document.getElementById("Input_DiselFinal").value,
        total_disel: document.getElementById("Input_TotalDisel").value,
        disel_cargado: document.getElementById("Input_DiselCargado").value,
        kilos_recogidos: document.getElementById("Input_KilosRecogidos").value,
        puches: document.getElementById("Input_Puches").value,
        efectividad: document.getElementById("Input_Efectividad").value,
        ano: document.getElementById("Input_Ano").value,
        mes: document.getElementById("Input_Mes").value,
        dia: document.getElementById("Input_Dia").value,
        colonias: document.getElementById("Input_Colonias").value,
        suma: document.getElementById("Input_Suma").value
    };
    for(var i = 1; i <= 11; i++) {
        var inputCol = document.getElementById("Input_Colonia_" + i);
        var inputPorc = document.getElementById("Input_Porcentaje_" + i);
        var inputHab = document.getElementById("Input_Habitantes_" + i);
        d["colonia" + i] = inputCol ? inputCol.value : "";
        d["porcentaje" + i] = inputPorc ? inputPorc.value : "0";
        d["habitantes" + i] = inputHab ? inputHab.value : "0";
    }
    fetch(URL_API + '/guardar', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(d)
    }).then(function() {
        alert("Guardado");
        GenerarFolioAutomatico();
    });
}

