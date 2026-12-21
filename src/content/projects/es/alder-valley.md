---
title: Dotación de enfermería en un hospital, de los costos al cronograma
summary: Un hospital comunitario duplicó su gasto en enfermeros de agencia en un año y nadie sabía por qué. Revisé 45.000 turnos contra el ratio legal, probé las cuatro teorías del equipo, calculé cuántos enfermeros conviene contratar y armé con optimización un cronograma de dos semanas 20% más barato que el de la jefa de unidad.
lang: es
page: staffing-enfermeria
date: 2026-11-05
cover: /projects/alder-valley/cover-es.png
tools: [Python, pandas, NumPy, matplotlib, PuLP, HiGHS, Jupyter, JavaScript]
embed: /projects/alder-valley/board.html
embedHeight: 1320
caseStudy: /projects/alder-valley/case.html
simulated: true
highlights:
  - { value: "16,8%", label: "de los turnos bajo el ratio legal, mientras el 17,8% tenía gente de más" }
  - { value: "14 ingresos", label: "recomendados: +US$344k por año netos de sueldos y cargas" }
  - { value: "−20%", label: "costo del cronograma óptimo de 3N contra el borrador, sin romper ninguna regla" }
---

## El problema
Alder Valley es un hospital comunitario con cinco unidades de internación. La ley estatal fija un mínimo de enfermeros por paciente en cada turno, y cuando falta gente las salidas son horas extra, el pool flotante, una agencia o trabajar por debajo del ratio. El gasto en agencia pasó de **US$1,29 millones en 2025 a un ritmo de US$3,0 millones en 2026**, y el comité de finanzas le pidió explicaciones a la directora de enfermería. Cada uno tenía su teoría: la UTI no logra contratar, el 5.º piso perdió la mitad del equipo después del cambio de jefatura, 3N se complicó al pasar a step-down, la gente falta los fines de semana.

## Lo que hice
- **Una tabla limpia por turno** (45.223, de personal propio y de agencia): IDs de empleado con ceros perdidos, horarios en tres formatos y dos husos, las noches del cambio de hora de 11 y 13 horas, más de 40 formas de escribir el nombre de una unidad, y una agencia que **facturó dos veces 18 turnos (US$31.466)**.
- **Cumplimiento del ratio turno por turno**, con el pico de pacientes de cada turno y el cambio de 3N de 1:4 a 1:3 en abril. Uno de cada seis turnos quedó corto, pero casi otro tanto tenía gente de más: 342 turnos de agencia se pagaron en turnos que ya estaban cubiertos.
- **Las cuatro teorías, con datos**: la UTI y el 5.º piso explican la mayor parte del aumento, 3N quedó sin presupuesto para los 8,4 puestos nuevos que le exige el ratio, y el efecto fin de semana es chico.
- **Contratar o pagar agencia**: costo completo de un enfermero propio (cargas, diferencial nocturno, orientación de US$12.000, meses hasta cubrir el puesto) contra un turno de agencia de US$460-660 más caro. Con eso, cuántos ingresos conviene por unidad y en cuánto se pagan.
- **Un cronograma óptimo** para las dos semanas de 3N con programación lineal entera (PuLP + HiGHS): 41 enfermeros, ratio cubierto en cada turno, descansos, francos pedidos y límites de horas, minimizando horas extra, pool y agencia.

![Gasto en agencia por unidad y mes](/projects/alder-valley/spend-es.png)
*El salto empieza a fines de 2025 en la UTI y el 5.º piso; desde abril se suma 3N.*

## Resultado
La recomendación es **14 ingresos (7 en la UTI, 6 en 3N y 1 en Clínica 4)**: cuestan US$443.000 de una vez, cada uno se paga en 10 a 12 meses y el plan completo ahorra unos US$344.000 netos por año. En el 5.º piso y pediatría no conviene contratar: el problema allí es de retención y de estacionalidad. El cronograma del modelo cuesta **US$70.241 contra US$87.633 del borrador**, que además rompía 11 reglas y 18 francos pedidos; el modelo no rompe ninguno.

![Costo del cronograma: borrador contra modelo](/projects/alder-valley/schedule-es.png)

Abajo podés recorrer el tablero: el ratio de cada unidad mes a mes, el cálculo de contratar contra agencia con tus propios supuestos y el cronograma de 3N turno por turno, con cada regla que rompía el borrador. El caso completo explica la limpieza, cada teoría y el modelo de optimización.
