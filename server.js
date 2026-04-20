var express = require('express');
var sql = require('mssql');
var cors = require('cors');

var app = express();
app.use(cors());
app.use(express.json());

var config = {
    server: 'localhost',
    database: 'SistemaLimpiezaPublica',
    user: 'limpieza_user',
    password: 'Limpieza123',
    port: 1433,
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

app.get('/api/choferes', function(req, res) {
    sql.connect(config, function(err) {
        if(err) {
            console.log('Error conexion:', err.message);
            res.status(500).send(err.message);
            return;
        }
        new sql.Request().query('SELECT IdChofer, Nombre FROM Chofer', function(err, result) {
            if(err) {
                console.log('Error query:', err.message);
                res.status(500).send(err.message);
                return;
            }
            res.json(result.recordset);
        });
    });
});

app.get('/api/despachadores', function(req, res) {
    sql.connect(config, function() {
        new sql.Request().query('SELECT IdDespachador, Nombre FROM Despachador', function(err, result) {
            res.json(result.recordset);
        });
    });
});

app.get('/api/tipos-unidad', function(req, res) {
    sql.connect(config, function() {
        new sql.Request().query('SELECT IdTipoUnidad, Nombre FROM TipoUnidad', function(err, result) {
            res.json(result.recordset);
        });
    });
});

app.get('/api/unidades/:idTipo', function(req, res) {
    sql.connect(config, function() {
        var request = new sql.Request();
        request.input('idTipo', sql.Int, req.params.idTipo);
        request.query('SELECT IdUnidad, NumeroUnidad FROM Unidad WHERE IdTipoUnidad = @idTipo', function(err, result) {
            res.json(result.recordset);
        });
    });
});

app.get('/api/colonias/:idRuta', function(req, res) {
    sql.connect(config, function() {
        var request = new sql.Request();
        request.input('idRuta', sql.Int, req.params.idRuta);
        request.query('SELECT IdColonia, Nombre FROM Colonia WHERE IdRuta = @idRuta', function(err, result) {
            res.json(result.recordset);
        });
    });
});

app.get('/api/folio', function(req, res) {
    sql.connect(config, function() {
        new sql.Request().query('SELECT UltimoFolio FROM ControlFolio WHERE IdControl = 1', function(err, result) {
            res.json({folio: result.recordset[0].UltimoFolio});
        });
    });
});

app.get('/api/rutas', function(req, res) {
    sql.connect(config, function() {
        new sql.Request().query('SELECT IdRuta, Nombre FROM Ruta', function(err, result) {
            res.json(result.recordset);
        });
    });
});

app.post('/api/guardar', function(req, res) {
    sql.connect(config, function() {
        var d = req.body;
        var request = new sql.Request();
        request.input('folio', sql.Int, d.folio);
        request.input('fecha', sql.Date, d.fecha);
        request.input('fechaCaptura', sql.DateTime, new Date());
        request.input('turno', sql.VarChar(20), d.turno);
        request.input('idChofer', sql.Int, d.id_chofer);
        request.input('idDespachador', sql.Int, d.id_despachador);
        request.input('idTipoUnidad', sql.Int, d.id_tipo_unidad);
        request.input('idUnidad', sql.Int, d.id_unidad);
        request.input('idRuta', sql.Int, d.id_ruta);
        request.input('cantidad', sql.Int, d.cantidad);
        request.input('rutaTerminada', sql.Decimal(5,2), d.ruta_terminada);
        request.input('comentarios', sql.VarChar(500), d.comentarios);
        request.input('usuario', sql.VarChar(50), d.usuario);
        request.input('kmInicio', sql.Decimal(10,2), d.km_salir);
        request.input('kmFin', sql.Decimal(10,2), d.km_entrar);
        request.input('kmRecorridos', sql.Decimal(10,2), d.km_recorridos);
        request.input('dieselInicio', sql.Decimal(10,2), d.disel_inicio);
        request.input('dieselFin', sql.Decimal(10,2), d.disel_final);
        request.input('dieselConsumido', sql.Decimal(10,2), d.total_disel);
        request.input('dieselCargado', sql.Decimal(10,2), d.disel_cargado);
        request.input('toneladasRecolectadas', sql.Decimal(10,2), d.kilos_recogidos);
        request.input('puches', sql.Int, d.puches);
        request.input('efectividad', sql.Decimal(10,2), d.efectividad);
        request.input('ano', sql.Int, d.ano);
        request.input('mes', sql.Int, d.mes);
        request.input('dia', sql.Int, d.dia);
        request.input('colonias', sql.Int, d.colonias);
        request.input('suma', sql.Decimal(10,2), d.suma);
        for(var i = 1; i <= 11; i++) {
            request.input('colonia' + i, sql.VarChar(100), d['colonia' + i] || null);
            request.input('porcentaje' + i, sql.Decimal(5,2), d['porcentaje' + i] || null);
            request.input('habitantes' + i, sql.Int, d['habitantes' + i] || null);
        }
        request.query('INSERT INTO RegistroDiario (Folio, Fecha, FechaCaptura, Turno, IdChofer, IdDespachador, IdTipoUnidad, IdUnidad, IdRuta, Cantidad, RutaTerminada, Comentarios, Usuario, KilometrosInicio, KilometrosFin, KilometrosRecorridos, DieselInicio, DieselFin, DieselConsumido, DieselCargado, ToneladasRecolectadas, NumPuches, Efectividad, Ano, Mes, Dia, Colonias, SumaPorcentaje, Colonia1, Colonia2, Colonia3, Colonia4, Colonia5, Colonia6, Colonia7, Colonia8, Colonia9, Colonia10, Colonia11, PorcentajeColonia1, PorcentajeColonia2, PorcentajeColonia3, PorcentajeColonia4, PorcentajeColonia5, PorcentajeColonia6, PorcentajeColonia7, PorcentajeColonia8, PorcentajeColonia9, PorcentajeColonia10, PorcentajeColonia11, Habitantes1, Habitantes2, Habitantes3, Habitantes4, Habitantes5, Habitantes6, Habitantes7, Habitantes8, Habitantes9, Habitantes10, Habitantes11) VALUES (@folio, @fecha, @fechaCaptura, @turno, @idChofer, @idDespachador, @idTipoUnidad, @idUnidad, @idRuta, @cantidad, @rutaTerminada, @comentarios, @usuario, @kmInicio, @kmFin, @kmRecorridos, @dieselInicio, @dieselFin, @dieselConsumido, @dieselCargado, @toneladasRecolectadas, @puches, @efectividad, @ano, @mes, @dia, @colonias, @suma, @colonia1, @colonia2, @colonia3, @colonia4, @colonia5, @colonia6, @colonia7, @colonia8, @colonia9, @colonia10, @colonia11, @porcentaje1, @porcentaje2, @porcentaje3, @porcentaje4, @porcentaje5, @porcentaje6, @porcentaje7, @porcentaje8, @porcentaje9, @porcentaje10, @porcentaje11, @habitantes1, @habitantes2, @habitantes3, @habitantes4, @habitantes5, @habitantes6, @habitantes7, @habitantes8, @habitantes9, @habitantes10, @habitantes11); UPDATE ControlFolio SET UltimoFolio = UltimoFolio + 1 WHERE IdControl = 1;', function() {
            res.json({mensaje: 'Guardado'});
        });
    });
});

app.listen(3000);
