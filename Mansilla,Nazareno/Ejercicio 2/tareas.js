import express from "express";
import { db } from "./db.js"
import { validarId, verificarValidaciones } from "./validaciones.js";
import {query, body} from "express-validator";

const router = express.Router();

const validarTarea=[
  body("tarea").isAlpha("es-ES",{ignore: " "}).isLength({max:45}).withMessage("La tarea debe existir y ser caracteres"),
  body("estado").isInt({min:0,max:1}).withMessage("El estado debe existir y ser 0 o 1")
]

const validarFiltros=[
  query("estado").isInt({min:0,max:1}).optional()
]

//GET y filtro

router.get("/",validarFiltros,verificarValidaciones, async (req, res) => {

  let parametros = [];
  let sql = "SELECT * FROM ejercicio2";

  const {estado} = req.query;

  if (estado !== undefined){

    let mensaje = "";

  if (estado == 0){
      mensaje = "No completada";
    } else {
      mensaje = "Completada";
    }
    sql += " WHERE estado = ?";
    parametros.push(mensaje);
  }

  const [rows] = await db.execute(sql, parametros);

  
  res.json({success: true, data: rows});

});

//GET con id

router.get("/:id",validarId,verificarValidaciones, async (req, res) => {

  const id = Number(req.params.id);

  const [validarExistencia] = await db.execute("SELECT * FROM ejercicio2 WHERE id = ?", [id]);

  if (validarExistencia.length === 0){
    return res.status(404).json({success: false, message: "Tarea no encontrada"});
  }

  const [rows] = await db.execute("SELECT * FROM ejercicio2 WHERE id = ?", [id]);

  res.json({success: true, data: rows});

});



//POST
router.post("/",validarTarea,verificarValidaciones, async (req, res) => {

    const {tarea, estado} = req.body;

    const [validacion] = await db.execute("SELECT * FROM ejercicio2 WHERE tarea = ?", [tarea]);

    if (validacion.length > 0){
      return res.status(400).json({sucess: false, message: "Tarea existente"});
    }

    let mensaje = "";

    if (estado === 0){
      mensaje = "No completada";
    } else {
      mensaje = "Completada";
    }

    const [result] = await db.execute("INSERT INTO ejercicio2 (tarea, estado) VALUES (?,?)", [tarea, mensaje])


    res.json({success: true, data: {id: result.insertId, tarea, mensaje}});

});

//PUT

router.put("/:id",validarId,validarTarea , verificarValidaciones, async (req, res) => {

  const id = req.params.id;

  const {tarea, estado} = req.body;

  const [validarTarea] = await db.execute("SELECT * FROM ejercicio2 WHERE id= ?",[id]);

  if (validarTarea.lenght === 0){
    return res.status(404).json({success: false, message: "Tarea no encontrada"});
  }

  let mensaje = "";

    if (estado === 0){
      mensaje = "No completada";
    } else {
      mensaje = "Completada";
    }

  await db.execute("UPDATE ejercicio2 SET tarea = ?, estado = ? WHERE id = ?",[tarea,mensaje,id]);

  res.json({success: true, data: {id, tarea, mensaje}});

});

//DELETE

router.delete("/:id",validarId,verificarValidaciones, async (req, res) => {
  // Obtengo id
  const id = req.params.id;

  const [validarExistencia] = await db.execute("SELECT * FROM ejercicio2 WHERE id = ?", [id]);

  if (validarExistencia.lenght === 0){

    return res.status(404).json({success: false, message: "Tarea no encontrada"});
  }

  await db.execute("DELETE FROM ejercicio2 WHERE id=?", [id]);
  res.json({ success: true, data: id });
});

export default router;