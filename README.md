# Portfolio de Alex Cortell

[Español](https://alex-cortell.github.io/Portfolio/) · [English](https://alex-cortell.github.io/Portfolio/en/)

Portfolio estático en HTML, CSS y JavaScript nativo, sin dependencias de ejecución ni proceso de compilación.

## Vista previa local

Desde la raíz del repositorio:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Abre [la versión en español](http://127.0.0.1:8000/) o [la versión en inglés](http://127.0.0.1:8000/en/). Si cambias un proyecto, revisa su ficha en `index.html` y `en/index.html`. Ambas páginas usan `assets/css/portfolio.css`. El CV se sirve desde `documents/alexcv.pdf`. El contenido y los enlaces funcionan sin JavaScript. `assets/js/portfolio.js` añade el progreso de lectura, la sección activa y la detección de capturas visibles. En pantallas amplias, el desplazamiento vertical recorre la exposición de proyectos en horizontal. En pantallas táctiles o con movimiento reducido, la exposición se puede recorrer con desplazamiento horizontal nativo. Las transiciones respetan la preferencia del sistema para reducir el movimiento.

## Publicación e indexación

GitHub Pages publica la raíz de la rama `main`. Tras publicar, comprueba que las dos páginas, el CV y el [sitemap](https://alex-cortell.github.io/Portfolio/sitemap.xml) respondan correctamente.

1. Añade y verifica en Google Search Console una propiedad de prefijo de URL para `https://alex-cortell.github.io/Portfolio/`.
2. Envía `sitemap.xml` desde el apartado **Sitemaps**.
3. Inspecciona la URL principal y `/Portfolio/en/`. Ejecuta la prueba de URL publicada y solicita la indexación de cada página.

El archivo `robots.txt` del repositorio se publica bajo `/Portfolio/`. Google consulta las reglas en `/robots.txt` del dominio, por lo que el sitemap se envía directamente desde Search Console. [Documentación de robots.txt](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec)
