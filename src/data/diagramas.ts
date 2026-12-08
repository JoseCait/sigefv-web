export interface Variante { titulo: string; codigo: string }
export interface Diagrama {
  slug: string; titulo: string; corto: string; descripcion: string
  componentes: { nombre: string; detalle: string }[]
  ejemplo: string
  variantes: Variante[]
}

const ESTILOS_DFD = `
  classDef ent fill:#fff,stroke:#6f6468,stroke-width:2px,color:#1c1517;
  classDef proc fill:#ffe6d3,stroke:#ea680c,stroke-width:2px,color:#7a350a;
  classDef store fill:#fff8d6,stroke:#c99a00,stroke-width:2px,color:#4a3a00;
  classDef sis fill:#ea680c,stroke:#7a350a,stroke-width:3px,color:#fff;`

const contexto = `flowchart LR
  REC(["Recepción / almacén"]):::ent
  SAL(["Personal de sala"]):::ent
  CAL(["Responsable de calidad"]):::ent
  COM(["Responsable comercial"]):::ent
  POS(["Inventario / POS"]):::ent
  SUP(["Supervisor"]):::ent
  SIS(("SIGEFV<br/>Sistema de trazabilidad<br/>de lotes y vencimientos")):::sis
  REC -- "Datos de recepción y lote" --> SIS
  SIS -- "Lotes registrados y estado" --> REC
  POS -- "Catálogo y existencias" --> SIS
  SIS -- "Lotes bloqueados y bajas" --> POS
  SAL -- "Inspecciones, evidencias y retiros" --> SIS
  SIS -- "Tareas, alertas y actas" --> SAL
  CAL -- "Decisión de aptitud y bloqueo" --> SIS
  SIS -- "Casos para evaluación" --> CAL
  COM -- "Aprobación o rechazo" --> SIS
  SIS -- "Propuestas de acción" --> COM
  SUP -- "Parámetros y consultas" --> SIS
  SIS -- "Reportes e historial de auditoría" --> SUP
${ESTILOS_DFD}`

const dfd0 = `flowchart TB
  REC(["Recepción / almacén"]):::ent
  POS(["Inventario / POS"]):::ent
  SAL(["Personal de sala"]):::ent
  CAL(["Responsable de calidad"]):::ent
  COM(["Responsable comercial"]):::ent
  SUP(["Supervisor"]):::ent
  P1(("1.0<br/>Registrar<br/>lotes")):::proc
  P2(("2.0<br/>Vigilar<br/>vencimientos")):::proc
  P3(("3.0<br/>Gestionar<br/>acciones")):::proc
  P4(("4.0<br/>Documentar<br/>retiros")):::proc
  P5(("5.0<br/>Informar y<br/>auditar")):::proc
  D1["D1 Políticas"]:::store
  D2["D2 Lotes"]:::store
  D3["D3 Alertas"]:::store
  D4["D4 Acciones y retiros"]:::store
  D5["D5 Bitácora"]:::store
  REC -- "Datos de recepción" --> P1
  POS -- "Catálogo y existencias" --> P1
  D1 -- "Umbrales por categoría" --> P1
  P1 -- "Lote registrado" --> D2
  P1 -- "Registro de alta" --> D5
  D2 -- "Lotes y fechas" --> P2
  D1 -- "Umbrales" --> P2
  P2 -- "Alertas generadas" --> D3
  P2 -- "Tareas de revisión" --> SAL
  P2 -- "Lotes vencidos o bloqueados" --> POS
  SAL -- "Inspección y evidencia" --> P3
  CAL -- "Decisión de aptitud" --> P3
  COM -- "Aprobación o rechazo" --> P3
  P3 -- "Propuesta de acción" --> COM
  D2 -- "Datos del lote" --> P3
  D3 -- "Alerta abierta" --> P3
  P3 -- "Acción registrada" --> D4
  P3 -- "Registro de decisión" --> D5
  SAL -- "Datos del retiro" --> P4
  D2 -- "Lote y cantidad" --> P4
  P4 -- "Retiro registrado" --> D4
  P4 -- "Estado retirado" --> D2
  P4 -- "Acta de retiro" --> SAL
  P4 -- "Baja de existencias" --> POS
  SUP -- "Parámetros y consultas" --> P5
  P5 -- "Umbrales actualizados" --> D1
  D2 -- "Datos de lotes" --> P5
  D3 -- "Datos de alertas" --> P5
  D4 -- "Acciones y retiros" --> P5
  D5 -- "Historial" --> P5
  P5 -- "Reportes y auditoría" --> SUP
${ESTILOS_DFD}`

