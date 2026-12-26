# AURUM · Laboratorio independiente de simulación

[Guía de Windows, accesos, dominios y continuidad](WINDOWS.md) · [Diagnóstico local](estado.cjs)

Esta carpeta no cambia el despliegue ni utiliza cuentas, claves, órdenes o saldos del bróker. Los resultados permanecen en el equipo. Ejecutar desde aurum con Node 22.23.5 o 24. No subir datos privados al repositorio.

## Prueba local

1. Ejecutar `node test.cjs` y `node history.test.mjs`.
2. Para consultar seis índices sintéticos una vez, ejecutar `node auto.cjs --once`. Para repetir cada 35 minutos mientras esté abierto, ejecutar `node auto.cjs`. Detener con Ctrl+C. Usar una sola instancia. El proceso guarda muestras en data y un resumen por ventana en data/paper.ndjson. No sumar las pruebas manuales a este historial.
3. Para la interfaz local ejecutar `node ecoagent.cjs`. Abrir http://127.0.0.1:8726/ en esa misma máquina. Para la prueba de integración, localizar el botón «Ejecutar simulación PAPER» con identificador simulate-paper y leer paper-result. Comprobar mode PAPER y orders 0. Si falta alguna condición, detenerse. No hay rutas de compra, aprobación o autenticación. El navegador remoto no alcanza el servidor local de otro equipo.
4. Para la prueba horaria histórica ejecutar `node download.cjs` y después `node lab.cjs`. Se crean Resultados.md y Operaciones.csv. El corte de descarga es fijo y la disponibilidad histórica del proveedor puede cambiar. Eliminar únicamente la caché de velas si se requiere repetir la descarga.
5. Para revisar una copia local de la auditoría Excel con la hoja Operaciones usar Python con openpyxl y `python audit.py archivo.xlsx`. No combinar exportaciones superpuestas. El Excel debe tener una fila por operación.

## Método y límites

- Prueba de ticks. Aproximación del impulso de diez ticks. Compara el precio actual con el de diez ticks antes, entra un tick después y observa cinco ticks más tarde. Ignora huecos y señales neutras. Trata empate como pérdida. Supone 1 USD de pérdida y 0,88 de beneficio. El total agrega experimentos de seis símbolos sin límite de capital y no es la evolución de una cuenta. No reproduce el algoritmo privado, latencia ni pago exactos de DEMO.
- Prueba horaria. Capital virtual de 500 USD por escenario independiente. Exposición del 10 % del saldo, sin apalancamiento, costo hipotético del 0,10 % por lado sobre cada nominal. Compra o venta simulada a la apertura siguiente, salida al cierre. Se detiene tras detectar caída del 10 % entre cierres, que puede sobrepasarse. No se modelan financiación, requisitos de margen ni deslizamiento adicional.
- Base usa medias 8/21, RSI 14 y filtro de volatilidad de la aplicación con salida en una vela. Tendencia usa medias 8/21, ruptura usa 20 cierres previos y reversión usa RSI 25/75. Salen a seis velas. Las variantes lenta y canal usan tendencia a 48 y ruptura a 120 velas. Estas dos se añadieron tras examinar los primeros resultados. Todos los resultados son exploratorios. El corte de octubre ya fue observado.
- Retiros simulados del 10 % del saldo al cruzar cada nuevo múltiplo de 1000 USD, una vez. El saldo restante determina la exposición siguiente. Los retiros no cuentan como pérdidas. Nunca se envía dinero.
- Los contratos DEMO del programa original siguen separados del simulador. La función de diagnóstico mide el equilibrio histórico excluyendo empates y verifica la estabilidad por período. No da permisos de ejecución.

## Plan de comprobación

1. Congelar parámetros y registrar ventanas nuevas sin solapamiento, incluyendo fallos de conexión. Separar mercados, versiones y tipos de contrato.
2. Comparar en cada período tasa de acierto, ventaja neta, pérdidas máximas y cobro observado frente al supuesto. Con ganancia de 0,88 y pérdida de 1 se necesita más del 53,19 % de acierto antes de costos.
3. Evaluar el objetivo del 70 % con datos posteriores, intervalos de incertidumbre, suficientes observaciones independientes y estabilidad en varios períodos. Controlar el sesgo por probar muchas variantes. Conservar el efectivo como referencia.
4. Revisar la configuración privada del puente MCP y contrastar cada resultado DEMO con liquidaciones del bróker. No cambiar a REAL ni mezclar resultados de PAPER y DEMO.
