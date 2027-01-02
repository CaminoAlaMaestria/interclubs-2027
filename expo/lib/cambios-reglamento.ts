// Cambios del Reglamento General de Competiciones 2027 de la FACV, tal cual
// vienen resaltados en rojo en el PDF oficial (2026-RGC.pdf), sin resumir,
// a petición de Rafa. Extraídos del PDF: cada segmento marcado rojo es el
// texto que la FACV resalta; el resto es el contexto del mismo párrafo.

export type SegmentoCambio = { texto: string; rojo: boolean };
export type CambioReglamento = { articulo: number; parrafos: SegmentoCambio[][] };

export const cambiosReglamento2027: CambioReglamento[] = [
  {
    articulo: 13,
    parrafos: [
      [
        {
          texto: "- En las competiciones por equipos, el club que actúe como local deberá garantizar que el material reglamentario sea suficiente para todos los encuentros que se celebren simultáneamente en su sede y que se encuentre disponible y en condiciones de uso a la hora oficial de comienzo, conforme a lo establecido en el artículo 66.",
          rojo: true
        }
      ],
      [
        {
          texto: "- No permitir que sus socios participen sin la licencia federativa correspondiente en las competiciones o actividades en las que esta sea obligatoria.",
          rojo: true
        }
      ]
    ]
  },
  {
    articulo: 27,
    parrafos: [
      [
        {
          texto: "Contra la resolución del árbitro principal podrá presentarse reclamación ante el Comité de Competición de la FECV, conforme al procedimiento y ",
          rojo: false
        },
        {
          texto: "plazo establecidos en el artículo 73 ",
          rojo: true
        },
        {
          texto: "del presente Reglamento.",
          rojo: false
        }
      ]
    ]
  },
  {
    articulo: 31,
    parrafos: [
      [
        {
          texto: "Artículo 31.- En las categorías de División de Honor, Primera Autonómica y Segunda Autonómica de los campeonatos por equipos organizados por la FECV, al menos el 50 % de los jugadores ",
          rojo: false
        },
        {
          texto: "alineados por cada equipo en cada encuentro ",
          rojo: true
        },
        {
          texto: "deberán tener bandera FIDE española. Esta limitación no será aplicable a las restantes categorías.",
          rojo: false
        }
      ]
    ]
  },
  {
    articulo: 35,
    parrafos: [
      [
        {
          texto: "Artículo 35.- Las partidas deberán disputarse en las fechas previstas, salvo en los supuestos establecidos ",
          rojo: false
        },
        {
          texto: "en los artículos 36 y 37",
          rojo: true
        },
        {
          texto: ".",
          rojo: false
        }
      ]
    ]
  },
  {
    articulo: 47,
    parrafos: [
      [
        {
          texto: "Artículo 47.- Los clubes con más de un equipo utilizarán las letras “B”,”C,”D” y siguientes en orden decreciente, según categoría. El equipo de categoría superior llevará el nombre del club, sin letra alguna. ",
          rojo: false
        },
        {
          texto: "En caso de que un club participe con dos o más equipos en la misma categoría, pero en ligas con distinto número de tableros, el orden de los equipos se establecerá de mayor a menor número de tableros, correspondiendo la última letra al equipo que dispute la liga con menos tableros.",
          rojo: true
        }
      ]
    ]
  },
  {
    articulo: 51,
    parrafos: [
      [
        {
          texto: "• ",
          rojo: true
        },
        {
          texto: "Los jugadores titulares del orden de fuerza, equipo “A” del 1 al 8, no podrán ser de ELO cero si el club posee jugadores con ELO entre el 9 y el número final del orden de fuerza.",
          rojo: false
        }
      ],
      [
        {
          texto: "• ",
          rojo: true
        },
        {
          texto: "Los jugadores titulares del orden de fuerza de equipos “B”, del 9 al 16, no podrán ser de ELO cero si el club posee jugadores con ELO entre el 17 y el número final del orden de fuerza.",
          rojo: false
        }
      ]
    ]
  },
  {
    articulo: 57,
    parrafos: [
      [
        {
          texto: "Artículo 57.- Ante una situación de orden cambiado, el equipo rival podrá presentar una reclamación ",
          rojo: false
        },
        {
          texto: "ante el árbitro principal del Campeonato Interclubs",
          rojo: true
        },
        {
          texto: ", dentro del plazo de 48 horas desde la hora oficial de inicio de la ronda.",
          rojo: false
        }
      ],
      [
        {
          texto: "Contra la resolución del árbitro principal podrá presentarse reclamación ante el Comité de Competición de la FECV, ",
          rojo: false
        },
        {
          texto: "conforme al procedimiento y plazo establecidos en el artículo 73 del presente Reglamento.",
          rojo: true
        }
      ]
    ]
  },
  {
    articulo: 64,
    parrafos: [
      [
        {
          texto: "Artículo 64.- No es incompatible que un jugador ejerza de capitán. Está autorizado a detener la marcha del reloj de su partida en caso de incidencia en que deba intervenir, siempre que esté en juego y por el tiempo mínimo imprescindible para ponerse en contacto con el árbitro on-line según lo ",
          rojo: false
        },
        {
          texto: "marcado en el artículo 27 ",
          rojo: true
        },
        {
          texto: "del presente reglamento, permitiéndosele, obviamente, hacer uso de un dispositivo móvil, junto con el otro capitán. No así en otros casos, en los que no le estará permitido detener el reloj.",
          rojo: false
        }
      ]
    ]
  },
  {
    articulo: 66,
    parrafos: [
      [
        {
          texto: "Artículo 66.- Disponibilidad del material de juego ",
          rojo: false
        },
        {
          texto: "66.1. El equipo local será responsable de disponer, a la hora oficial de comienzo del encuentro, de todo el material reglamentario necesario para la disputa de las partidas, incluyendo mesas, sillas, tableros, piezas, relojes homologados en correcto funcionamiento, actas y planillas. Dicho material deberá encontrarse debidamente preparado y en condiciones de uso en todos los tableros del encuentro. 66.2. Si a la hora oficial de comienzo del encuentro el material no estuviera debidamente preparado, colocado o en condiciones de uso, el tiempo transcurrido hasta que pueda iniciarse la partida será descontado del reloj del jugador del equipo local correspondiente al tablero afectado. 66.3. Transcurrido el tiempo de tolerancia establecido para la competición sin que una o varias partidas hayan podido comenzar por falta de material reglamentario, por encontrarse este defectuoso o por no disponer de un reloj homologado y operativo, el equipo local perderá automáticamente las partidas correspondientes a los tableros afectados, adjudicándose un punto al equipo visitante por cada una de ellas. La pérdida de estas partidas será independiente de la presencia de los jugadores y de la",
          rojo: true
        }
      ],
      [
        {
          texto: "intencionalidad del incumplimiento, sin perjuicio de otras responsabilidades reglamentarias que pudieran corresponder. 66.4. El tiempo de tolerancia se computará desde la hora oficial de comienzo del encuentro, con independencia de que las restantes partidas se hayan iniciado. La posterior disponibilidad del material, una vez transcurrido dicho plazo, no evitará la pérdida de las partidas afectadas, salvo que el árbitro principal hubiera autorizado expresamente una modificación de la hora de inicio por circunstancias excepcionales, conforme al artículo 68.2. 66.5. Cuando una partida haya comenzado reglamentariamente y durante su desarrollo se produzca una avería o defecto sobrevenido en el material de juego, este deberá sustituirse o corregirse con la mayor rapidez posible, conforme a las Leyes del Ajedrez. Esta circunstancia no supondrá, por sí misma, la pérdida de la partida. 66.6. Cualquier incidencia relacionada con la falta de material que impida comenzar una partida deberá comunicarse al árbitro principal y hacerse constar en el acta del encuentro, indicando los tableros afectados, la naturaleza de la incidencia y las horas correspondientes.",
          rojo: true
        }
      ]
    ]
  },
  {
    articulo: 68,
    parrafos: [
      [
        {
          texto: "68.4 En caso de ausencia de jugadores, y siempre que se disponga del mínimo exigible ",
          rojo: false
        },
        {
          texto: "establecido en el apartado 68.1 ",
          rojo: true
        },
        {
          texto: "del presente Reglamento, se tendrá en cuenta lo siguiente:",
          rojo: false
        }
      ]
    ]
  },
  {
    articulo: 72,
    parrafos: [
      [
        {
          texto: "La reclamación por parte de los Clubs se podrá presentar, en la Federación en horario de atención al público, a través de correo certificado o, siempre que el Club del denunciante se acoja a lo prevenido en la ",
          rojo: false
        },
        {
          texto: "Disposición Adicional Primera",
          rojo: true
        },
        {
          texto: ", a través de correo electrónico.",
          rojo: false
        }
      ]
    ]
  },
  {
    articulo: 73,
    parrafos: [
      [
        {
          texto: "Artículo 73.- Reclamaciones sobre los encuentros. Cuando surja una incidencia durante un encuentro que no pueda ser resuelta por los capitanes, deberá quedar reflejada en el acta. Si un capitán no está conforme con el contenido del acta, deberá añadir a su firma la expresión “no conforme” u otra equivalente. Esta indicación será obligatoria para presentar una reclamación posterior, salvo en los ",
          rojo: false
        },
        {
          texto: "supuestos previstos en los artículos 57 y 72 ",
          rojo: true
        },
        {
          texto: "del presente Reglamento. Las reclamaciones sobre el resultado del encuentro deberán fundamentarse exclusivamente en",
          rojo: false
        }
      ]
    ]
  },
  {
    articulo: 76,
    parrafos: [
      [
        {
          texto: "Artículo 76.- Todo equipo participante en una competición organizada por la Federación que, injustificadamente, deje de presentarse a disputar un encuentro o lo haga con menos de los jugadores necesarios según lo ",
          rojo: false
        },
        {
          texto: "establecido en el artículo 68.1 ",
          rojo: true
        },
        {
          texto: "del presente Reglamento, cometerá una infracción muy grave, sancionable conforme a lo dispuesto en el Reglamento Disciplinario de la FECV. ",
          rojo: false
        },
        {
          texto: "La incomparecencia no justificada de un equipo, así como dos incomparecencias justificadas, supondrá la retirada del torneo. La retirada del torneo supondrá la pérdida íntegra de la fianza depositada por el club para participar en la competición, el descenso de categoría y la imposibilidad de ser repescado en caso de vacantes el año siguiente.",
          rojo: true
        }
      ]
    ]
  }
];
