---
title: Control de calidad y causa raíz en una planta de inyección
summary: Una planta de tapas plásticas pasó de 5 a 61 reclamos por mes de su mayor cliente, que amenazó con irse. Con gráficos de control y 223 reclamos rastreados hasta la corrida que los fabricó, encontré las tres causas reales, desmentí cuatro teorías del equipo y armé un plan que vuelve a ~5 reclamos por mes.
lang: es
page: control-calidad-moldeo
date: 2026-12-17
cover: /projects/kestrel/cover-es.png
tools: [Python, pandas, statsmodels, SciPy, matplotlib, Jupyter, JavaScript]
embed: /projects/kestrel/board.html
embedHeight: 1000
caseStudy: /projects/kestrel/case.html
simulated: true
highlights:
  - { value: "61 → ~5", label: "reclamos por mes, hoy y con el plan (límite del cliente: 10)" }
  - { value: "~US$90k", label: "ahorrados por mes, por US$22.300 + US$2.800/mes" }
  - { value: "7 semanas", label: "antes habría avisado la regla de vigilancia que dejé" }
---

## El problema
Kestrel fabrica unos 10 millones de tapas por mes en 6 prensas de inyección. Su mayor cliente, una marca de cosmética que compra US$1,9 millones por año, empezó a recibir tapas rajadas y tapas que no cierran: **de 5 reclamos por mes en primavera a 61 en octubre**, y una advertencia formal de llevarse el negocio si no bajaban de 10 antes de marzo. Cada uno tenía su teoría: el verano húmedo, el turno noche, un operario nuevo. Compras juraba que la resina más barata no podía ser, porque sus certificados estaban en especificación.

## Lo que hice
- **Una tabla limpia por corrida** (4.727): IDs de inspección en dos formatos según el tablet, inspecciones guardadas dos veces, la P6 midiendo en Fahrenheit, reclamos duplicados por teléfono y códigos de lote tipeados de cinco formas. El código nocturno trae una trampa: la impresora usa la fecha del calendario, así que una tapa de las 3 a. m. viene de la corrida que empezó el día anterior.
- **Gráficos de control p** por prensa, defecto y semana: separé las señales viejas y ya resueltas de las que siguen activas.
- **Causa raíz con una regresión binomial** sobre todas las corridas, que prueba cada teoría con las demás fijas, y **cada reclamo rastreado hasta su corrida**, para medir si la inspección final hacía su trabajo (dejó pasar el 97% de las corridas que terminaron en reclamo).
- **Plan con precio**: los reclamos crecen con el cuadrado de la tasa de defectos, y llegan 9 a 45 días después de fabricar. Con eso proyecté mes a mes cuándo baja el número que ve el cliente.

![Fisuras por resina y estado del secador, y humedad de cada lote](/projects/kestrel/resin-es.png)
*La resina barata llega 2,5 veces más húmeda: duplica las fisuras aun con el secador bien.*

## Resultado
Tres causas explican casi todo: **el secador de la prensa 4 fallando desde agosto** (su alarma se silenció subiendo el límite), **un molde gastado** cuyas fallas se mudaron con él de prensa y **la resina más barata, que llega más húmeda**. Humedad, turno noche y el operario nuevo: sin efecto. El plan cuesta US$22.300 más US$2.800 por mes, ahorra unos US$90.000 por mes y baja los reclamos a ~5 a tiempo para la fecha límite. Dejé además una regla diaria que habría avisado del secador siete semanas antes de la ola de reclamos.

![Reclamos por mes, arreglo por arreglo](/projects/kestrel/plan-es.png)

Abajo podés recorrer los gráficos de control de las 6 prensas, rastrear cualquier reclamo hasta su corrida, mover las fechas del plan y probar otros límites para la regla. El caso completo está escrito como un informe 8D, el formato estándar de resolución de problemas en manufactura.
