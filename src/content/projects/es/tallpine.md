---
title: Elasticidad de precios y un plan de tarifas 2027 para una cadena de depósitos
summary: Una cadena de 12 depósitos fijaba sus tarifas a ojo y el fundador estaba seguro de que el precio no importaba. Analicé dos experimentos aleatorios que nadie había mirado, medí cuánto reacciona cada tamaño de unidad al precio y armé un plan de tarifas 2027 que suma unos US$12.700 por mes el primer año y respeta la ocupación que exige el banco.
lang: es
page: precios-storage
date: 2026-12-10
cover: /projects/tallpine/cover-es.png
tools: [Python, pandas, statsmodels, NumPy, matplotlib, Jupyter, JavaScript]
embed: /projects/tallpine/planner.html
embedHeight: 960
caseStudy: /projects/tallpine/case.html
simulated: true
highlights:
  - { value: "−2,1 / −0,7", label: "elasticidad de unidades chicas vs. grandes: +10% en una 5×5 pierde 18% de ingresos, en una 10×30 solo 6%" }
  - { value: "+US$12,7k → +US$29k", label: "ganancia extra por mes en 2027 y cuando todos los inquilinos pagan las tarifas nuevas" }
  - { value: "86,1%", label: "ocupación mínima de 12 meses con el plan (el banco exige 85%)" }
---

## El problema
Tallpine Self Storage tiene 12 depósitos y unas 5.400 unidades alrededor de Raleigh-Durham. Cada encargado fijaba a ojo la **tarifa de calle** para clientes nuevos y los **aumentos** a quienes ya alquilan. El argumento del fundador: *"Todos los abriles subimos y mayo es nuestro mejor mes. Subí todo un 10%."* La directora de operaciones no estaba convencida y necesitaba un plan 2027 en dólares para la reunión de presupuesto. La buena noticia: en 2025 habían corrido dos tests aleatorios (tarifas al azar ±10-20% y aumentos al azar de 0 a 18%) que nadie había analizado.

## Qué hice
- **Limpieza** de un libro de alquileres que cambió de sistema a mitad de camino: 166 alquileres importados dos veces, tres formas de escribir una sede, 24 formas de escribir 6 tamaños, dos formatos de fecha, "1900-01-01" para "sigue alquilando" y un error de tipeo de US$1.560. Control: el 99,94% de los primeros alquileres coincide con la tarifa publicada.
- **Revisé la teoría del fundador.** Mayo le gana a abril por la temporada de mudanzas: en 2025, el año *sin* aumento en abril, mayo subió igual 25%, lo mismo que en los años con aumento.
- **Medí la sensibilidad al precio** con el test aleatorio y una regresión de Poisson con efectos fijos, dejando afuera las semanas en que un tamaño estaba lleno (un depósito lleno no puede recibir más clientes, y eso esconde el efecto).
- **Medí cuánto cuesta cada aumento** en bajas contra el grupo de 0%, con curvas de supervivencia y un modelo de riesgos por tramos: los aumentos adelantan bajas en los primeros 6 meses.
- **Simulé** mes a mes las 72 combinaciones sede × tamaño para pasar de elasticidades a dólares, con el tope de 95% por sede y el piso de 85% del banco incluso en el escenario pesimista.

![Ingresos nuevos por mes en tres años](/projects/tallpine/walt-es.png)
*En 2025 no hubo aumento en abril y mayo subió igual 25%: es la temporada, no el precio.*

## Resultado
Bajar 5% las 5×5, mantener las 5×10 y 10×15, subir 7,5% las 10×10, 10% las 10×20 y 15% las 10×30, más un aumento estándar de 14% en lugar del 2-23% de los encargados. Unos **+US$12.700 por mes en 2027**, que llegan a **+US$29.000** cuando rotan los inquilinos, sin bajar nunca del límite del banco. La clienta lo aprobó y lo llevó al presupuesto 2027, con una regla de control para la suba de las 10×30.

![Ganancia extra por mes por tamaño de unidad](/projects/tallpine/plan-es.png)

Abajo podés armar tu propio plan con el mismo simulador (probá el "+10% a todo" del fundador y mirá la prueba del banco). El caso completo explica cada paso con gráficos interactivos.
