import express from "express";
import routerTareas from "./tareas.js";
import { conectarDB } from "./db.js";

conectarDB();


const app = express();
const port = 3000;

app.use(express.json());


// Desarrollar una API con ExpressJS de un listado de tareas completadas o por
// completar. Guardar el nombre de la tarea y si fue completada o no en una base
// de datos MySQL. Verificar en la API al momento de crear que no se repitan
// tareas con el mismo nombre. Agregar un filtro que devuelva tareas completadas o
// por completar.


app.get('/', (req, res) => {
  res.send('Ejercicio 3');
});

app.use("/tareas", routerTareas);

app.listen(port, () => {
  console.log(`Profe, debe dirigirse hacia http://localhost:${port}`);
});

