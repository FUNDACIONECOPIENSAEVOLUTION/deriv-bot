# AURUM · Seguimiento virtual ETH

Extraer el ZIP en su propia carpeta de Windows y abrir Iniciar-PAPER.cmd. Requiere Node 22.23.5 o 24 e Internet. No necesita EcoAgente, cuentas, claves, permisos de administrador ni el puerto 8726. Usar una sola ventana. Detener con Ctrl+C. El proceso termina al finalizar la prueba. Si el PC estuvo apagado, abrir otra vez para reconstruir el período con los datos públicos disponibles. El equipo no tiene que permanecer siempre encendido.

Para un corte puntual, desde PowerShell en la carpeta extraída ejecutar `node .\seguimiento.cjs`. Para el modo continuo, `node .\seguimiento.cjs --watch`. Dentro de data/paper-eth-1 se conserva un JSON por corte horario. El nombre es el instante de fin excluido en segundos UTC. El último archivo da el resumen completo. No sumar saldos entre archivos ni entre escenarios.

## Qué se compara

Desde el 26 de diciembre de 2026 a las 15:00 hasta el 12 de junio de 2027 a las 15:00, hora colombiana. La primera hora se completa a las 16:00 del día inicial. Se deja un margen para que se publique la vela. PREPARACION indica cero horas de evaluación. Cada escenario usa sus propios USD 50 virtuales, con exposición del 10 % por posición. La referencia de efectivo es USD 50 sin intereses ni costos.

- 28d compara el último cierre con el de 672 horas antes. Revisa cada 28 días y se abstiene si no hay cambio.
- canal120 simula una entrada al romper el máximo o mínimo de los 20 cierres anteriores y mantiene hasta 120 horas.
- Se simulan posiciones alcistas y bajistas con precio de apertura posterior a la señal. Se calcula el costo sobre el valor de entrada y el de salida. feePerSide 0.001 equivale a 0,10 % por lado y 0.002 al doble. No modela financiación, margen, ejecución, impuestos ni mínimos de un producto concreto.
- Se valora la liquidación en cada cierre horario. Ante pérdida de USD 0,50 desde el inicio del día colombiano se cierra la posición simulada y se pausa hasta el día siguiente. Una caída del 5 % desde el máximo detiene esa variante hasta el final. Son umbrales y pueden sobrepasarse. La estrategia de 28 días conserva su calendario después de una pausa.
- netEquity incluye la posición abierta y el costo estimado de cerrarla. closedBalance muestra únicamente operaciones cerradas. fullDays excluye los días parciales. blocks son saldos acumulados, no beneficios independientes. ledger registra las operaciones virtuales cerradas. halted indica parada por caída. realEnabled permanece en falso. Nunca hay órdenes al bróker.

La reconstrucción usa velas completas de cryETHUSD desde un inicio fijo. Comprueba continuidad, cantidad y precios. En caso de fallo no guarda un resultado nuevo y en modo continuo reintenta a los cinco minutos. Repetir la misma hora no duplica operaciones. El proveedor puede revisar datos históricos. Una diferencia en el mismo corte exige revisión. Este experimento no prueba que una operación hubiera podido ejecutarse al precio modelado. Ningún resultado habilita capital real.
