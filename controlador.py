from fastapi import HTTPException
import modelo


def revisar(datos,campos):
    for campo in campos:
        if campo not in datos:
            raise HTTPException(status_code=400,detail="no informacion en el "+campo)


def crear_paseador(datos):
    revisar(datos,["nombre","telefono","zona","precio"])
    nuevo_id=modelo.guardar_paseador(datos["nombre"],datos["telefono"],datos["zona"],datos["precio"])  

    return {"mensaje":"se creo el registro de forma correcta","id":nuevo_id} 


def consultar_paseadores_controlador():
    return modelo.consultar_paseadores_modelo()


def consultar_paseador_controlador(nombre):
    paseador= modelo.consultar_paseador_modelo(nombre)
    if paseador is None:
        raise HTTPException(status_code=404,detail="no se encontro en la bd")
    return paseador


def actualizar_paseador_controlador(id,datos):
    revisar(datos,["nombre","telefono","zona","precio"])
    modelo.actualizar_paseador_modelo(id,datos["nombre"],datos["telefono"],datos["zona"],datos["precio"])
    return {"mensaje":"datos actualizados"}

def eliminar_paseador_controlador(id):
    modelo.eliminar_paseador(id)
    return {"mensaje":"paseador eliminado"}

# MASCOTAS CONTROLADOR

def crear_mascotas(datos):
    revisar(datos,["nombre","raza","edad","dueno"])
    nuevo_id=modelo.guardar_mascota(datos["nombre"],datos["raza"],datos["edad"],datos["dueno"])  

    return {"mensaje":"se creo el registro de forma correcta","id":nuevo_id} 


def consultar_mascotas_controlador():
    return modelo.consultar_mascotas_modelo()


def consultar_mascota_controlador(nombre):
    mascota= modelo.consultar_mascota_modelo(nombre)
    if mascota is None:
        raise HTTPException(status_code=404,detail="no se encontro en la bd")
    return mascota


def actualizar_mascota_controlador(id,datos):
    revisar(datos,["nombre","raza","edad","dueno"])
    modelo.actualizar_mascota_modelo(id,datos["nombre"],datos["raza"],datos["edad"],datos["dueno"])
    return {"mensaje":"datos actualizados"}

def eliminar_mascota_controlador(id):
    modelo.eliminar_mascota(id)
    return {"mensaje":"mascota eliminada"}


# CONTROLADOR CITAS

def crear_cita(datos):
    revisar(datos,["mascota_id","paseador_id","fecha","estado"])
    nuevo_id=modelo.guardar_cita(datos["mascota_id"],datos["paseador_id"],datos["fecha"],datos["estado"])  

    return {"mensaje":"se creo el registro de forma correcta","id":nuevo_id} 


def consultar_citas_controlador():
    return modelo.consultar_citas_modelo()


def consultar_cita_controlador(cita_id):
    cita= modelo.consultar_cita_modelo(cita_id)
    if cita is None:
        raise HTTPException(status_code=404,detail="no se encontro en la bd")
    return cita


def actualizar_cita_controlador(id,datos):
    revisar(datos,["mascota_id","paseador_id","fecha","estado"])
    modelo.actualizar_cita_modelo(id,datos["mascota_id"],datos["paseador_id"],datos["fecha"],datos["estado"])
    return {"mensaje":"datos actualizados"}

def eliminar_cita_controlador(id):
    modelo.eliminar_cita(id)
    return {"mensaje":"cita eliminada"}