const dfd1 = `flowchart TB
  SAL(["Personal de sala"]):::ent
  CAL(["Responsable de calidad"]):::ent
  COM(["Responsable comercial"]):::ent
  D2["D2 Lotes"]:::store
  D3["D3 Alertas"]:::store
  D4["D4 Acciones y retiros"]:::store
  D5["D5 Bitácora"]:::store
  P31(("3.1<br/>Verificar lote<br/>e inspección")):::proc
  P32(("3.2<br/>Elaborar acción<br/>preventiva")):::proc
  P33(("3.3<br/>Registrar aprobación<br/>o rechazo")):::proc
  P34(("3.4<br/>Asignar tarea y<br/>verificar evidencia")):::proc
  SAL -- "Resultado de inspección" --> P31
  CAL -- "Decisión de aptitud" --> P31
  D2 -- "Datos del lote" --> P31
  D3 -- "Alerta abierta" --> P31
  P31 -- "Lote verificado" --> P32
  P32 -- "Acción propuesta" --> D4
  P32 -- "Propuesta para aprobación" --> COM
  COM -- "Aprobación o rechazo" --> P33
  P33 -- "Acción resuelta" --> D4
  P33 -- "Registro de la decisión" --> D5
  P33 -- "Acción aprobada" --> P34
  P34 -- "Tarea asignada" --> SAL
  SAL -- "Evidencia de ejecución" --> P34
  P34 -- "Acción ejecutada" --> D4
  P34 -- "Alerta atendida" --> D3
  P34 -- "Registro de verificación" --> D5
${ESTILOS_DFD}`

const er = `erDiagram
  SUCURSAL ||--o{ USUARIO : "emplea"
  SUCURSAL ||--o{ LOTE : "almacena"
  POLITICA ||--o{ PRODUCTO : "regula"
  PRODUCTO ||--o{ LOTE : "se presenta en"
  LOTE ||--o{ ALERTA : "genera"
  LOTE ||--o{ INSPECCION : "recibe"
  LOTE ||--o{ ACCION : "es objeto de"
  LOTE ||--o{ RETIRO : "origina"
  INSPECCION ||--o{ EVIDENCIA : "adjunta"
  RETIRO ||--o{ EVIDENCIA : "adjunta"
  USUARIO ||--o{ INSPECCION : "realiza"
  USUARIO ||--o{ ACCION : "propone o resuelve"
  USUARIO ||--o{ RETIRO : "registra"
  USUARIO ||--o{ ALERTA : "es responsable de"
  USUARIO ||--o{ AUDITORIA : "origina"
  SUCURSAL { string id PK
    string nombre }
  USUARIO { string id PK
    string nombre
    string rol
    string sucursal_id FK }
  POLITICA { string id PK
    string categoria
    int dias_proximo
    int dias_prioritario }
  PRODUCTO { string id PK
    string codigo
    string nombre
    string categoria
    string politica_id FK }
  LOTE { string id PK
    string codigo
    string producto_id FK
    string sucursal_id FK
    date recepcion
    date vencimiento
    int cantidad
    string estado }
  ALERTA { string id PK
    string lote_id FK
    string tipo
    string prioridad
    string estado }
  INSPECCION { string id PK
    string lote_id FK
    string condicion
    int cantidad_observada
    date fecha }
  ACCION { string id PK
    string lote_id FK
    string tipo
    string estado }
  RETIRO { string id PK
    string lote_id FK
    int cantidad
    string motivo }
  EVIDENCIA { string id PK
    string inspeccion_id FK
    string retiro_id FK
    string archivo }
  AUDITORIA { string id PK
    string usuario_id FK
    string entidad
    string accion
    datetime fecha_hora }`

