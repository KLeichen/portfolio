---
title: Impacto causal de un club de lavado ilimitado
summary: Una cadena de 22 lavaderos en Phoenix lanzó una membresía mensual en 12 sedes y tenía tres números distintos sobre si funcionaba (+21%, "se come las ventas", +16 puntos). Con diferencia en diferencias separé el efecto del club de todo lo demás que pasó en 2026 y lo traduje a dólares para decidir la expansión.
lang: es
page: club-lavado
date: 2026-12-03
cover: /projects/brightwater/cover-es.png
tools: [Python, pandas, NumPy, statsmodels, matplotlib, Jupyter, JavaScript]
embed: /projects/brightwater/club.html
embedHeight: 960
caseStudy: /projects/brightwater/case.html
simulated: true
highlights:
  - { value: "+US$16k", label: "de margen por sede por mes una vez asentado el club (rango US$13-19k)" }
  - { value: "+21% → +8%", label: "el crecimiento que veía el dueño, contra el que realmente es del club" }
  - { value: "US$554k", label: "ganados hasta noviembre, netos de software y lanzamiento" }
---

## El problema
Brightwater tiene 22 lavaderos en Phoenix. En 2026 lanzó el **Unlimited Wash Club** (US$24,99 o US$39,99 por mes, lavados ilimitados) en 7 sedes en mayo y en 5 más en agosto. El dueño decía que las sedes con club **subieron 21%**, los encargados que el club **se comía los lavados sueltos** y finanzas que sumaba **16 puntos** contra las otras sedes. Antes de gastar US$6.000 por sede más US$450 por mes para llevarlo a las 10 sedes restantes, la VP de Operaciones necesitaba saber qué hizo el club, en dólares.

## Qué hice
- **Una tabla limpia sede × mes** uniendo el POS (dos formatos de exportación, 180 filas duplicadas, 31 días sin sincronizar, una sede con los ingresos en centavos) con la facturación de la membresía, que estaba en otro sistema y con los nombres de sede tipeados a mano. Los lavados de socios entran al POS a US$0: sin unir las dos fuentes, el club parece una pérdida.
- **Comparaciones justas:** saqué una sede con obras en la calle durante 10 meses, una que cerró seis semanas, dos sedes de comparación a las que les abrió un competidor al lado y una donde el club y el competidor llegaron casi a la vez.
- **Diferencia en diferencias por imputación** (Borusyak, Jaravel y Spiess, 2024): aprendí de todos los meses *sin* club cómo se mueve cada sede con la cadena y predije cada mes con club "como si no lo tuviera". Rangos con bootstrap por sede, efecto mes a mes desde el lanzamiento, dos placebos y ocho variantes del modelo.
- **De ingresos a margen y a decisión:** US$1,40 por lavado, recupero del lanzamiento y una proyección del primer año para cada una de las 10 sedes restantes.

![Sedes de mayo: lo real contra lo que habrían vendido sin el club](/projects/brightwater/actual-es.png)
*Antes del lanzamiento el modelo calza casi perfecto; después aparece la brecha que es del club.*

## Resultado
Los tres números eran aritmética correcta con la comparación equivocada. El +21% mezclaba la suba de precios, el crecimiento de toda la cadena y una sede que volvía de las obras (+62% sola); lo que es del club es **~8 puntos**. El club suma **+US$15,4k de ingresos por sede por mes** en promedio (+6%) y **+US$16k de margen** desde el tercer mes. Los encargados tenían razón en que se pierden lavados sueltos, pero por cada uno aparecen ~3,5 lavados de socios y las cuotas lo compensan con creces. El lanzamiento se paga en dos meses.

![Efecto del club por meses desde el lanzamiento](/projects/brightwater/effect-es.png)
*Cero antes, caída en el mes de la promo a US$1 y rampa después.*

Recomendé **lanzar en las 6 sedes express** (~US$600k de margen en el primer año) y **escalonar las 4 sedes flex**, donde nunca se probó el club: el punto de equilibrio es apenas 0,6% y dejar dos para después mantiene un grupo de comparación. La clienta lo aprobó sin cambios.

Más abajo podés explorar cada sede, el efecto en el tiempo, las tres afirmaciones y una calculadora de la expansión. El caso completo explica el método paso a paso con gráficos interactivos.
