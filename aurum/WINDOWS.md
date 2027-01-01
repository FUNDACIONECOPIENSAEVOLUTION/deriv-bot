# Cómo retomar AURUM en Windows

Corte de instalación del 26 de diciembre de 2026. Rama `feature/aurum-paper-lab`, [PR 55](https://github.com/FUNDACIONECOPIENSAEVOLUTION/deriv-bot/pull/55). Los cambios de la rama no se instalan automáticamente en el PC ni se publican en GitHub Pages.

## Dónde está cada componente

| Recurso | Ubicación o dirección | Uso |
|---|---|---|
| ZIP inicial | `D:\eco-bitcoin\AURUM-PAPER.zip` | Conservar como respaldo. No sobrescribir la instalación |
| AURUM | `D:\eco-bitcoin\AURUM-PAPER\aurum` | Node 22.23.5 probado en Windows. Pruebas de desarrollo con Node 24 |
| Auditoría JS | `D:\eco-bitcoin\AURUM-PAPER\runtime` | Carpeta hermana de aurum |
| Panel manual | http://127.0.0.1:8726/ | Ejecutar simulación PAPER. HTTP 200 observado. Sus pruebas manuales no se suman al historial automático |
| Historial | `aurum\data\paper.ndjson` | Una línea por ventana de auto.cjs, incluidos ensayos con --once |
| Series y resultados | `aurum\data\*.json`, `aurum\Resultados.md`, `aurum\Operaciones.csv` | Datos locales. lab.cjs regenera el informe y el CSV |
| EcoAgente | `D:\ECOAGENT` | Motor raíz 0.2.0, connector 0.11.1 |
| Live View | http://127.0.0.1:8790/ | Visor local observado. Su clave queda en el equipo |
| Extensión | `D:\ECOAGENT\extension` | ECOAGENT Universal 0.8.1. Verificar la tarjeta en chrome://extensions/ |
| Chrome Direct | `127.0.0.1:8793` | Puente local supervisado. Sin escucha en el diagnóstico inicial. No es un panel web |
| Laboratorio web | https://fundacionecopiensaevolution.github.io/deriv-bot/ | Aplicación pública distinta del panel de Windows |
| Worker | https://ecopiensa-paper-10.instructor-andrade-dcc.workers.dev/api/health | Estado del servidor. Consultar también /api/health/mcp y /api/health/deriv-socket en el mismo dominio |
| Cotizaciones | `wss://api.derivws.com/trading/v1/options/ws/public` | WebSocket público de Deriv |

## Retomar sin duplicar procesos

En PowerShell, desde la carpeta del laboratorio, comprobar primero el estado. El script estado.cjs está en la rama y no formaba parte del ZIP inicial. Se puede guardar desde GitHub junto a auto.cjs. No lee tokens ni inicia procesos de negociación.

```powershell
Set-Location 'D:\eco-bitcoin\AURUM-PAPER\aurum'
node .\estado.cjs
Get-CimInstance Win32_Process -Filter "Name='node.exe'" |
    Where-Object { $_.CommandLine -match 'auto\.cjs' } |
    Select-Object ProcessId, CreationDate
```

Un puerto abierto solo confirma escucha. El historial por sí solo no acredita que siga ejecutándose el ciclo. Si 8726 ya responde, abrir la URL sin reiniciar. Si está libre, ejecutar `node .\ecoagent.cjs`. Para recopilar cada 35 minutos, ejecutar `node .\auto.cjs` en otra ventana solo si no hay una instancia de AURUM activa. Para detener cada proceso usar Ctrl+C en su propia ventana. No cerrar indiscriminadamente los procesos Node. No sumar intervalos manuales solapados. El neto agregado de señales independientes no representa un saldo de cuenta.

## Comprobar el enlace con EcoAgente

1. Buscar ECOAGENT en chrome://extensions/ del perfil en uso. Si falta y la política del equipo permite instalarla, usar Cargar extensión sin empaquetar y seleccionar la carpeta extension. Si ya existe, confirmar la versión y evitar copias duplicadas. No modificar las políticas administradas de Chrome.
2. Volver a la pestaña de AURUM, abrir ECOAGENT Universal desde el menú de extensiones y pulsar Inspeccionar pestaña activa. Comprobar que identifica el botón Ejecutar simulación PAPER. Esta prueba local no requiere enviar un token ni ejecutar una simulación.
3. Para el puente supervisado, comprobar si está abierto ECOAGENT Studio y ejecutar `node D:\ECOAGENT\scripts\check-chrome-direct.mjs`. Si no escucha, revisar el lanzador instalado de Studio antes de iniciar otro servicio. El visor 8790 y el puente 8793 son independientes. No registrar credenciales permanentes para la prueba de inspección.
4. La extensión ChatGPT es independiente. La lectura pública del conector no admite direcciones locales. No exponer los puertos locales a Internet. Para retomar desde otra conversación, indicar repositorio, rama, este documento y el resumen de estado. La conexión de ChatGPT a la sesión local sigue pendiente hasta una prueba de extremo a extremo.

Nunca incluir en GitHub archivos .env, claves, tokens, exportaciones privadas ni el registro de transacciones.

## Panel con contador y última muestra

La extensión ECOAGENT Universal 0.8.1 reconoció el botón local en Chrome. Esto solo verifica la inspección del usuario. El enlace remoto con ChatGPT requiere una prueba independiente. El panel usa http://127.0.0.1:8726/status para leer el último resumen automático cada 15 segundos sin iniciar otra simulación. No publica el historial completo.

En el ZIP original la frase «Acción bloqueada o en pausa» agrupaba varios motivos. El panel actualizado separa las solicitudes no autorizadas (403), una prueba en curso (409), la espera entre muestras (429), una respuesta incompleta (502) y una consulta fallida (503). El contador toma en cuenta la última ventana automática guardada y la última consulta manual del proceso actual. El proceso automático sigue siendo independiente. Evitar pruebas manuales concurrentes.

Para actualizar el ZIP inicial, conservar la carpeta data y los procesos de EcoAgente. Detener solo el servidor del panel con Ctrl+C en su propia consola. Desde la carpeta de aurum guardar [esta versión de ecoagent.cjs](https://raw.githubusercontent.com/FUNDACIONECOPIENSAEVOLUTION/deriv-bot/1dd4d35e9d4b7541ee6aa9e1f213a320d494c065/aurum/ecoagent.cjs) como `panel-v2.cjs` junto a ticks.cjs. SHA-256 del archivo original descargado en formato LF, `5CA21FF972199045EA81484329C6D040695CDF9D40B544996F2983B7A3820F0A`. Ejecutar `node .\panel-v2.cjs` y recargar el puerto 8726. Para volver a la versión anterior, detener el panel y ejecutar `node .\ecoagent.cjs` del ZIP. En una copia Git de la rama actualizada usar directamente `node .\ecoagent.cjs`. Pruebas de la rama con `node panel.test.cjs`, `node test.cjs` y `node history.test.mjs`.

## Ensayo de USD 50 y recuperación del puerto 8726

En [Deriv Trader](https://dtrader.deriv.com/) verificar el indicador Demo antes de practicar. El saldo de Deriv se consulta en la plataforma. Los USD 500 del informe original de lab.cjs y los USD 50 del ensayo son saldos de simulación internos. No se vinculan a fondos de Deriv.

En la carpeta aurum de Windows, guardar [comparar50.cjs](comparar50.cjs) junto a lab.cjs y las cuatro series horarias del ZIP. Ejecutar `node .\comparar50.cjs` y después `Start-Process .\AURUM-50.html`. Se abre sin servidor. Compara dos estrategias con tres costos por lado y ocho horas de inicio relativas por mercado, incluyendo el caso de solo posiciones alcistas. Las pruebas son exploratorias y usan muestras solapadas. No envía órdenes.

Si aparece EADDRINUSE en 127.0.0.1:8726, comprobar el panel ya iniciado antes de volver a ejecutar Node. Guardar [abrir-panel.ps1](abrir-panel.ps1) junto a panel-v2.cjs en la carpeta aurum. Ejecutar `.\abrir-panel.ps1` en PowerShell si la política local permite el script. Reutiliza el panel que responde, comprueba el contenido, se detiene si otro servicio está escuchando o inicia panel-v2.cjs si está libre. Como alternativa abre ecoagent.cjs cuando falta panel-v2.cjs. No cierra procesos ni inicia auto.cjs. Si abre la versión anterior, cerrarla con Ctrl+C en su propia ventana antes de cambiar de versión. El acceso directo de EcoAgente es independiente. Prueba en Windows del lanzador pendiente.

## Verificación visual en Chrome y continuidad

En el perfil autorizado de Chrome, verificar primero la etiqueta Cuenta demo en https://dtrader.deriv.com/. Abrir Informes, Posiciones abiertas y [Tabla de operaciones](https://dtrader.deriv.com/reports/profit). El total de los últimos 50 contratos corresponde solo a esa ventana. No sumarlo a otros históricos sin descartar duplicados. Mantener fuera del repositorio los saldos, identificadores, capturas y registros personales.

En la prueba del 26 de diciembre se verificaron lectura, captura visual y navegación de informes con la extensión de ChatGPT. La ruta ECOAGENT Universal es independiente. Para una solicitud de inspección supervisada de un origen HTTPS, abrir en la pestaña correspondiente la E de ECOAGENT Universal, desplegar Puente local seguro y usar Conectar / Consultar cola. Si falta el puente de Studio en 8793, comprobar su estado antes de repetir solicitudes. La inspección comparte metadatos autorizados. No confundirla con captura de pantalla remota ni con la aprobación de operaciones. El panel AURUM en HTTP local se puede inspeccionar desde la propia extensión en la pestaña activa. La lectura desde ChatGPT por ECOAGENT Direct queda pendiente hasta que se confirme una respuesta de la extensión.

## Cierres diarios en hora colombiana

En la carpeta de AURUM, junto a lab.cjs y data del ZIP, colocar diario50.cjs, diario50.template.html y diario50.test.cjs de la misma rama. Ejecutar `node .\diario50.test.cjs`, `node .\diario50.cjs` y `Start-Process .\AURUM-diario.html`. Funciona sin servidor, sin credenciales ni conexión de red. Termina al escribir el informe local y se cierra con la pestaña. No modifica lab.cjs ni los historiales.

El informe usa los días completos del 1 de febrero al 25 de diciembre de 2026, UTC−5. Se valoran las posiciones abiertas al último precio disponible, con costo hipotético de salida. Evitar sumar pruebas entre sí. El informe anterior compara otros horarios y omite posiciones sin cerrar. Los dos ejercicios reutilizan datos ya vistos. Mantener el efectivo como referencia y comprobar con datos futuros antes de interpretar el resultado como una ventaja.

## Comparador de seis estrategias y cuatro carteras

En la carpeta aurum, junto a lab.cjs, diario50.cjs y los datos horarios originales, guardar enero.cjs, robustez50.cjs, estrategias.cjs, estrategias.test.cjs e informe.template.html de esta rama. Ejecutar con Node desde esa carpeta.

1. Si faltan las tres series data/*-prev.json, ejecutar una vez `node .\enero.cjs`. Usa el WebSocket público de Deriv. La historia antigua puede caducar. Los archivos existentes no se sobrescriben. Las series anteriores son necesarias para las medias y el cambio de 28 días de febrero. Si el historial ya no está disponible, usar una copia privada de la misma muestra, sin inventar valores.
2. Ejecutar `node .\estrategias.cjs` y después `node .\estrategias.test.cjs`. Se generan data/estrategias.json y AURUM-estrategias.html. Abrir con `Start-Process .\AURUM-estrategias.html`. No requiere mantener un servidor encendido. El ensayo adicional de costos de las reglas anteriores se obtiene con `node .\robustez50.cjs` y se guarda en robustez50.json.
3. Las pruebas reproducen los seis saldos individuales anteriores a centavos. Las 24 combinaciones incluyen las dos reglas previas, salida por canal inverso, confirmación de 72 velas y dos variantes de cambio de 28 días. Las ventanas de 30, 90 y 300 días se solapan. No extrapolar frecuencias a probabilidades futuras. En enero no hay datos previos suficientes para evaluar la regla de 28 días. En cada reinicio se cierra la última posición al precio disponible, incluso si queda incompleta.
4. Protocolo prospectivo sugerido para PAPER. Fijar antes de observar datos nuevos las dos variantes ETH de 28 días y canal 120. Comparar con efectivo, anotar cada señal y valorar diariamente en Colombia. Registrar costos de financiación y ejecución del producto concreto antes de comparar con una cuenta DEMO. No elegir retrospectivamente el mejor día de inicio. Repetir el análisis en períodos futuros no solapados. No hay ejecución programada ni conexión de órdenes en este módulo.

## PAPER-ETH-1 · Validación prospectiva

[Guía de uso y reglas congeladas](LEEME-PAPER.md). Carpeta sugerida `D:\eco-bitcoin\AURUM-ETH-PAPER`. Guardar allí Iniciar-PAPER.cmd, seguimiento.cjs, seguimiento.test.cjs y LEEME-PAPER.md. Abrir Iniciar-PAPER.cmd con Node 22.23.5 o 24. Cerrar con Ctrl+C. Solo utiliza el WebSocket público indicado arriba. No abre puertos. El historial queda en data/paper-eth-1 de esa carpeta. Estado local independiente de ChatGPT, sin automatización en la nube. La implementación probada del motor y sus pruebas están en cbe91743043cae07bf8b6e0ca0ed93bfcc0667ba.

Para reproducir el contraste histórico desde la carpeta de desarrollo, ejecutar `node .\contraste.cjs` con las series privadas de enero y febrero-diciembre en data. Usa 160 inicios separados por un día, 168 días por ventana y dos niveles de costos. Las ventanas se superponen. La prueba futura observa seis bloques de 28 días. Revisar cada variante frente al efectivo, caídas, costos duplicados y consistencia entre bloques. Seis ciclos de la estrategia lenta son pocos para inferir rentabilidad futura. Ningún resultado autoriza operaciones reales.

## Comparación mensual de compras y ventas

Desde la carpeta aurum de esta rama con Node 22 o superior, abrir [MES30.md](MES30.md) para leer las reglas y los resultados agregados. Ejecutar en PowerShell:

```powershell
node --test .\seguimiento.test.cjs .\mes30.test.cjs
node .\mes30.cjs
```

Termina solo o con Ctrl+C. Imprime JSON en consola, sin puertos ni órdenes. Requiere en data los archivos cryBTCUSD.json y cryETHUSD.json y sus respectivos archivos con sufijo -prev.json. Para prepararlos en una copia limpia, ejecutar desde aurum primero node download.cjs y después node enero.cjs contra wss://api.derivws.com/trading/v1/options/ws/public. Conservar los originales fuera del repositorio. El proveedor puede dejar de ofrecer el historial. Si la serie está incompleta, detener el análisis. Las pruebas unitarias funcionan sin red ni archivos históricos. Ningún cambio en el seguimiento prospectivo.

## Laboratorio local por bloques de 28 días

Desde aurum con Node 24, seguimiento.cjs del commit cbe91743043cae07bf8b6e0ca0ed93bfcc0667ba y los archivos locales data/cryETHUSD.json y data/cryBTCUSD.json de download.cjs, ejecutar en PowerShell

```powershell
node --test bloques28.test.cjs
node bloques28.cjs
```

Solo lee archivos locales y escribe JSON por consola. Termina automáticamente o con Ctrl+C. No usa cuentas, puertos ni servicios adicionales. Conservar el JSON en privado. Si faltan velas, detener la evaluación. Las pruebas sintéticas no requieren archivos de mercado.

Lote fijo B28-20261227. Clave única de escenario por activo y secuencia ordenada de siete bloques de 96 horas, con reemplazo dentro de cada trayectoria. Se usan las mismas secuencias para ambos mercados. Semilla 20261227. Los costos por lado de 0,10 %, 0,20 % y 0,25 % (doble más 0,05 % de deslizamiento supuesto) se comparan sobre cada trayectoria una sola vez. No sumar repeticiones, variantes de costos ni controles históricos al total. Para lotes posteriores excluir las claves ya generadas. No representa observaciones independientes.

El conjunto de 54 bloques por activo termina antes del 1 de octubre de 2026 a las 20 UTC. Cada bloque se escala por el cierre anterior. El historial inicial de 673 horas permanece fijo, por lo que el Monte Carlo solo contrasta la dirección inicial de 28 días. La simulación verifica una muestra contra el motor original. El control histórico usa ambos modelos con reinicios independientes de USD 50 en tres ventanas consecutivas de 28 días desde ese corte. La separación temporal afecta al muestreo. El historial ya fue examinado en otros análisis y no equivale a validación prospectiva. No aplicar a índices con cierres de sesión sin un calendario validado.

## Contraste de compras y ventas en corto

En la misma carpeta aurum con Node 24 y los archivos locales del laboratorio por bloques, ejecutar en PowerShell

```powershell
node --test direcciones28.test.cjs
node direcciones28.cjs
```

Finaliza solo o con Ctrl+C. Sin red ni puertos. La consola imprime un JSON privado. No añadirlo al repositorio. Reutiliza B28-20261227 sin aumentar el contador. Cada trayectoria se compara por separado en ambos sentidos con USD 50 virtuales por variante. Únicamente en la copia sintética se sustituye el primer cierre de calentamiento para imponer la dirección de entrada. Se conservan todos los precios del periodo evaluado. Las direcciones forzadas no estiman el resultado condicionado a una señal real. Los costos por lado incluyen una variante de 0,25 % con deslizamiento supuesto. No se modelan financiación ni disponibilidad del préstamo.

El contraste histórico deja las señales intactas. Compara la regla de 28 días con permanecer en efectivo ante señal bajista. Usa siete ventanas antes del corte de octubre y tres posteriores, sin solapamiento de las ventanas de evaluación y con reinicio de saldo. Los activos comparten fechas. No sumar saldos ni interpretar los ciclos como evidencia independiente. No altera el seguimiento prospectivo.

## Comparación intradía en sesiones comunes

Desde aurum con Node 24 y data/OTC_NDX.json, data/cryETHUSD.json y data/cryBTCUSD.json de download.cjs, ejecutar en PowerShell

```powershell
node --test sesiones.test.cjs
node sesiones.cjs
```

Solo lectura local. El JSON de consola es privado. Sin puertos, termina solo o con Ctrl+C. Los horarios de referencia se consultan mediante trading_times de OTC_NDX en wss://api.derivws.com/trading/v1/options/ws/public. La validación se limita a la franja elegida. No certifica sesiones enteras ni rellena datos. Se excluye cada día hábil sin las cinco velas horarias de 12 a 16 UTC en todos los activos. Se rechazan duplicados y desfases dentro de esa franja.

Del 26 de enero al 24 de diciembre de 2026, señal por el movimiento desde la apertura de las 12 al cierre de la vela de las 13 UTC. Entrada en la apertura de las 14 y salida en la de las 16. Exposición del 10 % del saldo. Cada mercado y costo parte de USD 50 virtuales y se reinicia el 1 de octubre. Costos por lado de 0 %, 0,10 %, 0,20 % y 0,25 % con deslizamiento supuesto en el último caso. La caída se observa al final de cada operación. El segundo tramo es un contraste cronológico retrospectivo sobre fechas ya examinadas. Ningún escenario adicional de Monte Carlo ni cambios en PAPER-ETH-1.

## Filtro de movimiento previo de 20 sesiones

Desde aurum con Node 24, sesiones.cjs y los mismos tres archivos de datos locales de la comparación intradía, ejecutar en PowerShell

```powershell
node --test filtro20.test.cjs
node filtro20.cjs
```

Solo lectura local. Termina solo o con Ctrl+C. Sin puertos ni acceso a cuentas. Conservar el JSON en privado. Se exige que el cambio absoluto relativo entre la apertura de las 12 y el cierre de la vela de las 13 UTC supere tanto 0,40 % como el percentil 75 de las 20 sesiones comunes anteriores (valor 15 en orden ascendente). Es una medida de movimiento previo, sin estimar directamente la ganancia esperada. La selección de fechas se mantiene igual al variar el costo.

Los primeros 20 días sirven de historial. El capital se reinicia en USD 50 al cambiar de tramo el 1 de octubre de 2026 y se conserva el historial anterior para decidir. La comparación con los desplazamientos circulares del filtro mantiene la misma frecuencia y es solo descriptiva. El control withoutBest omite una vez la mayor ganancia de cada tramo. No modifica el protocolo fijo ni agrega trayectorias sintéticas. Las fechas ya se examinaron en otros experimentos y requieren validación con datos posteriores.

## Tendencia y movimiento de 20 sesiones

Desde aurum con Node 24, sesiones.cjs, filtro20.cjs y los tres archivos locales de la comparación intradía, ejecutar en PowerShell

```powershell
node --test tendencia20.test.cjs
node tendencia20.cjs
```

Lectura local sin puertos ni cuentas. Termina solo o con Ctrl+C. Mantener el JSON en privado. Cada par de resultados compara el filtro de movimiento original y la variante que además exige que el impulso coincida con la dirección del último precio de apertura de las 16 UTC respecto a la media de las 20 aperturas de las 16 UTC anteriores al día actual. Se excluyen las primeras 20 sesiones. Los tramos anterior y posterior al 1 de octubre y los meses se calculan por separado desde USD 50. Febrero y diciembre son parciales. No sumar los saldos.

La comparación exige 60 sesiones finales comunes. Se remuestrean con reemplazo 12 bloques de cinco sesiones de rendimientos de ambas variantes en paralelo, 5.000 veces con semilla 20261231. El campo spread muestra los percentiles empíricos 2,5 y 97,5 de la diferencia de saldos (variante menos filtro original). Es un control descriptivo sobre fechas ya examinadas, sin generar nuevas trayectorias de mercado ni recalcular señales en las uniones de bloques. No altera PAPER-ETH-1.

## Salidas anticipadas de 28 días

Desde aurum con Node 24, seguimiento.cjs del protocolo fijo, bloques28.cjs y los archivos locales data/cryETHUSD.json y data/cryBTCUSD.json de download.cjs, ejecutar en PowerShell

```powershell
node --test salida28.test.cjs
node salida28.cjs
```

Solo lectura local. Sin puertos ni cuentas. Termina solo o con Ctrl+C. Mantener el JSON privado. Cada par presenta primero la referencia y después la salida anticipada. La variante parte de USD 50 virtuales. Conserva los límites originales y añade salida en la siguiente apertura horaria tras perder USD 0,25 o retroceder USD 0,125 desde un máximo con al menos USD 0,25 de ganancia neta. Sin reentrada en el ciclo. Los saltos pueden superar los umbrales. Costos por lado de 0,10 %, 0,20 % y 0,25 % con deslizamiento supuesto en el último caso. Pueden cambiar el momento de activación.

Reutiliza las trayectorias B28 de semilla 20261227, con señal inicial alcista para ambos activos. No incrementar el contador. p05 representa el percentil 5 del saldo final. Se contrastan además siete ciclos históricos previos y tres desde el 1 de octubre de 2026, con reinicio por ciclo. Son fechas ya examinadas. No cambia PAPER-ETH-1.