const casos = `flowchart LR
  A1(["Recepción / almacén"]):::act
  A2(["Personal de sala"]):::act
  A3(["Responsable de calidad"]):::act
  A4(["Responsable comercial"]):::act
  A5(["Supervisor"]):::act
  A6(["Inventario / POS"]):::act
  subgraph SIS ["Sistema SIGEFV"]
    CU1(["CU01 Registrar productos y lotes"]):::cu
    CU2(["CU02 Vigilar vencimientos y generar alertas"]):::cu
    CU3(["CU03 Registrar inspección"]):::cu
    CU4(["CU04 Gestionar acción preventiva"]):::cu
    CU5(["CU05 Documentar retiro y bloqueo"]):::cu
    CU6(["CU06 Consultar reportes y auditoría"]):::cu
  end
  A1 --- CU1
  A6 --- CU1
  A2 --- CU2
  A2 --- CU3
  A3 --- CU3
  A2 --- CU4
  A4 --- CU4
  A2 --- CU5
  A3 --- CU5
  A6 --- CU5
  A5 --- CU6
  CU4 -. "«include»" .-> CU3
  CU5 -. "«include»" .-> CU3
  classDef act fill:#fff,stroke:#6f6468,stroke-width:2px,color:#1c1517;
  classDef cu fill:#ffe6d3,stroke:#ea680c,stroke-width:2px,color:#7a350a;`

const clases = `classDiagram
  direction LR
  class Sucursal { +String id
    +String nombre }
  class Usuario { +String id
    +String nombre
    +Rol rol
    +iniciarSesion() }
  class Politica { +String categoria
    +int diasProximo
    +int diasPrioritario }
  class Producto { +String codigo
    +String nombre
    +String categoria
    +String unidad }
  class Lote { +String codigo
    +Date recepcion
    +Date vencimiento
    +int cantidad
    +EstadoLote estado
    +diasRestantes() int
    +clasificar() EstadoLote
    +bloquear() }
  class Alerta { +TipoAlerta tipo
    +Prioridad prioridad
    +EstadoAlerta estado
    +generar()
    +atender() }
  class Inspeccion { +Date fecha
    +Condicion condicion
    +int cantidadObservada
    +registrar() }
  class Accion { +TipoAccion tipo
    +EstadoAccion estado
    +proponer()
    +aprobar()
    +rechazar() }
  class Retiro { +int cantidad
    +String motivo
    +generarActa() }
  class Evidencia { +String archivo
    +String descripcion }
  class Auditoria { +DateTime fechaHora
    +String accion
    +String detalle }
  Sucursal "1" --> "*" Lote : almacena
  Sucursal "1" --> "*" Usuario : emplea
  Politica "1" --> "*" Producto : regula
  Producto "1" --> "*" Lote : se presenta en
  Lote "1" --> "*" Alerta : genera
  Lote "1" --> "*" Inspeccion : recibe
  Lote "1" --> "*" Accion : es objeto de
  Lote "1" --> "*" Retiro : origina
  Inspeccion "1" --> "*" Evidencia : adjunta
  Retiro "1" --> "*" Evidencia : adjunta
  Usuario "1" --> "*" Inspeccion : realiza
  Usuario "1" --> "*" Accion : propone o resuelve
  Usuario "1" --> "*" Retiro : registra
  Usuario "1" --> "*" Auditoria : origina`

const actividades = `flowchart TD
  subgraph SIS ["Sistema"]
    A1(["Inicio de la revisión diaria"])
    A2["Calcular días restantes de cada lote"]
    A3{"¿Supera algún umbral o está vencido?"}
    A4["Generar alerta<br/>sin duplicar alertas abiertas"]
    A5["Bloquear el lote vencido"]
    A10["Registrar en bitácora"]
    A11(["Fin"])
  end
  subgraph SAL ["Personal de sala"]
    B1["Revisar físicamente el lote"]
    B2["Registrar inspección y evidencia"]
    B3{"¿El lote es apto?"}
    B4["Proponer acción preventiva"]
    B5["Registrar el retiro y la cantidad"]
  end
  subgraph CAL ["Responsable comercial o de calidad"]
    C1{"¿Aprueba la propuesta?"}
  end
  A1 --> A2 --> A3
  A3 -- "No" --> A11
  A3 -- "Sí" --> A4
  A4 --> A5
  A4 --> B1
  A5 --> B1
  B1 --> B2 --> B3
  B3 -- "Sí" --> B4 --> C1
  C1 -- "Sí" --> A10
  C1 -- "No" --> A10
  B3 -- "No" --> B5 --> A10
  A10 --> A11`

