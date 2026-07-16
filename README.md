# Editor De Precios

Herramienta estatica para capturar precios generales por codigo de producto.
Publicada en GitHub Pages; tambien funciona abriendo `index.html` directo como
archivo local (el avance de cada origen se guarda en su propio `localStorage`).

## Uso

1. Abrir `index.html` (local o en GitHub Pages).
2. Seleccionar un producto y agregar rangos con `Desde cantidad` y
   `Precio unitario`. `Editar` permite corregir una fila ya agregada.
3. `Completado y siguiente` (verde) cierra el producto y avanza.
4. `Siguiente` (gris) avanza dejando el producto como **faltante**: falta
   completarlo, pero no hace falta comprarlo. `Quitar faltante` revierte.
5. `Falta comprar` (o la tecla `C`) marca el producto en amarillo como
   recordatorio de comprarlo para conocer su costo real. Los marcados no
   entran en `Siguiente pendiente`.
6. Etiquetas: verde = completado, amarillo = comprar, gris = faltante. El
   selector `Etiqueta` filtra la lista por estado.
7. Descargar `precios.csv` al terminar.

## Archivos

- `index.html`: interfaz.
- `productos.csv`: lista de codigos y nombres.
- `productos-data.js`: misma lista en formato JavaScript para que el editor
  tambien funcione al abrirlo directo como archivo local.
- `items_.xlsx`: Excel fuente para regenerar la lista de productos.

## Actualizar la lista de productos

`productos.csv` y `productos-data.js` NO se editan a mano. Se regeneran desde
`items_.xlsx`, dentro de este mismo repo:

```bash
npm run sync-products
```

Requiere tener LibreOffice instalado, porque el script lo usa para leer el
Excel sin depender de otro proyecto.

El script lee las columnas `CODIGO INTERNO` y `DESCRIPCIÓN`, filtra por defecto
codigos desde `5000`, elimina duplicados por codigo y escribe:

- `productos.csv`
- `productos-data.js`

Si el Excel fuente tiene otro nombre:

```bash
SOURCE_XLSX=items.xlsx npm run sync-products
```

Si se necesita incluir codigos menores a `5000`:

```bash
MIN_CODE=0 npm run sync-products
```

Despues de regenerar, abrir `index.html` muestra la lista nueva. Para publicar
la version web, hacer commit + push en este repo para que GitHub Pages se
actualice.

## Analisis historico

El analisis de ventas historicas y su dashboard estan separados en el proyecto
hermano `../vidra-precios-analytics`. Este repo queda solo para capturar y
publicar rangos de precios.


## Salida

El archivo descargado tiene este formato:

```csv
codigo,min_qty,precio
5000,1,1.50
5000,100,1.20
```

Los productos saltados o sin rangos validos no se exportan. La marca
`Falta comprar` es solo un recordatorio local y no afecta el CSV.
