CREATE DATABASE IF NOT EXISTS notas;

USE notas;

CREATE TABLE alumnos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50),
    nota1 DECIMAL(3,1),
    nota2 DECIMAL(3,1),
    nota3 DECIMAL(3,1),
    promedio DECIMAL(3,1)
);

INSERT INTO alumnos (nombre, nota1, nota2, nota3, promedio) VALUES ('Juan Pérez', 5.5, 6.0, 4.5, 5.3);
INSERT INTO alumnos (nombre, nota1, nota2, nota3, promedio) VALUES ('María González', 3.5, 4.0, 3.0, 3.5);
INSERT INTO alumnos (nombre, nota1, nota2, nota3, promedio) VALUES ('Pedro Soto', 6.5, 7.0, 6.0, 6.5);