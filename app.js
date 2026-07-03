const http = require('http');
const fs = require('fs');
const express = require('express');
const mysql = require('mysql2');

const server = express();
server.use(express.urlencoded({ extended: true }));
server.use(express.static('public'));

const conexion = mysql.createConnection({
    host:'10.1.15.29',
    user:'alumno',
    password:'alumno',
    database:'notas'
});

const cabecera = fs.readFileSync('public/header.html','utf8');
const final = fs.readFileSync('public/footer.html','utf8');

server.post("/login",(req,res)=>{
    
    const correo = req.body.correo;
    const clave = req.body.clave;
    const nombre = req.body.nombre;
    const edad = req.body.edad;

    if ((correo=="demo@notas.com")&&(clave=="12345"))
    {
        const contenido = `
            <h1>BIENVENIDO AL SISTEMA DE NOTAS</h1>
        `;
        res.send(cabecera+contenido+final);
    }
    
    else{
        const contenido =`
        <h1>USUARIO, CLAVE, NOMBRE O EDAD INCORRECTOS</h1>
        <input type="button" value="Volver" onClick="location='/';">
        `;
        res.send(cabecera+contenido+final);
    }
   
});
server.post("/login",(req,res)=>{
    
    const nombre = req.body.nombre;
    const edad = req.body.edad;

    if ((nombre=="Javiera")&&(edad=="20"))
    {
        const contenido = `
            <h1>BIENVENIDO AL SISTEMA DE NOTAS</h1>
        `;
        res.send(cabecera+contenido+final);
    }
    
    else{
        const contenido =`
        <h1>USUARIO, CLAVE, NOMBRE O EDAD INCORRECTOS</h1>
        <input type="button" value="Volver" onClick="location='/';">
        `;
        res.send(cabecera+contenido+final);
    }
   
});


server.get("/alumnos",(req,res)=>{

    conexion.query("select * from alumnos",(error,data)=>{
        let fila = ``;
        if(error)
        {
            fila = `
            <tr>
            <td colspan="8" align="center">NO HAY ALUMNOS DISPONIBLES</td>
            </tr>
            `;
        }
        else{
            for(const i of data){

                let estado = ``;
                if(i.promedio < 4)
                {
                    estado = `<b style="color:red">REPROBADO</b>`;
                }
                else{
                    estado = `<b style="color:green">APROBADO</b>`;
                }

                fila +=`
                    <tr>
                        <td>${i.id}</td>
                        <td>${i.nombre}</td>
                        <td>${i.nota1}</td>
                        <td>${i.nota2}</td>
                        <td>${i.nota3}</td>
                        <td>${i.promedio}</td>
                        <td>${estado}</td>
                        <td>
                            <input type="button" value="Editar" onClick="location='/editar_alumno?id=${i.id}';">
                            &nbsp;
                            <input type="button" value="Eliminar" onClick="location='/eliminar_alumno?id=${i.id}';">
                        </td>
                    </tr>
                `;
            }
        }

        const contenido = `
            <table border="1" width="800">
                <tr>
                    <td>
                        <table width="100%">
                            <tr>
                                <th>ID</th><th>NOMBRE</th><th>NOTA 1</th><th>NOTA 2</th><th>NOTA 3</th><th>PROMEDIO</th><th>ESTADO</th><th>ACCION</th>
                            </tr>
                            ${fila}
                        </table>
                    </td>
                </tr>
            </table>
            <br>
            <input type="button" value="NUEVO ALUMNO" onClick="location='/nuevo_alumno';">
        `;
        res.send(cabecera+contenido+final);
    });
});

server.get("/editar_alumno",(req,res)=>{

    const id_recibido = req.query.id;

    conexion.query("select * from alumnos where id=?",[id_recibido],(error,data)=>{

        if(error||data.length==0){
            const contenido = `
            <h1>NO EXISTE ESE ALUMNO</h1>
            <input type="button" value="Regresar" onClick="location='/alumnos';">
            `;
            res.send(cabecera+contenido+final);
        }
        else{
            const nombre_recibido = data[0].nombre;
            const nota1_recibido  = data[0].nota1;
            const nota2_recibido  = data[0].nota2;
            const nota3_recibido  = data[0].nota3;

            const contenido = `
                <form action="/actualizar_alumno" method="POST">
                    <input type="hidden" name="id" value="${id_recibido}">
                    <table border="1" width="300">
                        <tr>
                            <td>
                                <table>
                                    <tr>
                                        <td>NOMBRE:</td><td><input type="text" name="nombre" value="${nombre_recibido}"></td>
                                    </tr>
                                    <tr>
                                        <td>NOTA 1:</td><td><input type="number" name="nota1" value="${nota1_recibido}" min="1" max="7" step="0.1"></td>
                                    </tr>
                                    <tr>
                                        <td>NOTA 2:</td><td><input type="number" name="nota2" value="${nota2_recibido}" min="1" max="7" step="0.1"></td>
                                    </tr>
                                    <tr>
                                        <td>NOTA 3:</td><td><input type="number" name="nota3" value="${nota3_recibido}" min="1" max="7" step="0.1"></td>
                                    </tr>
                                    <tr>
                                        <td colspan="2" align="center"><input type="submit" value="Actualizar"></td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                    </table>
                </form>
            `;
            res.send(cabecera+contenido+final);
        }
    });
});