const secuencia = `sequenceDiagram
  autonumber
  actor SAL as Personal de sala
  participant UI as Interfaz web
  participant SRV as Servicio de acciones
  participant REG as Reglas de negocio
  actor COM as Responsable comercial
  participant DAT as Almacenamiento y bitácora
  SAL->>UI: Propone una promoción para un lote
  UI->>SRV: crearPropuesta(lote, descuento)
  SRV->>REG: verificar(lote)
  REG->>DAT: consultar estado e inspección del lote
  DAT-->>REG: lote activo, última inspección apta
  REG-->>SRV: apto para aprobación comercial
  SRV->>DAT: guardar propuesta en estado propuesta
  SRV-->>COM: notificar propuesta pendiente
  COM->>UI: Aprueba o rechaza con comentario
  UI->>SRV: resolver(propuesta, decisión)
  SRV->>REG: verificar de nuevo que el lote no esté bloqueado
  alt El lote sigue apto
    REG-->>SRV: válido
    SRV->>DAT: guardar decisión y registrar bitácora
    SRV-->>UI: propuesta aprobada o rechazada
  else El lote fue bloqueado o venció
    REG-->>SRV: rechazar, el bloqueo prevalece
    SRV->>DAT: anular propuesta y registrar bitácora
    SRV-->>UI: propuesta anulada
  end
  UI-->>SAL: mostrar resultado
  Note over SRV,DAT: El sistema no modifica precios`

const estadosLote = `stateDiagram-v2
  direction LR
  [*] --> Activo: Registro con fecha legible
  [*] --> Bloqueado: Fecha ilegible
  Activo --> Proximo: Días restantes ≤ umbral próximo
  Proximo --> Prioritario: Días restantes ≤ umbral prioritario
  Activo --> Vencido: Fecha de vencimiento superada
  Proximo --> Vencido: Fecha de vencimiento superada
  Prioritario --> Vencido: Fecha de vencimiento superada
  Activo --> Bloqueado: No apto o decisión de calidad
  Proximo --> Bloqueado: No apto o decisión de calidad
  Prioritario --> Bloqueado: No apto o decisión de calidad
  Bloqueado --> Activo: Fecha revisada o desbloqueo autorizado
  Vencido --> Bloqueado: Bloqueo automático
  Bloqueado --> Retirado: Retiro total
  Vencido --> Retirado: Retiro total
  Prioritario --> Retirado: Retiro total
  Retirado --> [*]`

const estadosAccion = `stateDiagram-v2
  direction LR
  [*] --> Propuesta: Se propone la acción
  Propuesta --> Aprobada: Aprobación comercial
  Propuesta --> Rechazada: Rechazo con motivo
  Propuesta --> Anulada: Lote bloqueado
  Aprobada --> Ejecutada: Verificación en sala
  Aprobada --> Anulada: Lote bloqueado
  Rechazada --> [*]
  Anulada --> [*]
  Ejecutada --> [*]`

const arquitectura = `flowchart TB
  subgraph C1 ["Capa 1 · Interfaz web"]
    direction LR
    U1["Sitio informativo<br/>informe y diagramas"]
    U2["Inicio de sesión<br/>y control de roles"]
    U3["Prototipo<br/>tablero, lotes, alertas, inspecciones, retiros, reportes"]
  end
  subgraph C2 ["Capa 2 · Servicios y reglas de negocio"]
    direction LR
    S1["Servicio de lotes<br/>y productos"]
    S2["Motor de vencimientos<br/>FEFO y alertas"]
    S3["Servicio de acciones<br/>y aprobaciones"]
    S4["Servicio de retiros<br/>y actas"]
    S5["Reportes y auditoría"]
  end
  subgraph C3 ["Capa 3 · Almacenamiento de datos"]
    direction LR
    D1[("Políticas")]
    D2[("Lotes y productos")]
    D3[("Alertas")]
    D4[("Acciones y retiros")]
    D5[("Bitácora")]
  end
  U1 --> S5
  U2 --> S1
  U3 --> S1
  U3 --> S2
  U3 --> S3
  U3 --> S4
  U3 --> S5
  S1 --> D2
  S2 --> D1
  S2 --> D2
  S2 --> D3
  S3 --> D4
  S4 --> D4
  S5 --> D5
  S5 --> D3
  classDef cap fill:#fff,stroke:#ea680c,color:#1c1517;
  class U1,U2,U3,S1,S2,S3,S4,S5,D1,D2,D3,D4,D5 cap;`

