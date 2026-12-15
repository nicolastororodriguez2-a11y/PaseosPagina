import sqlite3


def conectar():
    conexion = sqlite3.connect("paseadores.db")
    conexion.row_factory = sqlite3.Row
    conexion.execute("PRAGMA foreign_keys = ON")
    return conexion


def crear_tablas():
    conexion = conectar()
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS paseadores (
            id       INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre   TEXT    NOT NULL,
            telefono TEXT    NOT NULL,
            zona     TEXT    NOT NULL,
            precio   INTEGER NOT NULL
        )
    """)
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS mascotas (
            id     INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT    NOT NULL,
            raza   TEXT    NOT NULL,
            edad   INTEGER NOT NULL,
            dueno  TEXT    NOT NULL
        )
    """)
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS citas (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            mascota_id  INTEGER NOT NULL,
            paseador_id INTEGER NOT NULL,
            fecha       TEXT    NOT NULL,
            estado      TEXT    NOT NULL DEFAULT 'pendiente',
            FOREIGN KEY (mascota_id)  REFERENCES mascotas(id),
            FOREIGN KEY (paseador_id) REFERENCES paseadores(id)
        )
    """)
    conexion.close()
   
   
   
   
def guardar_paseador(nombre,telefono,zona,precio):  
        conexion=conectar()
        cursor=conexion.execute("INSERT INTO paseadores(nombre,telefono,zona,precio) VALUES(?,?,?,?)",
        (nombre,telefono,zona,precio))
        conexion.commit()
        conexion.close()
        return cursor.lastrowid

def consultar_paseadores_modelo():
     conexion=conectar()
     registro_paseadores=conexion.execute("SELECT * FROM paseadores").fetchall()
     conexion.close()
     lista_registros=[]
     for rp in registro_paseadores:
          lista_registros.append(dict(rp))
     return lista_registros

def consultar_paseador_modelo(nombre):
     conexion=conectar()
     consulta_paseador=conexion.execute("SELECT * FROM paseadores WHERE nombre=?",(nombre,)).fetchone()
     conexion.close()
     if consulta_paseador is None:
          return None
     return dict(consulta_paseador)


def actualizar_paseador_modelo(id,nombre,telefono,zona,precio):
     conexion=conectar()
     conexion.execute("UPDATE paseadores SET nombre=?,telefono=?,zona=?,precio=? WHERE id=?",(nombre,telefono,zona,precio,id))
     conexion.commit()
     conexion.close()


def eliminar_paseador(id):
     conexion=conectar()
     conexion.execute("DELETE FROM citas WHERE paseador_id=?",(id,))
     conexion.execute("DELETE FROM paseadores WHERE id=?",(id,))
     conexion.commit()
     conexion.close()


# MASCOTAS MODELO
def guardar_mascota(nombre,raza,edad,dueno):  
        conexion=conectar()
        cursor=conexion.execute("INSERT INTO mascotas(nombre,raza,edad,dueno) VALUES(?,?,?,?)",
        (nombre,raza,edad,dueno))
        conexion.commit()
        conexion.close()
        return cursor.lastrowid


def consultar_mascotas_modelo():
     conexion=conectar()
     registro_mascotas=conexion.execute("SELECT * FROM mascotas").fetchall()
     conexion.close()
     lista_mascotas=[]
     for rm in registro_mascotas:
          lista_mascotas.append(dict(rm))
     return lista_mascotas


def consultar_mascota_modelo(nombre):
     conexion=conectar()
     consulta_mascota=conexion.execute("SELECT * FROM mascotas WHERE nombre=?",(nombre,)).fetchone()
     conexion.close()
     if consulta_mascota is None:
          return None
     return dict(consulta_mascota)

def actualizar_mascota_modelo(id,nombre,raza,edad,dueno):
     conexion=conectar()
     conexion.execute("UPDATE mascotas SET nombre=?,raza=?,edad=?,dueno=? WHERE id=?",(nombre,raza,edad,dueno,id))
     conexion.commit()
     conexion.close()

def eliminar_mascota(id):
     conexion=conectar()
     conexion.execute("DELETE FROM citas WHERE mascota_id=?",(id,))
     conexion.execute("DELETE FROM mascotas WHERE id=?",(id,))
     conexion.commit()
     conexion.close()


# MODELO CITAS
def guardar_cita(mascotas_id,paseador_id,fecha,estado):  
        conexion=conectar()
        cursor=conexion.execute("INSERT INTO citas(mascota_id,paseador_id,fecha,estado) VALUES(?,?,?,?)",
        (mascotas_id,paseador_id,fecha,estado))
        conexion.commit()
        conexion.close()
        return cursor.lastrowid

def consultar_citas_modelo():
     conexion=conectar()
     registro_citas=conexion.execute("SELECT * FROM citas").fetchall()
     conexion.close()
     lista_citas=[]
     for rc in registro_citas:
          lista_citas.append(dict(rc))
     return lista_citas

def consultar_cita_modelo(cita_id):
     conexion=conectar()
     consulta_cita=conexion.execute("SELECT * FROM citas WHERE id=?",(cita_id,)).fetchone()
     conexion.close()
     if consulta_cita is None:
          return None
     return dict(consulta_cita)


def actualizar_cita_modelo(id,mascota_id,paseador_id,fecha,estado):
     conexion=conectar()
     conexion.execute("UPDATE citas SET mascota_id=?,paseador_id=?,fecha=?,estado=? WHERE id=?",(mascota_id,paseador_id,fecha,estado,id))
     conexion.commit()
     conexion.close()


def eliminar_cita(id):
     conexion=conectar()
     conexion.execute("DELETE FROM citas WHERE id=?",(id,))
     conexion.commit()
     conexion.close()
