# Guía: auditar (paso 1)

Buscar fallos en **una sola área** y escribir el informe. No se corrige nada ni se crean tareas.

## Antes

- Con 10 tareas `[~]` o más, no se audita: propón corroborar.
- Pregunta el área si no la dijeron. Las áreas están en la ficha; la documentación es una más.
- Fuera de una etapa se audita solo con motivo (antes de publicar, tras un cambio grande o al tocar algo crítico) y solo lo que cambió.
- Lee el informe del área, si existe, para no repetir hallazgos.

## Qué buscar

- **Código:** errores, lógica incorrecta, duplicación, código muerto, vulnerabilidades y diferencias con las decisiones y limitaciones documentadas.
- **Documentación:** afirmaciones que el código no cumple, enlaces y rutas rotos, cifras que no coinciden, contradicciones e instrucciones que no se pueden aplicar.
- Lo que añada el proyecto en su mapa de documentos.

Lee o busca en el archivo antes de afirmar algo. Si un fallo se ve al usar el programa, reprodúcelo; si no pudiste, escribe «solo por lectura».

## Informe

Un archivo por área, `informes/<área>.md`, dentro de la carpeta del plan:

```markdown
# Informe — <área>

Alcance y método: <qué se revisó y cómo>.

## Cobertura
Revisado: <…>
No revisado: <… o «Nada»>

## Hallazgos

### 1. <Título>
Filtro: pendiente
Dónde: `archivo:línea` o símbolo
Prueba: <qué se vio o se ejecutó>
Impacto: <qué le pasa a quien usa el programa>
Corrección propuesta: <…>

## Sin hallazgo
<Lo revisado que está bien>
```

Una pasada nueva se agrega al mismo archivo y sigue la numeración. «No revisado» es obligatorio.

## Al terminar

Resume cuántos hallazgos hay y qué quedó sin revisar. Actualiza el «Relevo» y recomienda cerrar: el siguiente paso, filtrar, lo hace otra sesión con `corroborar`.