server.post("/actualizar_alumno",(req,res)=>{

    const id_recibido     = req.body.id;
    const nombre_recibido = req.body.nombre;
    const nota1_recibido  = parseFloat(req.body.nota1);
    const nota2_recibido  = parseFloat(req.body.nota2);
    const nota3_recibido  = parseFloat(req.body.nota3);

    const promedio = ((nota1_recibido + nota2_recibido + nota3_recibido) / 3).toFixed(1);

    let alerta = ``;
    if(promedio < 4)
    {
        alerta = `alert("⚠️ El alumno ${nombre_recibido} está REPROBADO con promedio ${promedio}");`;
    }

    conexion.query("update alumnos set nombre=?,nota1=?,nota2=?,nota3=?,promedio=? where id=?",[nombre_recibido,nota1_recibido,nota2_recibido,nota3_recibido,promedio,id_recibido],(error,data)=>{
        if(error||data.length==0){
            const contenido = `
            <h1>ERROR AL ACTUALIZAR</h1>
            <input type="button" value="Regresar" onClick="location='/alumnos';">
            `;
            res.send(cabecera+contenido+final);
        }
        else{
            const contenido = `
            <script>
                ${alerta}
                alert("Alumno actualizado correctamente");
                location="/alumnos";
            </script>
            `;
            res.send(cabecera+contenido+final);
        }
    });
});

server.get("/eliminar_alumno",(req,res)=>{

    const id_recibido = req.query.id;

    conexion.query("select * from alumnos where id=?",[id_recibido],(error,data)=>{

        if(error||data.length==0){
            const contenido = `
            <h1>NO EXISTE ESE ALUMNO</h1>
            <input type="button" value="Regresar" onClick="location='/alumnos';">
            `;
            res.send(cabecera+contenido+final);
        }
        else{
            const nombre_recibido = data[0].nombre;
            const contenido = `
                <h1>¿Desea eliminar al alumno <b>${nombre_recibido}</b>?</h1>
                <br>
                <input type="button" value="SI" onClick="location='/confirmar_eliminacion_alumno?id=${id_recibido}';">
                &nbsp;&nbsp;
                <input type="button" value="NO" onClick="location='/alumnos';">
            `;
            res.send(cabecera+contenido+final);
        }
    });
});

server.get("/confirmar_eliminacion_alumno",(req,res)=>{

    const id_recibido = req.query.id;

    conexion.query("delete from alumnos where id=?",[id_recibido],(error,data)=>{

        if(error||data.length==0){
            const contenido = `
            <h1>ERROR AL ELIMINAR</h1>
            <input type="button" value="Regresar" onClick="location='/alumnos';">
            `;
            res.send(cabecera+contenido+final);
        }
        else{
            const contenido = `
                <script>
                    alert("Alumno eliminado");
                    location="/alumnos";
                </script>
            `;
            res.send(cabecera+contenido+final);
        }
    });
});

server.get("/nuevo_alumno",(req,res)=>{

    const contenido = `
        <h1>NUEVO ALUMNO</h1>
        <form action="/insertar_alumno" method="POST">
            <table border="1" width="300">
                <tr>
                    <td>
                        <table>
                            <tr>
                                <td>NOMBRE:</td><td><input type="text" name="nombre" value=""></td>
                            </tr>
                            <tr>
                                <td>NOTA 1:</td><td><input type="number" name="nota1" value="" min="1" max="7" step="0.1"></td>
                            </tr>
                            <tr>
                                <td>NOTA 2:</td><td><input type="number" name="nota2" value="" min="1" max="7" step="0.1"></td>
                            </tr>
                            <tr>
                                <td>NOTA 3:</td><td><input type="number" name="nota3" value="" min="1" max="7" step="0.1"></td>
                            </tr>
                            <tr>
                                <td colspan="2" align="center"><input type="submit" value="Crear Alumno"></td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </form>
    `;
    res.send(cabecera+contenido+final);
});

server.post("/insertar_alumno",(req,res)=>{

    const nombre_recibido = req.body.nombre;
    const nota1_recibido  = parseFloat(req.body.nota1);
    const nota2_recibido  = parseFloat(req.body.nota2);
    const nota3_recibido  = parseFloat(req.body.nota3);

    const promedio = ((nota1_recibido + nota2_recibido + nota3_recibido) / 3).toFixed(1);

    let alerta = ``;
    if(promedio < 4)
    {
        alerta = `alert("El alumno ${nombre_recibido} está REPROBADO con promedio ${promedio}");`;
    }

    conexion.query("insert into alumnos(nombre,nota1,nota2,nota3,promedio) values(?,?,?,?,?)",[nombre_recibido,nota1_recibido,nota2_recibido,nota3_recibido,promedio],(error,data)=>{

        if(error||data.length==0){
            const contenido = `
            <h1>ERROR AL INSERTAR</h1>
            <input type="button" value="Regresar" onClick="location='/alumnos';">
            `;
            res.send(cabecera+contenido+final);
        }
        else{
            const contenido = `
                <script>
                    ${alerta}
                    alert("Alumno creado correctamente");
                    location="/alumnos";
                </script>
            `;
            res.send(cabecera+contenido+final);
        }
    });
});

server.listen(3000, () => {
    console.log('Servidor iniciado en puerto 3000 (OK)');
});