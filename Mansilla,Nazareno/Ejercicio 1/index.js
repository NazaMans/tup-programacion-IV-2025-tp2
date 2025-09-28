import express from "express";
import { conectarDB } from "./db.js";
import figurasRouter from "./figuras.js";

conectarDB();

const app = express();
const port = 3000;

app.use(express.json());

//FALTAN VALIDACIONES

// Realizar una API con ExpressJS que permita guardar datos de rectángulos en una
// base de datos MySQL. Guardar sus lados, perímetro y superficie. Al crear o
// modificar un rectángulo emplear únicamente sus lados. En cambio, el perímetro y
// la superficie se deben calcular antes de guardarlos en la base de datos.

//Perimetro

// P = 2 x (base + altura)

//Superficie

//S = base x altura


app.get('/', (req, res) => {
  res.send('Ejercicio 1');
});

app.use("/figuras", figurasRouter);

app.listen(port, () => {
  console.log(`Profe, debe dirigirse hacia http://localhost:${port}`);
});
