---
title: Segmentación de clientes de un vivero y a quién mandarle el catálogo
summary: Un vivero con 3 locales mandaba el mismo mail a todos sus socios y el catálogo de primavera solo a los que más gastaban. Con tres años de tickets encontré siete tipos de cliente, separé a los que solo están entre temporadas de los que de verdad se perdieron, medí si el catálogo 2026 funcionó y armé la lista 2027 con un grupo de control.
lang: es
page: segmentos-vivero
date: 2026-11-26
cover: /projects/fernhill/cover-es.png
tools: [Python, pandas, scikit-learn, statsmodels, matplotlib, Jupyter, JavaScript]
embed: /projects/fernhill/guide.html
embedHeight: 900
caseStudy: /projects/fernhill/case.html
simulated: true
highlights:
  - { value: "7", label: "segmentos estables, y 7 reglas en papel que coinciden con el modelo en el 92% de los socios" }
  - { value: "748 de 1.465", label: "socios “inactivos” que se perdieron de verdad; 484 solo están entre temporadas" }
  - { value: "+US$90–130", label: "de compras extra por catálogo en 2026, contra US$5,33 para cubrir su costo" }
---

## El problema
Fernhill Garden & Home tiene 3 viveros en Columbus, Ohio, y unos 5.500 socios en su club de fidelidad. Todos recibían el mismo mail cada dos semanas y el catálogo impreso de primavera iba a los 2.000 que más gastaban. Había tres discusiones abiertas: el dueño decía que el catálogo 2026 **"claramente funcionó"** porque quienes lo recibieron gastaron cinco veces más, quería un cupón para los **~1.500 socios que la caja marcaba como inactivos**, y para 2027 el presupuesto alcanzaba para solo **1.500 catálogos** a US$2,40 cada uno.

## Lo que hice
- **Una tabla limpia, una fila por cliente real**: 137 mil tickets en dos sistemas de caja distintos (el nuevo reinició la numeración, así que el ticket solo es único con local + fecha + número), 259 tarjetas perdidas unidas a su dueño por email o teléfono, y empleados y paisajistas detectados por su descuento (30% y 15%) aunque nadie los hubiera marcado.
- **Segmentos con k-means** sobre qué compra cada socio, en qué época y con qué frecuencia. Elegí siete grupos por estabilidad (remuestreo) y porque cada uno pide un mensaje distinto, y los paisajistas quedaron como un grupo por regla.
- **Perdidos o estacionales**: volví un año atrás y entrené una regresión logística con quién volvió de verdad (AUC 0,85 en validación cruzada) para dividir a los inactivos de hoy en tres franjas.
- **¿Funcionó el catálogo?** Reconstruí el corte de quién lo recibió (US$993 al año) y comparé a los clientes justo arriba y justo abajo de la línea: una **regresión discontinua**, con la primavera anterior como placebo.
- **Lista 2027**: probabilidad de visita en primavera (gradient boosting, AUC 0,93) × gasto a precio lleno en los rubros del catálogo, y 300 de los 1.800 mejores apartados al azar como grupo de control.

![Prueba hacia atrás y los inactivos de hoy por segmento](/projects/fernhill/lost-es.png)
*Un año atrás, el 89% de los que el modelo llamaba "entre temporadas" volvió; de los "perdidos", el 16%.*

## Resultado
Siete grupos con comportamientos muy distintos: jardineros de primavera, proyectos de patio, paisajistas, fans de plantas de interior, cazadores de ofertas, nuevos de otoño y las familias que solo vienen por el arbolito de Navidad. De los 1.465 "inactivos", **484 están solo entre temporadas** (casi todos familias del arbolito) y **748 se perdieron**, la mayoría jardineros de primavera: un cupón general habría sido descuento en arbolitos para gente que igual vuelve.

El catálogo 2026 sí funcionó, pero no por lo que decía el dueño: esos clientes ya gastaban casi ocho veces más la primavera anterior, antes de recibirlo. Cerca del corte, los que lo recibieron gastaron **US$90 a 130 más** en primavera, con el placebo en cero y un punto de equilibrio de solo US$5,33. Para 2027 dejé la lista de 1.500, la ganancia como rango (**cerca de +US$3k en el caso prudente, +US$23k en el medio, +US$77k si se repite 2026**) y el grupo de control que va a decir cuál fue.

![El salto en el corte del catálogo 2026](/projects/fernhill/catalog-es.png)

Abajo podés recorrer el mapa de socios grupo por grupo, clasificar a un socio inventado con las siete reglas, ver a quién conviene mandarle el cupón y armar la lista del catálogo con otros supuestos. El caso completo cuenta cada paso, desde la limpieza de los tickets hasta el plan de mails por segmento.
