# AURUM | Comparación de 30 días en PAPER

La prueba histórica mide el saldo de USD 50 virtuales al cabo de 720 horas, con las posiciones abiertas valoradas al cierre y ambos costos incluidos. No consulta cuentas. El efectivo conserva USD 50. Se usaron velas horarias públicas de Deriv para BTC y ETH. Los 298 inicios diarios entre el 1 de febrero y el 25 de noviembre de 2026 a las 20 UTC comparten hasta 29 días. La columna final usa solo diez inicios separados por 30 días desde el primero. No son probabilidades ni validación futura. Las reglas se compararon después de conocer el historial.

Cada escenario empieza de cero con 10 % del saldo como exposición inicial por operación, sin apalancamiento. El modelo lento toma el sentido del cambio de los últimos 28 días y mantiene hasta 28 días. Canal abre tras superar el máximo o caer bajo el mínimo de 20 cierres anteriores y mantiene hasta 120 horas. Ambos usan el motor de seguimiento intacto.

Para intentar comprar bajo y vender alto se compara el último cierre con las 24 horas anteriores. Se compra bajo la media menos dos desviaciones estándar y se vende en corto sobre la media más dos desviaciones. Entrada a la apertura siguiente, salida al recuperar la media inicial al cierre o tras 24 horas. Las variantes prueban cada dirección por separado, ambas alternadas, ambas simultáneas a partes iguales con salida común y una alternada filtrada por la tendencia de 28 días. La cobertura simultánea cancela el movimiento bruto. Las ventas en corto son teóricas. Pausa diaria al perder USD 0,50 desde el inicio del día de Bogotá y parada al caer 5 % desde el máximo, evaluadas al cierre horario. Las pérdidas pueden rebasar esos umbrales.

La mezcla aproxima dos subcuentas de USD 25 promediando los saldos redondeados de los dos modelos lentos con límites proporcionales por separado. No estima caída intrahoraria ni aplica un freno conjunto.

