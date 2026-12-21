---
title: Detección de fraude con tarjetas de combustible en una flota
summary: Una empresa de mensajería de Kansas City con 152 vehículos vio subir el gasto en combustible de US$ 80 mil a US$ 108 mil por mes y sospechaba de sus choferes. Crucé un año de pasadas de tarjeta con la telemetría y los sensores de combustible, mostré que el aumento era negocio y precio, y armé una lista de revisión que encontró un skimmer y seis vehículos con un patrón.
lang: es
page: fraude-combustible
date: 2026-11-19
cover: /projects/bluestem/cover-es.png
tools: [Python, pandas, NumPy, SciPy, folium, Jupyter, JavaScript]
embed: /projects/bluestem/desk.html
embedHeight: 900
caseStudy: /projects/bluestem/case.html
simulated: true
highlights:
  - { value: "150 / 150", label: "transacciones de arriba de la lista confirmadas como reales por la clienta" }
  - { value: "< 4%", label: "del aumento de US$ 27,7 mil por mes era fuga: el resto, más millas, camionetas nuevas y precio" }
  - { value: "10 tarjetas", label: "clonadas en un mismo surtidor; US$ 5,9 mil todavía se pueden reclamar" }
---

## El problema
Bluestem Courier opera 152 utilitarios, camiones y pickups en Kansas City. El gasto en combustible pasó de **US$ 80 mil en febrero a US$ 108 mil en octubre**, y el dueño quería saber cuánto era robo de los choferes. La gerente de flota tenía un año de transacciones de la tarjeta, telemetría diaria, eventos del sensor de combustible, despacho, visitas al taller y el registro de tarjetas por vehículo, pero nada estaba conectado.

## Qué hice
- **Audité antes de acusar:** 269 filas repetidas entre descargas, 133 autorizaciones duplicadas que se cobran una vez, 67 anulaciones, dos formatos de fecha, telemetría en UTC contra tarjetas en hora local (5 o 6 horas según el horario de verano), números de chofer mal tipeados y estaciones con coordenadas invertidas.
- **Enlacé cada pasada con su contexto** con un as-of join (qué vehículo tenía la tarjeta en ese momento), las millas del día, el sensor de combustible entre −15 y +60 minutos, el chofer despachado y el taller.
- **Descompuse el aumento** (LMDI) en más millas, 12 camionetas nuevas, precio, rendimiento y fuga. La fuga no llegó a US$ 1.000 por mes.
- **16 reglas medidas contra un grupo control** de 124 vehículos limpios, así cada regla tiene su tasa de falsas alarmas. Las reglas débiles solo cuentan si un vehículo las repite mucho más que el azar (prueba de Poisson). Las alertas se combinan en un puntaje: 1 − Π(1 − p).
- **Punto de compra común:** las 10 tarjetas usadas en Oklahoma y Texas habían pasado por la misma parada de camiones en julio: un skimmer.

![Cambio del gasto en combustible contra febrero, por causa](/projects/bluestem/spend-es.png)
*Casi todo el aumento es negocio y precio; la fuga (rojo) sube en julio y agosto, cuando se usaron las tarjetas clonadas.*

## Resultado
La clienta revisó las primeras 150 transacciones de la lista: **las 150 eran reales**. La pérdida del año es de unos **US$ 21.600 (rango US$ 20,1–23,2 mil), menos del 2% de US$ 1,12 millones** en combustible: US$ 7,9 mil de tarjetas clonadas (casi todo reclamable), ~US$ 10,9 mil en seis casos de vehículos escritos como pistas para verificar, y el resto premium y artículos de tienda. Cerré con controles de tarjeta simulados sobre el año: un tope de galones, un límite por estado y cancelar la tarjeta al vender el vehículo habrían frenado el 63% de los US$ 16,6 mil en cargas sospechosas.

![Las 10 tarjetas clonadas y el surtidor de Oak Grove](/projects/bluestem/skim-es.png)
*Todas las tarjetas comprometidas pasaron por Midway Travel Center #6 entre el 10 y el 28 de julio. Otras cuatro que pasaron por ahí conviene cambiarlas.*

Abajo está la mesa de revisión: mové el corte, apagá reglas y abrí cualquier transacción para ver su recibo, qué dicen la telemetría y el sensor, y por qué está en la lista. El caso completo recorre cada paso con gráficos interactivos.
