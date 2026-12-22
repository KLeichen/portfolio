---
title: Un recomendador de libros para el newsletter de una librería independiente
summary: Cinco librerías mandaban los mismos seis libros a 8.000 socios. Con casi tres años de ventas armé un recomendador (EASE + sagas + autores), lo probé de forma justa contra lo que la librería ya hacía y entregué la lista de enero con un motivo por libro. En la prueba, 46 de cada 100 socios compraron uno de sus seis libros, contra 4 con los staff picks.
lang: es
page: recomendaciones-libros
date: 2026-12-22
cover: /projects/lanternfield/cover-es.png
tools: [Python, pandas, NumPy, SciPy, matplotlib, Jupyter, JavaScript]
embed: /projects/lanternfield/desk.html
embedHeight: 900
caseStudy: /projects/lanternfield/case.html
simulated: true
highlights:
  - { value: "46 vs 4", label: "socios de cada 100 que compraron uno de sus 6 libros recomendados, contra los staff picks (prueba nov-dic)" }
  - { value: "+US$4,6k", label: "ganancia extra por mes estimada con el email personalizado (rango US$1,9k–5,4k)" }
  - { value: "4.896", label: "emails de enero listos, con motivo impreso y 0 reglas rotas" }
---

## El problema
Lanternfield Books tiene cinco librerías en Oregon y una tienda web, y unos 8.000 socios en su tarjeta de descuento. Todos los meses les manda un email llamado *Picked for You*, pero todos recibían los mismos seis libros elegidos por el staff: lo abría el 38% y compraba 1 de cada 85. La responsable de marketing quería un email de enero de verdad personalizado, y números para convencer al dueño, que pensaba que bastaba con *"mandar más libros de los autores que ya compraron"*.

## Qué hice
- **Limpieza:** uní 3.491 ISBN en 2.243 libros (tapa dura, rústica y audiolibro del mismo libro, con títulos y autores escritos distinto), uní 158 socios anotados dos veces, descarté la tarjeta de la casa que los cajeros usaban en 2024 y saqué del perfil de gustos las devoluciones y los regalos (con y sin ticket).
- **Cómo leen:** el socio típico lee 62% en un solo género, y las sagas son la mitad de todo lo que se compra; el 59% de quienes compran el libro 1 compran el 2.
- **Una prueba justa:** recomendé con lo que se sabía el 31 de octubre y miré qué compró cada socio del 1 de noviembre al 20 de diciembre. Los ajustes se eligieron antes, en septiembre-octubre.
- **Siete recomendadores:** staff picks, más vendidos, la regla del dueño (mismos autores), perfil de géneros, item-kNN, **EASE** (un modelo libro→libro con solución cerrada) y un **híbrido**: EASE + el próximo libro de cada saga + autores favoritos.
- **Socios nuevos:** con los géneros que marcan al anotarse, los aciertos se triplican.
- **Valor:** usé seis meses del newsletter como experimento natural (a algunos socios un staff pick les calzaba justo) para medir cuánto se compra desde el email según qué tan bien encaja el libro.

![Socios de cada 100 que compraron uno de sus seis libros](/projects/lanternfield/score-es.png)
*Prueba justa, noviembre-diciembre 2026: el híbrido acierta para 46 de cada 100 socios; los staff picks, para 4.*

## Resultado
La lista de enero cubre a 4.896 socios, con seis libros cada uno y un motivo impreso (*"Sigue la saga…"*, *"Más de este autor…"*, *"Porque leíste…"*), sin libros que ya tengan en ningún formato, sin agotados, con máximo dos por autor y sin saltear libros de una saga. Se estiman unos **550 libros por mes vendidos desde el email** contra ~40 con los staff picks: **+US$4.600 de ganancia por mes** (rango US$1.900–5.400). Contra la "verdad" de los datos sintéticos, la lista logra 12,5 veces las compras de los staff picks y el 86% de lo mejor posible. Recomendé confirmarlo con un 10% de socios de control durante dos meses.

![Compras desde el email según qué tan bien encaja el libro](/projects/lanternfield/curve-es.png)

Abajo podés abrir el email de cualquier socio de la prueba, ver qué compró después y comparar las listas. El caso completo explica cada paso.