Se probaron costo cero, 0,10 % por lado, 0,20 % y 0,20 % entrando al cierre de la hora en vez de la apertura con el mismo vencimiento. Son supuestos. Faltan mínimos, financiación, diferencial y deslizamiento del producto concreto. Revisar [especificaciones](https://deriv.com/trading-specifications) y [costos nocturnos](https://deriv.com/trading-calculators/swap-calculator). No equivale a Rise/Fall.

## Plan de seguimiento

Mantener PAPER-ETH-1 sin ajustar reglas durante la prueba. El 9 de enero de 2027 revisar continuidad, costos y pausas. El 25 de enero a las 15 h de Bogotá se cumplen 30 días. El 26 de enero revisar saldo marcado y liquidado, operaciones cerradas y caída frente a efectivo. Las metas de evaluación son superar USD 50 y medir si se alcanzaron USD 50,50 o 51. Si faltan cotizaciones ejecutables, hay costos sin medir o desaparece el margen con costos duplicados, descartar el paso a real. Un mes favorable tampoco valida el modelo. Continuar los seis bloques de 28 días. BTC queda como comparación histórica separada. No hay activación automática de dinero real.

## Resultados históricos

Los importes son saldos finales en USD virtuales. Las columnas de metas cuentan ventanas de 298. Los empates no se cuentan como ganancia.

### Costo base

|Activo y regla|Positivas|Negativas|Mediana|Peor|≥50,50|≥51|Positivas de 10|
|---|---:|---:|---:|---:|---:|---:|---:|
|ETH 28d|169|127|50.19|47.91|107|71|5|
|ETH canal120|155|143|50.06|48.52|83|34|4|
|ETH rebote|108|183|49.84|48.71|6|0|4|
|ETH corto|96|201|49.79|48.70|17|0|3|
|ETH alternar|45|252|49.61|48.51|2|0|1|
|ETH simultanea|0|298|49.74|49.65|0|0|0|
|ETH filtrada|114|182|49.88|49.00|16|0|3|
|BTC 28d|165|130|50.07|48.50|87|56|6|
|BTC canal120|137|156|49.96|48.03|69|22|5|
|BTC rebote|65|228|49.81|48.70|0|0|2|
|BTC corto|104|188|49.87|48.91|4|0|4|
|BTC alternar|40|257|49.60|48.61|0|0|1|
|BTC simultanea|0|298|49.72|49.67|0|0|0|
|BTC filtrada|58|239|49.75|49.11|4|0|2|
|Mezcla 28d|165|131|50.10|48.21|85|56|5|

### Doble costo

|Activo y regla|Positivas|Negativas|Mediana|Peor|≥50,50|≥51|Positivas de 10|
|---|---:|---:|---:|---:|---:|---:|---:|
|ETH 28d|165|133|50.17|47.89|105|71|5|
|ETH canal120|148|149|50.00|48.46|77|29|4|
|ETH rebote|70|223|49.72|48.55|0|0|2|
|ETH corto|75|223|49.64|48.56|5|0|3|
|ETH alternar|16|282|49.35|48.28|0|0|1|
|ETH simultanea|0|298|49.48|49.30|0|0|0|
|ETH filtrada|70|227|49.75|48.88|5|0|2|
|BTC 28d|162|135|50.05|48.48|87|52|6|
|BTC canal120|130|166|49.90|47.97|59|19|5|
|BTC rebote|21|273|49.66|48.57|0|0|1|
|BTC corto|77|221|49.73|48.74|2|0|4|
|BTC alternar|2|296|49.33|48.36|0|0|0|
|BTC simultanea|0|298|49.44|49.34|0|0|0|
|BTC filtrada|40|258|49.64|48.98|2|0|2|
|Mezcla 28d|159|135|50.08|48.19|83|53|5|

### Doble costo y entrada tardía

|Activo y regla|Positivas|Negativas|Mediana|Peor|≥50,50|≥51|Positivas de 10|
|---|---:|---:|---:|---:|---:|---:|---:|
|ETH 28d|164|132|50.17|47.91|107|67|5|
|ETH canal120|146|151|49.98|48.40|69|28|5|
|ETH rebote|69|229|49.70|48.86|0|0|1|
|ETH corto|65|233|49.71|48.82|2|0|2|
|ETH alternar|24|274|49.34|48.43|0|0|1|
|ETH simultanea|0|298|49.48|49.30|0|0|0|
|ETH filtrada|71|226|49.72|49.05|2|0|2|
|BTC 28d|162|134|50.05|48.50|85|54|6|
|BTC canal120|126|168|49.90|47.94|60|19|4|
|BTC rebote|23|275|49.69|48.57|0|0|2|
|BTC corto|84|213|49.78|48.80|0|0|3|
|BTC alternar|8|289|49.41|48.35|0|0|1|
|BTC simultanea|0|298|49.44|49.34|0|0|0|
|BTC filtrada|36|261|49.66|49.28|0|0|2|
|Mezcla 28d|163|134|50.05|48.21|83|53|5|

### Sin costos

|Activo y regla|Positivas|Negativas|Mediana|Peor|≥50,50|≥51|Positivas de 10|
|---|---:|---:|---:|---:|---:|---:|---:|
|ETH 28d|172|124|50.21|47.93|110|72|5|
|ETH canal120|161|136|50.11|48.57|90|39|4|
|ETH rebote|137|160|49.96|48.88|23|0|4|
|ETH corto|132|161|49.96|48.84|45|0|4|
|ETH alternar|112|185|49.88|48.75|25|0|3|
|ETH simultanea|0|0|50.00|50.00|0|0|0|
|ETH filtrada|154|144|50.03|49.11|31|0|5|
|BTC 28d|169|127|50.09|48.52|88|57|6|
|BTC canal120|153|140|50.02|48.09|76|27|6|
|BTC rebote|124|166|49.95|48.86|7|0|4|
|BTC corto|151|146|50.02|49.08|14|0|5|
|BTC alternar|125|172|49.87|48.86|7|0|4|
|BTC simultanea|0|0|50.00|50.00|0|0|0|
|BTC filtrada|79|213|49.88|49.23|8|0|4|
|Mezcla 28d|170|127|50.11|48.23|88|58|5|
