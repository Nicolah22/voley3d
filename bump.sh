#!/bin/sh
# Cambia la versión de los archivos en index.html para que los celulares no usen copias viejas guardadas
V=$(date +%y%m%d%H%M)
sed -i -E "s#(src=\"js/[a-z-]+\.js)(\?v=[0-9]+)?\"#\1?v=$V\"#g; s#(href=\"css/main\.css)(\?v=[0-9]+)?\"#\1?v=$V\"#" index.html
echo "versión $V"
