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
