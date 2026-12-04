INSERT INTO categorias (nombre) VALUES 
('Estudio'),
('Cafetería'),
('Espacio Cultural');

INSERT INTO spots (nombre, categoria_id, descripcion, direccion, referencia, wifi, enchufes, latitud, longitud, calificacion) VALUES
('Biblioteca Central UT', 1, 'Salas silenciosas con clima y mesas amplias para equipo.', 'Av. Insurgentes #340', 'Frente a la plaza principal', TRUE, TRUE, 18.523400, -88.298100, 5),
('Café Literario Bahía', 2, 'Excelente café frío, música tranquila y contactos en cada mesa.', 'Blvd. Bahía #310', 'Junto al malecón', TRUE, TRUE, 18.496500, -88.301200, 5),
('Centro Cultural Bellas Artes', 3, 'Jardines abiertos, exposiciones y áreas frescas para lectura.', 'Av. Héroes #240', 'Esquina con Av. Álvaro Obregón', TRUE, FALSE, 18.504200, -88.305500, 4)