export const DIAGRAMAS: Diagrama[] = [
  {
    slug: 'contexto', titulo: 'Diagrama de contexto', corto: 'Diagrama de contexto',
    descripcion: 'Muestra el sistema completo como una sola pieza y todo lo que entra y sale de él. Sirve para entender quién se relaciona con el sistema, sin entrar en los detalles internos.',
    componentes: [
      { nombre: 'Recepción / almacén', detalle: 'Entrega los datos del lote que llega y recibe el estado de cada lote registrado.' },
      { nombre: 'Personal de sala', detalle: 'Inspecciona los productos, adjunta evidencia, registra retiros y recibe tareas y alertas.' },
      { nombre: 'Responsable de calidad', detalle: 'Decide si un lote es apto o debe bloquearse.' },
      { nombre: 'Responsable comercial', detalle: 'Aprueba o rechaza las propuestas comerciales, como promociones.' },
      { nombre: 'Inventario / POS', detalle: 'Aporta el catálogo y las existencias, y recibe los lotes bloqueados y las bajas.' },
      { nombre: 'Supervisor', detalle: 'Define parámetros y consulta reportes e historial de auditoría.' },
    ],
    ejemplo: 'Un camión entrega leche. Recepción envía al sistema el código de lote y la fecha de vencimiento. Desde ese momento el lote queda bajo seguimiento y el personal de sala recibirá tareas cuando se acerque su fecha.',
    variantes: [{ titulo: 'Diagrama de contexto', codigo: contexto }],
  },
  {
    slug: 'dfd-nivel-0', titulo: 'Diagrama de flujo de datos, nivel 0', corto: 'DFD nivel 0',
    descripcion: 'Abre el sistema en cinco procesos principales y cinco almacenes de datos. Muestra cómo circula la información entre las personas, los procesos y los registros.',
    componentes: [
      { nombre: '1.0 Registrar lotes', detalle: 'Da de alta el lote con su fecha de vencimiento, validada contra las políticas.' },
      { nombre: '2.0 Vigilar vencimientos', detalle: 'Calcula los días restantes, genera alertas y asigna tareas de revisión.' },
      { nombre: '3.0 Gestionar acciones', detalle: 'Verifica el lote, propone acciones y registra su aprobación y ejecución.' },
      { nombre: '4.0 Documentar retiros', detalle: 'Registra el retiro, la cantidad y emite el acta.' },
      { nombre: '5.0 Informar y auditar', detalle: 'Produce reportes y mantiene el historial para la auditoría.' },
      { nombre: 'D1 a D5', detalle: 'Políticas, lotes, alertas, acciones y retiros, y bitácora.' },
    ],
    ejemplo: 'Cuando el proceso 2.0 detecta un lote con 5 días de vida, guarda una alerta en D3 y envía una tarea de revisión al personal de sala. El proceso 3.0 continúa desde esa alerta.',
    variantes: [{ titulo: 'DFD nivel 0', codigo: dfd0 }],
  },
  {
    slug: 'dfd-nivel-1', titulo: 'DFD nivel 1: gestionar acciones (proceso 3.0)', corto: 'DFD nivel 1',
    descripcion: 'Detalla el proceso 3.0 en cuatro pasos: verificar, elaborar, resolver y verificar la ejecución. Es el corazón de la gestión preventiva.',
    componentes: [
      { nombre: '3.1 Verificar lote e inspección', detalle: 'Revisa los datos del lote, la alerta abierta y el resultado de la inspección humana.' },
      { nombre: '3.2 Elaborar acción preventiva', detalle: 'Redacta la propuesta: promoción, exhibición, revisión o retiro.' },
      { nombre: '3.3 Registrar aprobación o rechazo', detalle: 'Guarda la decisión del responsable comercial y su motivo.' },
      { nombre: '3.4 Asignar tarea y verificar evidencia', detalle: 'Asigna la tarea al personal de sala y confirma la ejecución con evidencia.' },
    ],
    ejemplo: 'Un yogur con 6 días de vida pasa la inspección. Se propone priorizar su exhibición, el responsable la aprueba, se asigna la tarea y el personal adjunta una foto como evidencia.',
    variantes: [{ titulo: 'DFD nivel 1 del proceso 3.0', codigo: dfd1 }],
  },
  {
    slug: 'entidad-relacion', titulo: 'Diagrama entidad-relación', corto: 'Entidad-relación',
    descripcion: 'Representa los datos que guarda el sistema y cómo se relacionan. Un producto puede tener varios lotes y cada lote tiene su propia fecha de vencimiento.',
    componentes: [
      { nombre: 'Producto y Lote', detalle: 'Un producto tiene muchos lotes; cada lote tiene fecha, cantidad y estado propios.' },
      { nombre: 'Política', detalle: 'Define los días de aviso por categoría de producto.' },
      { nombre: 'Alerta, Inspección, Acción y Retiro', detalle: 'Los hechos que ocurren sobre un lote, siempre vinculados a él.' },
      { nombre: 'Evidencia', detalle: 'Archivo que respalda una inspección o un retiro.' },
      { nombre: 'Usuario, Sucursal y Auditoría', detalle: 'Quién actúa, dónde trabaja y el registro de lo que hizo.' },
    ],
    ejemplo: 'El producto “Leche entera 1 L” tiene tres lotes. Cada lote tiene su fecha. Si uno se inspecciona y se retira, esos hechos quedan ligados a ese lote y no a los demás.',
    variantes: [{ titulo: 'Modelo entidad-relación', codigo: er }],
  },
  {
    slug: 'casos-de-uso', titulo: 'Diagrama de casos de uso', corto: 'Casos de uso',
    descripcion: 'Resume qué puede hacer cada actor con el sistema mediante seis casos de uso, CU01 a CU06.',
    componentes: [
      { nombre: 'CU01 Registrar productos y lotes', detalle: 'Recepción y el catálogo del POS alimentan el registro.' },
      { nombre: 'CU02 Vigilar vencimientos y generar alertas', detalle: 'El sistema revisa las fechas y avisa al personal de sala.' },
      { nombre: 'CU03 Registrar inspección', detalle: 'El personal de sala y calidad dejan constancia de la condición del lote.' },
      { nombre: 'CU04 Gestionar acción preventiva', detalle: 'Se propone una acción y el responsable comercial la resuelve; incluye CU03.' },
      { nombre: 'CU05 Documentar retiro y bloqueo', detalle: 'Se retira o bloquea el lote y el POS recibe la baja; incluye CU03.' },
      { nombre: 'CU06 Consultar reportes y auditoría', detalle: 'El supervisor revisa indicadores e historial.' },
    ],
    ejemplo: 'El personal de sala recibe una alerta (CU02), inspecciona el lote (CU03), propone una promoción (CU04) y, si no es apto, registra el retiro (CU05).',
    variantes: [{ titulo: 'Casos de uso CU01 a CU06', codigo: casos }],
  },
  {
    slug: 'clases-uml', titulo: 'Diagrama de clases UML', corto: 'Clases UML',
    descripcion: 'Describe las clases del sistema con sus atributos principales y las relaciones entre ellas, listas para convertirse en código.',
    componentes: [
      { nombre: 'Lote', detalle: 'Calcula sus días restantes, se clasifica según los umbrales y puede bloquearse.' },
      { nombre: 'Alerta', detalle: 'Se genera una sola vez mientras siga abierta y se atiende con una inspección o decisión.' },
      { nombre: 'Accion', detalle: 'Se propone, se aprueba o rechaza, y no puede aprobarse si el lote está bloqueado.' },
      { nombre: 'Retiro', detalle: 'Genera el acta y no supera la cantidad comprobada.' },
      { nombre: 'Auditoria', detalle: 'Guarda quién hizo qué y cuándo.' },
    ],
    ejemplo: 'Al llamar a Lote.diasRestantes() con 3 días, clasificar() devuelve “prioritario” si el umbral es 7; el sistema crea una Alerta asociada.',
    variantes: [{ titulo: 'Clases del dominio', codigo: clases }],
  },
  {
    slug: 'actividades', titulo: 'Diagrama de actividades', corto: 'Actividades',
    descripcion: 'Sigue el recorrido de la revisión diaria: calcular, alertar, inspeccionar, decidir y, si corresponde, retirar. Los carriles indican quién hace cada paso.',
    componentes: [
      { nombre: 'Sistema', detalle: 'Calcula días, genera alertas sin duplicarlas, bloquea vencidos y registra en bitácora.' },
      { nombre: 'Personal de sala', detalle: 'Inspecciona, registra evidencia y decide entre proponer una acción o retirar.' },
      { nombre: 'Responsable comercial o de calidad', detalle: 'Aprueba o rechaza las propuestas.' },
    ],
    ejemplo: 'Un lote vence en 4 días: el sistema avisa, la persona lo inspecciona y lo encuentra apto, propone una exhibición preferente y el responsable la aprueba. Todo queda en la bitácora.',
    variantes: [{ titulo: 'Revisión diaria, inspección, decisión y retiro', codigo: actividades }],
  },
  {
    slug: 'secuencia', titulo: 'Diagrama de secuencia: aprobación de una acción comercial', corto: 'Secuencia',
    descripcion: 'Muestra, mensaje a mensaje y en orden, cómo se propone y se aprueba una acción comercial, incluyendo qué ocurre si el lote es bloqueado a mitad del proceso.',
    componentes: [
      { nombre: 'Personal de sala', detalle: 'Inicia la propuesta.' },
      { nombre: 'Interfaz web y Servicio de acciones', detalle: 'Reciben la solicitud y coordinan el proceso.' },
      { nombre: 'Reglas de negocio', detalle: 'Verifican que el lote sea apto y no esté bloqueado, antes y después de la aprobación.' },
      { nombre: 'Responsable comercial', detalle: 'Decide; el sistema no cambia precios.' },
      { nombre: 'Almacenamiento y bitácora', detalle: 'Guardan la propuesta, la decisión y el historial.' },
    ],
    ejemplo: 'Si mientras la propuesta espera aprobación el lote vence, al intentar aprobarla las reglas la rechazan y la propuesta queda anulada.',
    variantes: [{ titulo: 'Aprobación de una acción comercial', codigo: secuencia }],
  },
  {
    slug: 'estados', titulo: 'Diagrama de estados', corto: 'Estados',
    descripcion: 'Explica por qué estados pasan un lote y una acción, y qué hecho provoca cada cambio.',
    componentes: [
      { nombre: 'Lote', detalle: 'Activo, próximo, prioritario, vencido, bloqueado y retirado.' },
      { nombre: 'Acción', detalle: 'Propuesta, aprobada, rechazada, anulada y ejecutada.' },
      { nombre: 'Transiciones', detalle: 'Cada flecha indica el hecho que la provoca, como superar un umbral o un bloqueo.' },
    ],
    ejemplo: 'Un lote activo pasa a próximo a los 30 días, a prioritario a los 7 y, si nadie lo retira, a vencido y bloqueado el día después de su fecha.',
    variantes: [{ titulo: 'Estados del lote', codigo: estadosLote }, { titulo: 'Estados de la acción', codigo: estadosAccion }],
  },
  {
    slug: 'arquitectura', titulo: 'Arquitectura del sistema', corto: 'Arquitectura',
    descripcion: 'Organiza el sistema en tres capas: lo que ve el usuario, las reglas que lo gobiernan y los datos que se guardan.',
    componentes: [
      { nombre: 'Interfaz web', detalle: 'Sitio informativo, inicio de sesión con roles y el prototipo.' },
      { nombre: 'Servicios y reglas de negocio', detalle: 'Lotes, motor de vencimientos con FEFO, acciones, retiros, reportes y auditoría.' },
      { nombre: 'Almacenamiento de datos', detalle: 'Políticas, lotes, alertas, acciones y retiros, y bitácora.' },
    ],
    ejemplo: 'Cuando el personal registra un retiro en la interfaz, el servicio de retiros valida la cantidad, guarda el retiro y la bitácora, y el reporte lo refleja de inmediato.',
    variantes: [{ titulo: 'Arquitectura de tres capas', codigo: arquitectura }],
  },
]
