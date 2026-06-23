# Editor De Precios

Herramienta estatica para capturar precios generales por codigo de producto.

## Uso

1. Publicar esta carpeta en GitHub Pages o servirla con un servidor estatico.
2. Abrir `index.html`.
3. Seleccionar un producto.
4. Agregar rangos con `Desde cantidad` y `Precio unitario`.
5. Usar `Siguiente pendiente` o `Saltar producto`.
6. Descargar `precios.csv` al terminar.

## Archivos

- `index.html`: interfaz.
- `productos.csv`: lista de codigos y nombres precargada desde el CSV de clasificacion.
- `productos-data.js`: misma lista en formato JavaScript para que el editor tambien funcione al abrirlo directo como archivo local.

## Salida

El archivo descargado tiene este formato:

```csv
codigo,min_qty,precio
5000,1,1.50
5000,100,1.20
```

Los productos saltados o sin rangos validos no se exportan.
