import express from "express";
import { conectarDB } from "./db.js";
import routerAlumnos from "./alumnos.js";
import routerMaterias from "./materias.js";

conectarDB();

const app = express();
const port = 3000;

app.use(express.json());

// Realizar una API con ExpressJS que gestione el listado de alumnos de una carrera.
// Guardar el nombre del alumno, la materia y tres notas en una base de datos MySQL.
// Verificar en la API al momento de crear/modificar que no se repitan alumnos con
// el mismo nombre y materia. Para las materias emplear una tabla aparte relacionada
// a la tabla de alumnos.


app.get('/', (req, res) => {
  res.send('Ejercicio 3');
});

app.use("/alumnos", routerAlumnos);
app.use("/materias", routerMaterias);

app.listen(port, () => {
  console.log(`Profe, debe dirigirse hacia http://localhost:${port}`);
});

