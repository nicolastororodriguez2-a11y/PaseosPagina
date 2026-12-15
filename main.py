from fastapi import FastAPI,Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import modelo
import controlador


app=FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:5501",
        "http://localhost:5501",
        "null",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

modelo.crear_tablas()

@app.post("/paseadores")
def crear_paseador(datos:dict = Body()):
    return controlador.crear_paseador(datos)


@app.get("/paseadores")
def consulta_paseadores():
    return controlador.consultar_paseadores_controlador()

@app.get("/paseadores/{nombre}")
def consultar_paseador(nombre:str):
    return controlador.consultar_paseador_controlador(nombre)

@app.put("/paseadores/{id}")
def actualizar_paseador(id:int,datos:dict=Body()):
    return controlador.actualizar_paseador_controlador(id,datos)

@app.delete("/paseadores/{id}")
def eliminar_paseador(id:int):
    return controlador.eliminar_paseador_controlador(id)

# MAIN MASCOTA

@app.post("/mascotas")
def crear_mascota(datos:dict = Body()):
    return controlador.crear_mascotas(datos)


@app.get("/mascotas")
def consulta_mascotas():
    return controlador.consultar_mascotas_controlador()

@app.get("/mascotas/{nombre}")
def consultar_mascota(nombre:str):
    return controlador.consultar_mascota_controlador(nombre)

@app.put("/mascotas/{id}")
def actualizar_mascota(id:int,datos:dict=Body()):
    return controlador.actualizar_mascota_controlador(id,datos)

@app.delete("/mascotas/{id}")
def eliminar_mascota(id:int):
    return controlador.eliminar_mascota_controlador(id)


# MAIN CITAS

@app.post("/citas")
def crear_cita(datos:dict = Body()):
    return controlador.crear_cita(datos)


@app.get("/citas")
def consulta_citas():
    return controlador.consultar_citas_controlador()

@app.get("/citas/{id}")
def consultar_cita(id:int):
    return controlador.consultar_cita_controlador(id)

@app.put("/citas/{id}")
def actualizar_cita(id:int,datos:dict=Body()):
    return controlador.actualizar_cita_controlador(id,datos)

@app.delete("/citas/{id}")
def eliminar_cita(id:int):
    return controlador.eliminar_cita_controlador(id)


app.mount("/", StaticFiles(directory="vista", html=True), name="vista")
