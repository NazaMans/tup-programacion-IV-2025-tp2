import express from "express";
import { db } from "./db.js"
import { validarId, verificarValidaciones } from "./validaciones.js";
import {query, body} from "express-validator";

const router = express.Router();

const validarFigura=[
  body("base").isFloat({min:1}).withMessage("La base debe existir y ser mayor a 0"),
  body("altura").isFloat({min:1}).withMessage("La altura debe existir y ser mayor a 0")
]

//GET
router.get("/", async (req, res) => {
      
  const [rows] = await db.execute("SELECT * FROM ejercicio1");
  //console.log("rows", rows);
  res.json({ success: true, data: rows });

});

//GET con id
router.get("/:id",validarId,verificarValidaciones, async (req, res) => {

  const id = req.params.id;

  const [validarExistencia] = await db.execute("SELECT * FROM ejercicio1 WHERE id = ?",[id]);

  if (validarExistencia.length === 0){
    return res.status(404).json({success: false, message: "La figura no existe"});
  }
  
  const [rows] = await db.execute("SELECT * FROM ejercicio1 WHERE id = ?",[id]);

  res.json({ success: true, data: rows });

});

//POST

router.post("/",validarFigura,verificarValidaciones, (req, res) => {

  const { base, altura } = req.body;
    
    const perimetro = (2 * (base + altura)).toFixed(2);
    const superficie = (base * altura).toFixed(2);

    const resultado= db.execute("INSERT INTO ejercicio1( base, altura, perimetro, superficie ) VALUES (?,?,?,?)", [base, altura, perimetro, superficie]);

    res.status(201).json({ success: true, data: {id: resultado.insertId, base, altura, perimetro, superficie} });
});

//PUT
router.put("/:id",validarId,validarFigura,verificarValidaciones, async (req, res) => {

  const id = req.params.id;

  const { base, altura } = req.body;

  const [validarFigura] = await db.execute("SELECT * FROM ejercicio1 WHERE id= ?",[id]);

  if (validarFigura.length === 0){
    return res.status(404).json({success: false, message: "Figura no encontrada"});
  }

  const perimetro = (2 * (base + altura)).toFixed(2);
  const superficie = (base * altura).toFixed(2);

  await db.execute("UPDATE ejercicio1 SET base = ?, altura = ?, perimetro = ?, superficie = ? WHERE id = ?",[base, altura, perimetro, superficie, id]);

  res.json({success: true, data: {id, base, altura, perimetro, superficie}});

});

//DELETE

router.delete("/:id",validarId,verificarValidaciones, async (req, res) => {

  const id = req.params.id;

  await db.execute("DELETE FROM ejercicio1 WHERE id=?", [id]);
  res.json({ success: true, data: id });
});

export default router;